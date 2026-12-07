/**
 * @file src/lib/server/digitour.js
 * @description Cliente de la API pública v1 de DigiTour (avenTOURa USA).
 *
 * La API es la única fuente de verdad del catálogo de coches y de sus precios:
 * el sitio nunca calcula ni envía un precio, solo pinta el que devuelve
 * `quote`. Este módulo:
 *
 * - firma cada petición con el token de servidor;
 * - reintenta los fallos transitorios (429 y 5xx) con backoff exponencial;
 * - normaliza los errores a `DigitourError` para que las rutas decidan;
 * - cachea un instante el catálogo, que cambia poco y es caro de cotizar.
 *
 * Nunca importar desde el navegador: expone el token.
 */

import { serverConfig } from './env.js';

/** Error con el contrato de errores de la API (`error.code`, `error.details`). */
export class DigitourError extends Error {
	/**
	 * @param {string} message
	 * @param {{ status?: number, code?: string, details?: unknown }} [meta]
	 */
	constructor(message, meta = {}) {
		super(message);
		this.name = 'DigitourError';
		this.status = meta.status ?? 0;
		this.code = meta.code ?? 'unknown';
		this.details = meta.details ?? null;
	}

	/** `true` cuando el fallo es transitorio y tiene sentido reintentar. */
	get transient() {
		return this.status === 429 || this.status >= 500;
	}
}

/** Errores que las rutas traducen a un 404 en lugar de a un 500. */
const NOT_FOUND = new Set(['not_found', 'unknown_room']);

/** Caché en memoria del proceso: el catálogo cambia poco y cotizar es caro. */
const cache = new Map();
const CATALOG_TTL_MS = 60_000;

/**
 * @param {string} path Ruta relativa a la base (`/catalog`).
 * @param {{
 *   method?: 'GET' | 'POST',
 *   query?: Record<string, unknown>,
 *   body?: unknown,
 *   retries?: number,
 *   cacheMs?: number
 * }} [options]
 */
async function request(path, options = {}) {
	const { method = 'GET', query, body, retries = 2, cacheMs = 0 } = options;
	const url = new URL(`${serverConfig.apiUrl}${path}`);

	for (const [key, value] of Object.entries(query ?? {})) {
		if (value === undefined || value === null || value === '') continue;
		url.searchParams.set(key, String(value));
	}

	const cacheKey = method === 'GET' ? url.toString() : null;
	if (cacheKey && cacheMs > 0) {
		const hit = cache.get(cacheKey);
		if (hit && hit.expires > Date.now()) return hit.value;
	}

	let lastError;

	for (let attempt = 0; attempt <= retries; attempt += 1) {
		try {
			const response = await fetch(url, {
				method,
				headers: {
					Authorization: `Bearer ${serverConfig.apiToken}`,
					Accept: 'application/json',
					...(body ? { 'Content-Type': 'application/json' } : {})
				},
				body: body ? JSON.stringify(body) : undefined,
				signal: AbortSignal.timeout(serverConfig.apiTimeoutMs)
			});

			const text = await response.text();
			let payload = null;
			try {
				payload = text ? JSON.parse(text) : null;
			} catch {
				payload = { raw: text };
			}

			if (!response.ok) {
				const error = payload?.error ?? {};
				throw new DigitourError(
					error.message || `La API respondió ${response.status}`,
					{ status: response.status, code: error.code, details: error.details ?? payload?.details }
				);
			}

			if (cacheKey && cacheMs > 0) {
				cache.set(cacheKey, { value: payload, expires: Date.now() + cacheMs });
			}
			return payload;
		} catch (error) {
			const known =
				error instanceof DigitourError
					? error
					: new DigitourError(
							error?.name === 'TimeoutError'
								? 'La API de DigiTour tardó demasiado en responder'
								: `No se pudo contactar con la API de DigiTour: ${error?.message ?? error}`,
							{ code: error?.name === 'TimeoutError' ? 'timeout' : 'network_error' }
						);

			lastError = known;
			if (!known.transient || attempt === retries) break;

			// 400 ms, 800 ms… sin superar el timeout de la función serverless.
			await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** attempt));
		}
	}

	throw lastError;
}

/** @param {string} value */
export const isNotFound = (error) =>
	error instanceof DigitourError && (NOT_FOUND.has(error.code) || error.status === 404);

/**
 * Coches con su precio de venta para un rango de fechas y horas.
 *
 * `fromTime` y `toTime` viajan como `from_time`/`to_time` (`HH:MM`, 24 h) y la
 * API aplica la regla de día extra de su admin. Si se omiten, la API mantiene
 * el cálculo de solo fechas.
 *
 * @param {{ from: string, to: string, pax?: number, limit?: number, fromTime?: string, toTime?: string }} params
 * @returns {Promise<{ dates: any, rows: any[], pagination: any }>}
 */
export async function searchCars({ from, to, pax = 2, limit = 100, fromTime, toTime }) {
	const payload = await request('/catalog', {
		query: { type: 'cars', from, to, pax, limit, from_time: fromTime, to_time: toTime },
		cacheMs: CATALOG_TTL_MS
	});

	return {
		dates: payload?.dates ?? { from, to, pax },
		rows: Array.isArray(payload?.rows) ? payload.rows : [],
		pagination: payload?.pagination ?? null
	};
}

/**
 * Un coche con el desglose de tarifas (temporadas y tramos de días).
 *
 * @param {string} slug Identificador de catálogo del coche.
 * @param {{ from: string, to: string, fromTime?: string, toTime?: string }} params
 *   Horas opcionales en `HH:MM`; la API aplica la regla de día extra.
 */
export async function getCar(slug, { from, to, fromTime, toTime }) {
	const payload = await request(`/catalog/cars/${encodeURIComponent(slug)}`, {
		query: { from, to, from_time: fromTime, to_time: toTime },
		cacheMs: CATALOG_TTL_MS
	});

	if (!payload?.product) {
		throw new DigitourError('El coche no existe en el catálogo', {
			status: 404,
			code: 'not_found'
		});
	}

	return {
		dates: payload.dates,
		product: payload.product,
		quote: payload.quote,
		rates: Array.isArray(payload?.details?.rates) ? payload.details.rates : []
	};
}

/**
 * Crea la reserva. La API cotiza el producto otra vez: cualquier precio que
 * viaje en el cuerpo se ignora, así que aquí solo van datos de negocio.
 *
 * @param {{
 *   type?: 'cars',
 *   product: string,
 *   from: string,
 *   to: string,
 *   guests?: { adults: number, children: number },
 *   customer: { email: string, first_name: string, last_name: string, phone?: string, nationality?: string, passport?: string },
 *   special_requests?: string,
 *   flight?: string,
 *   reference: string,
 *   pickup_location?: string,
 *   dropoff_location?: string,
 *   pickup_time?: string,
 *   dropoff_time?: string
 * }} payload
 */
export async function createBooking(payload) {
	return request('/bookings', { method: 'POST', body: { type: 'cars', ...payload }, retries: 1 });
}

/** Tamaño de página que acepta la API. */
const PAGE_SIZE = 100;

/**
 * Recorre todas las páginas de un listado paginado.
 *
 * @param {string} path
 * @param {string} key Nombre del array en la respuesta (`localities`).
 * @param {Record<string, unknown>} [query]
 * @returns {Promise<any[]>}
 */
async function paginate(path, key, query = {}) {
	const first = await request(path, {
		query: { ...query, limit: PAGE_SIZE, offset: 0 },
		cacheMs: CATALOG_TTL_MS
	});

	const rows = [...(first?.[key] ?? [])];
	const total = Number(first?.pagination?.total ?? rows.length);

	for (let offset = PAGE_SIZE; offset < total; offset += PAGE_SIZE) {
		const page = await request(path, {
			query: { ...query, limit: PAGE_SIZE, offset },
			cacheMs: CATALOG_TTL_MS
		});
		rows.push(...(page?.[key] ?? []));
	}

	return rows;
}

/**
 * Puntos de recogida y devolución del catálogo (aeropuertos, hoteles y
 * oficinas), con su destino, dirección, proveedor y horario.
 *
 * El mismo punto puede venir repetido, una fila por proveedor; la web deduplica
 * al construir el selector.
 *
 * @returns {Promise<any[]>}
 */
export async function listLocalities() {
	return paginate('/localities', 'localities', { active: 'true' });
}

/**
 * Catálogo de destinos (ciudades, aeropuertos y países) para agrupar los
 * puntos de recogida y traducir códigos a nombres.
 *
 * @returns {Promise<any[]>}
 */
export async function listDestinations() {
	return paginate('/destinations', 'destinations', { active: 'true' });
}
