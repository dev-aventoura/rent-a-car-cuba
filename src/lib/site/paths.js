/**
 * @file src/lib/site/paths.js
 * @description Construcción de rutas con prefijo de idioma.
 *
 * Todo el sitio vive bajo `/[lang]/…`; estas funciones evitan repetir el
 * `/${lang}` en cada componente y dejan un único punto donde cambiarlo.
 */

import { normalizeLang } from './format.js';

/**
 * @param {string} lang
 * @param {string} [path] Ruta sin idioma (`/rental`).
 * @returns {string}
 */
export function localePath(lang, path = '/') {
	const locale = normalizeLang(lang);
	const clean = path.startsWith('/') ? path : `/${path}`;
	return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
}

/**
 * Ruta de resultados con la búsqueda serializada (fechas, horas y puntos).
 *
 * @param {string} lang
 * @param {{ from?: string, to?: string, pickup?: string, dropoff?: string, ptime?: string, dtime?: string }} search
 */
export function rentalPath(lang, search = {}) {
	const params = new URLSearchParams();
	for (const key of /** @type {const} */ (['from', 'to', 'pickup', 'dropoff', 'ptime', 'dtime'])) {
		const value = search[key];
		if (value) params.set(key, value);
	}
	const query = params.toString();
	return localePath(lang, '/rental') + (query ? `?${query}` : '');
}

/**
 * Ruta de detalle de un coche, con las mismas claves de búsqueda.
 *
 * @param {string} lang
 * @param {string} slug
 * @param {{ from?: string, to?: string, pickup?: string, dropoff?: string, ptime?: string, dtime?: string }} [search]
 */
export function carPath(lang, slug, search = {}) {
	const base = localePath(lang, `/rental/${encodeURIComponent(slug)}`);
	return `${base}${querySuffix(search)}`;
}

/**
 * Ruta del formulario de reserva.
 *
 * @param {string} lang
 * @param {{ slug?: string, from?: string, to?: string, pickup?: string, dropoff?: string, ptime?: string, dtime?: string }} params
 */
export function bookingPath(lang, params = {}) {
	const { slug, ...search } = params;
	const base = localePath(lang, '/booking');
	const all = slug ? { ...search, car: slug } : search;
	return `${base}${querySuffix(all)}`;
}

/** @param {Record<string, string | undefined>} [search] */
function querySuffix(search = {}) {
	const params = new URLSearchParams();
	for (const [key, value] of Object.entries(search)) {
		if (value) params.set(key, value);
	}
	const query = params.toString();
	return query ? `?${query}` : '';
}

/** Cambia el idioma manteniendo la ruta y la query actuales. */
export function swapLangPath(pathname, search, lang) {
	const segments = pathname.split('/').filter(Boolean);
	if (segments.length && /^(es|en|de)$/.test(segments[0])) segments.shift();
	const rest = segments.length ? `/${segments.join('/')}` : '';
	return `/${lang}${rest}${search || ''}`;
}
