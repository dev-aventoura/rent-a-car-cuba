/**
 * @file src/routes/(www)/[[lang]]/+layout.server.js
 * @description Resuelve el idioma de la ruta una sola vez para todo el sitio.
 */

import { DEFAULT_LANG, normalizeLang } from '$lib/site/format.js';

/** @type {import('./$types').LayoutServerLoad} */
export const load = async ({ params, url }) => {
	const lang = params.lang ? normalizeLang(params.lang) : DEFAULT_LANG;

	return {
		lang,
		/** Ruta actual sin el prefijo de idioma, para el canonical. */
		path: url.pathname.replace(new RegExp(`^/${lang}(?=/|$)`), '') || '/'
	};
};
