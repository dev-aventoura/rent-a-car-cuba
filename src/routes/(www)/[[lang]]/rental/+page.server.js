/**
 * @file src/routes/(www)/[[lang]]/rental/+page.server.js
 * @description Listado de coches con su precio real para el rango de fechas.
 *
 * Toda la cotización ocurre en la API de DigiTour; aquí solo se resuelve la
 * búsqueda (fechas + localidades), se ordena y se valida. Si la API falla, la
 * página sigue viva con `error` para que el usuario pueda reintentar.
 */

import { searchCars } from '$lib/server/digitour.js';
import { loadLocalities } from '$lib/server/localities.js';
import { readSearch, searchIds } from '$lib/site/search.js';
import { localityName } from '$lib/site/localities.js';
import { rentalDays } from '$lib/site/format.js';

/** @type {import('./$types').PageServerLoad} */
export const load = async ({ url, params }) => {
	const lang = params.lang ?? 'es';

	/** @type {any[]} */
	let localities = [];
	try {
		localities = await loadLocalities();
	} catch (error) {
		console.error('[rental] localidades no disponibles:', error?.message ?? error);
	}

	const search = readSearch(url, localities);
	const days = rentalDays(search.from, search.to, search.ptime, search.dtime);

	/** @type {any[]} */
	let cars = [];
	/** @type {string | null} */
	let error = null;

	try {
		const { rows } = await searchCars({
			from: search.from,
			to: search.to,
			fromTime: search.ptime,
			toTime: search.dtime,
			limit: 100
		});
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
		localities,
		search: searchIds(search),
		pickupName: localityName(search.pickup, lang),
		dropoffName: localityName(search.dropoff, lang),
		samePlace: (search.pickup?.id ?? null) === (search.dropoff?.id ?? null),
		days,
		cars,
		error,
		total: cars.length
	};
};
