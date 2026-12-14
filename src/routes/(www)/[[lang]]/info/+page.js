/**
 * @file src/routes/(www)/[[lang]]/info/+page.js
 * @description Listado de artículos de la guía (`website_info`).
 *
 * Solo se muestran filas publicadas en el idioma de la ruta; si ese idioma aún
 * no tiene artículos se cae al inglés. El extracto se calcula en el servidor
 * para no enviar el HTML completo de cada artículo al navegador.
 */

import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { normalizeLang } from '$lib/site/format.js';
import { htmlToExcerpt } from '$lib/site/html.js';

const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
	auth: { persistSession: false, autoRefreshToken: false }
});

/** @param {string} lang */
async function fetchArticles(lang) {
	const { data, error } = await supabase
		.from('website_info')
		.select('id, title, permalink, labels, author, media, content, created_at, menu, frontpage, language')
		.eq('language', lang)
		.eq('public', true)
		.order('frontpage', { ascending: false })
		.order('created_at', { ascending: false });

	if (error) throw error;
	return data ?? [];
}

/** @type {import('./$types').PageLoad} */
export const load = async ({ params }) => {
	const lang = normalizeLang(params.lang);

	/** @type {any[]} */
	let articles = [];
	let articlesLang = lang;
	let articlesError = false;

	try {
		articles = await fetchArticles(lang);
		if (articles.length === 0 && lang !== 'en') {
			articles = await fetchArticles('en');
			articlesLang = 'en';
		}
	} catch (error) {
		articlesError = true;
		console.error('[info] no se pudo cargar website_info:', error?.message ?? error);
	}

	return {
		articles: articles.map((article) => ({
			...article,
			excerpt: htmlToExcerpt(article.content)
		})),
		articlesLang,
		articlesError
	};
};
