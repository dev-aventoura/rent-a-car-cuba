/**
 * @file src/lib/site/i18n/index.js
 * @description Traducciones del sitio público.
 *
 * El admin guarda las traducciones de contenido en `site_language`, pero la
 * interfaz nueva se traduce aquí: es texto de producto (botones, formularios,
 * mensajes de error) que no tiene sentido editar en base de datos.
 */

import { DEFAULT_LANG, normalizeLang } from '../format.js';
import en from './en.js';
import es from './es.js';
import de from './de.js';

/** @type {Record<string, Record<string, string>>} */
const DICTIONARIES = { es, en, de };

/**
 * Traduce una clave. Si falta la traducción cae al español y, si tampoco
 * existe, devuelve la propia clave para que el hueco sea visible.
 *
 * @param {string} lang
 * @param {string} key
 * @param {Record<string, string | number>} [vars]
 * @returns {string}
 */
export function t(lang, key, vars) {
	const locale = normalizeLang(lang);
	let text = DICTIONARIES[locale]?.[key] ?? DICTIONARIES[DEFAULT_LANG]?.[key] ?? key;

	if (vars) {
		for (const [name, value] of Object.entries(vars)) {
			text = text.replaceAll(`{${name}}`, String(value));
		}
	}
	return text;
}

/**
 * Crea un traductor atado a un idioma: `const tr = translator(lang); tr('nav.home')`.
 *
 * @param {string} lang
 */
export function translator(lang) {
	return (/** @type {string} */ key, /** @type {Record<string, string|number>} */ vars) =>
		t(lang, key, vars);
}

export { DICTIONARIES };
