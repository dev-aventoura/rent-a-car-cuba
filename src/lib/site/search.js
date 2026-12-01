/**
 * @file src/lib/site/search.js
 * @description Lectura y normalización de la búsqueda del buscador.
 *
 * Los puntos de recogida viajan como id de localidad de la API. Los enlaces
 * antiguos usaban códigos tipo `HAV-T3`; `findLocality` también resuelve por
 * nombre, y si no hay coincidencia se cae al punto por defecto.
 */

import { defaultSearch } from './site.js';
import { defaultLocality, findLocality } from './localities.js';
import { isoDate } from './format.js';

/**
 * @param {URL} url
 * @param {any[]} localities
 */
export function readSearch(url, localities) {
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

	const pickup = findLocality(localities, url.searchParams.get('pickup')) ?? defaultLocality(localities);
	const dropoffParam = url.searchParams.get('dropoff');
	const dropoff = dropoffParam
		? findLocality(localities, dropoffParam) ?? pickup
		: pickup;

	return {
		from,
		to,
		ptime: url.searchParams.get('ptime') || '10:00',
		dtime: url.searchParams.get('dtime') || '10:00',
		pickup,
		dropoff
	};
}

/** Ids para construir URLs (`?pickup=…&dropoff=…`). */
export function searchIds(search) {
	return {
		from: search.from,
		to: search.to,
		pickup: search.pickup ? String(search.pickup.id) : '',
		dropoff: search.dropoff ? String(search.dropoff.id) : ''
	};
}
