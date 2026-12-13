/**
 * @file src/routes/(www)/[[lang]]/rental/[slug]/+page.server.js
 * @description Detalle de un coche con su desglose de tarifas.
 */

import { error } from '@sveltejs/kit';
import { getCar, isNotFound } from '$lib/server/digitour.js';
import { loadLocalities } from '$lib/server/localities.js';
import { readSearch, searchIds } from '$lib/site/search.js';
import { localityName } from '$lib/site/localities.js';
import { rentalDays } from '$lib/site/format.js';
import { driverAgeRangeOf } from '$lib/site/driver-age.js';
import { bookingLeadDaysOf } from '$lib/site/booking-lead.js';

/** @type {import('./$types').PageServerLoad} */
export const load = async ({ params, url }) => {
	const lang = params.lang ?? 'es';

	/** @type {any[]} */
	let localities = [];
	try {
		localities = await loadLocalities();
	} catch (error) {
		console.error('[car] localidades no disponibles:', error?.message ?? error);
	}

	const search = readSearch(url, localities);

	try {
		const product = await getCar(params.slug, {
			from: search.from,
			to: search.to,
			fromTime: search.ptime,
			toTime: search.dtime
		});

		return {
			lang,
			slug: params.slug,
			localities,
			search: searchIds(search),
			pickupName: localityName(search.pickup, lang),
			dropoffName: localityName(search.dropoff, lang),
			samePlace: (search.pickup?.id ?? null) === (search.dropoff?.id ?? null),
			days: rentalDays(search.from, search.to, search.ptime, search.dtime),
			product: product.product,
			quote: product.quote,
			driverAge: driverAgeRangeOf(product.product),
			leadDays: bookingLeadDaysOf(product.product),
			// Solo las tarifas que cubren todo el rango: el resto no se puede vender.
			rates: product.rates.filter((rate) => rate.covers !== false)
		};
	} catch (cause) {
		if (isNotFound(cause)) {
			throw error(404, 'CAR_NOT_FOUND');
		}
		console.error('[car] no se pudo cargar el coche:', cause?.message ?? cause);
		throw error(502, 'CATALOG_UNAVAILABLE');
	}
};
