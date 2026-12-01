/**
 * @file src/routes/(www)/[[lang]]/help/+page.js
 * @description Carga de las preguntas frecuentes desde `website_faq`.
 *
 * Filtra por idioma y por `active`, con caída a inglés si ese idioma todavía
 * no tiene preguntas publicadas. Un fallo de red no rompe la página: devuelve
 * la lista vacía y la vista muestra su estado alternativo.
 */

import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { normalizeLang } from '$lib/site/format.js';

const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
	auth: { persistSession: false, autoRefreshToken: false }
});

/**
 * @param {string} lang
 * @returns {Promise<any[]>}
 */
async function fetchFaq(lang) {
	const { data, error } = await supabase
		.from('website_faq')
		.select('id, title, content, section, language')
		.eq('language', lang)
		.eq('active', true)
		.order('id', { ascending: true });

	if (error) throw error;
	return data ?? [];
}

/** @type {import('./$types').PageLoad} */
export const load = async ({ params }) => {
	const lang = normalizeLang(params.lang);

	/** @type {any[]} */
	let faq = [];
	let faqLang = lang;

	try {
		faq = await fetchFaq(lang);
		if (faq.length === 0 && lang !== 'en') {
			faq = await fetchFaq('en');
			faqLang = 'en';
		}
	} catch (error) {
		console.error('[help] no se pudo cargar website_faq:', error?.message ?? error);
	}

	return { faq, faqLang };
};
