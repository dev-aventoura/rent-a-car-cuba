/**
 * @file src/routes/(www)/[[lang]]/info/[permalink]/+page.js
 * @description Carga de un artículo de `website_info`.
 *
 * Busca primero en el idioma de la ruta y, si el permalink no existe en ese
 * idioma, cae al inglés (los permalinks no están traducidos entre idiomas, así
 * que una misma URL puede resolverse con el artículo equivalente en inglés).
 */

import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { normalizeLang } from '$lib/site/format.js';

const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
	auth: { persistSession: false, autoRefreshToken: false }
});

/**
 * @param {string} permalink
 * @param {string} lang
 */
async function fetchArticle(permalink, lang) {
	const { data, error } = await supabase
		.from('website_info')
		.select('id, title, content, permalink, labels, language, author, media, created_at')
		.eq('permalink', permalink)
		.eq('language', lang)
		.eq('public', true)
		.limit(1);

	if (error) throw error;
	return data?.[0] ?? null;
}

/**
 * @param {any} article
 * @param {string} lang
 */
async function fetchRelated(article, lang) {
	const { data, error } = await supabase
		.from('website_info')
		.select('id, title, permalink, media, created_at')
		.eq('language', lang)
		.eq('public', true)
		.neq('id', article.id)
		.order('created_at', { ascending: false })
		.limit(3);

	if (error) throw error;
	return data ?? [];
}

/** @type {import('./$types').PageLoad} */
export const load = async ({ params }) => {
	const lang = normalizeLang(params.lang);
	const permalink = params.permalink ?? '';

	/** @type {any | null} */
	let article = null;
	let articleLang = lang;

	try {
		article = await fetchArticle(permalink, lang);
		if (!article && lang !== 'en') {
			article = await fetchArticle(permalink, 'en');
			if (article) articleLang = 'en';
		}
	} catch (error) {
		console.error('[info/[permalink]] no se pudo cargar website_info:', error?.message ?? error);
	}

	/** @type {any[]} */
	let related = [];
	if (article) {
		try {
			related = await fetchRelated(article, articleLang);
		} catch (error) {
			console.error('[info/[permalink]] no se pudieron cargar artículos relacionados:', error?.message ?? error);
		}
	}

	return { article, articleLang, related };
};
