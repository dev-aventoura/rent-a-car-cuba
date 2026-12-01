/**
 * @file src/routes/(www)/[[lang]]/rental/+page.server.js
 * @description Listado de coches con su precio real para el rango de fechas.
 *
 * Toda la cotización ocurre en la API de DigiTour; aquí solo se ordena y se
 * valida la búsqueda. Si la API falla, la página sigue viva con `error` para
 * que el usuario pueda reintentar.
 */

import { searchCars } from '$lib/server/digitour.js';
import { defaultSearch } from '$lib/site/site.js';
import { isoDate, rentalDays } from '$lib/site/format.js';

/**
 * Valida y normaliza la búsqueda de la query string.
 *
 * @param {URL} url
 */
function readSearch(url) {
	const fallback = defaultSearch();

	let from = isoDate(url.searchParams.get('from') || '');
	let to = isoDate(url.searchParams.get('to') || '');

	// Fechas inválidas o en el pasado: se vuelve al rango por defecto.
	const today = new Date().toISOString().slice(0, 10);
	if (!from || from < today) from = fallback.from;
	if (!to || to <= from) to = addDays(from, 7);

	const pickup = url.searchParams.get('pickup') || fallback.pickup;
	const dropoff = url.searchParams.get('dropoff') || pickup;

	return { from, to, pickup, dropoff };
}

/** @param {string} date @param {number} days */
function addDays(date, days) {
	const value = new Date(`${date}T00:00:00Z`);
	value.setUTCDate(value.getUTCDate() + days);
	return value.toISOString().slice(0, 10);
}

/** @type {import('./$types').PageServerLoad} */
export const load = async ({ url, params }) => {
	const lang = params.lang ?? 'es';
	const search = readSearch(url);
	const days = rentalDays(search.from, search.to);

	/** @type {any[]} */
	let cars = [];
	/** @type {string | null} */
	let error = null;

	try {
		const { rows } = await searchCars({ from: search.from, to: search.to, limit: 100 });
		cars = rows.map((row) => ({
			slug: row.slug,
			title: row.title,
			supplier: row.subtitle,
			image: row.image,
			price: row.price,
			currency: row.currency,
			quote: row.quote
		}));
		// Los disponibles primero y, dentro de ellos, el precio por día.
		cars.sort((a, b) => {
			const availableA = a.quote?.available === false ? 1 : 0;
			const availableB = b.quote?.available === false ? 1 : 0;
			if (availableA !== availableB) return availableA - availableB;
			return (a.quote?.perUnitMin ?? 1e9) - (b.quote?.perUnitMin ?? 1e9);
		});
	} catch (cause) {
		error = /** @type {Error} */ (cause)?.message ?? 'API error';
		console.error('[rental] catálogo no disponible:', error);
	}

	return {
		lang,
		search,
		days,
		cars,
		error,
		total: cars.length
	};
};
