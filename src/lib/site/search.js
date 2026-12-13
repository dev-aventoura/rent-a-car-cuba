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
import { isoDate, normalizeTime } from './format.js';
import { earliestPickupDate } from './booking-lead.js';

/** Horas por defecto del buscador, como en el sitio anterior. */
const DEFAULT_TIME = '10:00';

/**
 * @param {URL} url
 * @param {any[]} localities
 */
export function readSearch(url, localities) {
	const fallback = defaultSearch();
	const minFrom = earliestPickupDate(7);

	let from = isoDate(url.searchParams.get('from') || '') || fallback.from;
	if (from < minFrom) from = fallback.from;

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
		ptime: normalizeTime(url.searchParams.get('ptime')) || DEFAULT_TIME,
		dtime: normalizeTime(url.searchParams.get('dtime')) || DEFAULT_TIME,
		pickup,
		dropoff
	};
}

/**
 * Valores serializables para construir URLs (`?from=…&pickup=…&ptime=…`).
 *
 * Incluye las horas de recogida y devolución para que cualquier enlace que
 * salga de una búsqueda conserve el rango completo.
 *
 * @param {any} search
 */
export function searchIds(search) {
	return {
		from: search.from,
		to: search.to,
		ptime: search.ptime || DEFAULT_TIME,
		dtime: search.dtime || DEFAULT_TIME,
		pickup: search.pickup ? String(search.pickup.id) : '',
		dropoff: search.dropoff ? String(search.dropoff.id) : ''
	};
}
