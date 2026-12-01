/**
 * @file src/routes/(www)/[[lang]]/rental/[slug]/+page.server.js
 * @description Detalle de un coche con su desglose de tarifas.
 */

import { getCar, isNotFound } from '$lib/server/digitour.js';
import { defaultSearch } from '$lib/site/site.js';
import { isoDate, rentalDays } from '$lib/site/format.js';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export const load = async ({ params, url }) => {
	const lang = params.lang ?? 'es';
	const fallback = defaultSearch();

	const today = new Date().toISOString().slice(0, 10);
	let from = isoDate(url.searchParams.get('from') || '') || fallback.from;
	if (from < today) from = fallback.from;
	let to = isoDate(url.searchParams.get('to') || '') || fallback.to;
	if (to <= from) {
		const value = new Date(`${from}T00:00:00Z`);
		value.setUTCDate(value.getUTCDate() + 7);
		to = value.toISOString().slice(0, 10);
	}

	const pickup = url.searchParams.get('pickup') || fallback.pickup;
	const dropoff = url.searchParams.get('dropoff') || pickup;

	try {
		const product = await getCar(params.slug, { from, to });

		return {
			lang,
			slug: params.slug,
			search: { from, to, pickup, dropoff },
			days: rentalDays(from, to),
			product: product.product,
			quote: product.quote,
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
