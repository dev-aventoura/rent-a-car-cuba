/**
 * @file src/routes/(www)/[[lang]]/map/+page.js
 * @description Carga de los puntos de interés del mapa.
 *
 * Lee la tabla `site_map_locations` con `@supabase/supabase-js` y las variables
 * públicas de entorno. Si la base de datos no responde (o no devuelve puntos),
 * se usa `locations.csv` —la misma lista exportada— para que el mapa siga
 * funcionando; en ese caso `fromFallback` avisa a la página.
 */

import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { createClient } from '@supabase/supabase-js';
import fallbackCsv from './locations.csv?raw';

/**
 * Acepta `[lat, lng]`, `{ lat, lng }` o el JSON serializado de la columna.
 *
 * @param {unknown} raw
 * @returns {[number, number] | null}
 */
function normalizeCoordinates(raw) {
	let value = raw;

	if (typeof value === 'string') {
		try {
			value = JSON.parse(value);
		} catch {
			return null;
		}
	}

	if (Array.isArray(value) && value.length >= 2) {
		const lat = Number(value[0]);
		const lng = Number(value[1]);
		if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
		// `[0, 0]` es el centinela de "sin coordenadas" en la tabla (19 filas).
		return lat === 0 && lng === 0 ? null : [lat, lng];
	}

	if (value && typeof value === 'object') {
		const record = /** @type {Record<string, unknown>} */ (value);
		const lat = Number(record.lat ?? record.latitude);
		const lng = Number(record.lng ?? record.lon ?? record.longitude);
		if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
		return lat === 0 && lng === 0 ? null : [lat, lng];
	}

	return null;
}

/**
 * Normaliza una fila de Supabase. Descarta los puntos sin coordenadas válidas.
 *
 * @param {{ id?: number, name?: string | null, address?: string | null, type?: string | null, coordinates?: unknown }} row
 */
function normalizeRow(row) {
	const coordinates = normalizeCoordinates(row.coordinates);
	if (!coordinates) return null;

	return {
		id: row.id ?? `${row.name}-${coordinates.join(',')}`,
		name: String(row.name ?? '').trim() || 'Punto de interés',
		address: String(row.address ?? '').trim(),
		type: row.type ? String(row.type).trim() : '',
		coordinates
	};
}

/**
 * Respaldo: `nombre,dirección,latitud,longitud`. La dirección puede contener
 * comas, así que las coordenadas se leen desde el final de la línea.
 *
 * @param {string} csv
 */
function parseFallbackCsv(csv) {
	/** @type {ReturnType<typeof normalizeRow>[]} */
	const rows = [];

	for (const line of csv.split(/\r?\n/)) {
		const cells = line.split(',').map((cell) => cell.trim());
		if (cells.length < 4 || !cells[0]) continue;

		const lng = Number(cells[cells.length - 1]);
		const lat = Number(cells[cells.length - 2]);
		if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

		const address = cells.slice(1, -2).join(', ').trim();

		rows.push({
			id: `csv-${rows.length}`,
			name: cells[0],
			address,
			type: '',
			coordinates: [lat, lng]
		});
	}

	return rows.sort((a, b) => a.name.localeCompare(b.name));
}

/** @type {import('./$types').PageLoad} */
export const load = async () => {
	// `fetch` nativo (no el de SvelteKit): supabase-js lee la cabecera
	// `content-range`, que el fetch de `load` rechaza salvo que se declare en
	// `filterSerializedResponseHeaders` (hooks.server.js, fuera de este cambio).
	const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		auth: { persistSession: false, autoRefreshToken: false }
	});

	const { data, error } = await supabase
		.from('site_map_locations')
		.select('id, name, address, type, coordinates')
		.eq('active', true)
		.order('name');

	if (error) {
		console.warn('[map] no se pudo leer site_map_locations:', error.message);
		return { locations: parseFallbackCsv(fallbackCsv), fromFallback: true, missing: 0 };
	}

	const rows = data ?? [];
	const locations = rows.map(normalizeRow).filter(Boolean);
	// Filas activas sin coordenadas válidas: se avisa en la página.
	const missing = rows.filter((row) => !normalizeCoordinates(row.coordinates)).length;

	if (locations.length === 0) {
		console.warn('[map] site_map_locations no devolvió puntos con coordenadas; usando el CSV');
		return { locations: parseFallbackCsv(fallbackCsv), fromFallback: true, missing };
	}

	return { locations, fromFallback: false, missing };
};
