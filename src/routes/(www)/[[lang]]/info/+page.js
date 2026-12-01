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

const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
	auth: { persistSession: false, autoRefreshToken: false }
});

/** Entidades HTML que aparecen en los artículos antiguos de la base de datos. */
const NAMED_ENTITIES = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	aacute: 'á',
	eacute: 'é',
	iacute: 'í',
	oacute: 'ó',
	uacute: 'ú',
	uuml: 'ü',
	auml: 'ä',
	ouml: 'ö',
	szlig: 'ß',
	ntilde: 'ñ',
	Aacute: 'Á',
	Eacute: 'É',
	Iacute: 'Í',
	Oacute: 'Ó',
	Uacute: 'Ú',
	Uuml: 'Ü',
	Auml: 'Ä',
	Ouml: 'Ö',
	Ntilde: 'Ñ',
	agrave: 'à',
	egrave: 'è',
	igrave: 'ì',
	ograve: 'ò',
	ugrave: 'ù',
	acirc: 'â',
	ecirc: 'ê',
	icirc: 'î',
	ocirc: 'ô',
	ucirc: 'û',
	aelig: 'æ',
	oslash: 'ø',
	aring: 'å',
	ccedil: 'ç',
	ldquo: '“',
	rdquo: '”',
	lsquo: '‘',
	rsquo: '’',
	laquo: '«',
	raquo: '»',
	ndash: '–',
	mdash: '—',
	hellip: '…',
	middot: '·',
	bull: '•',
	deg: '°',
	euro: '€',
	copy: '©',
	reg: '®',
	trade: '™',
	frac12: '½',
	times: '×'
};

/** @param {string} text */
function decodeEntities(text) {
	return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, code) => {
		if (code[0] === '#') {
			const hex = code[1]?.toLowerCase() === 'x';
			const value = parseInt(hex ? code.slice(2) : code.slice(1), hex ? 16 : 10);
			return Number.isFinite(value) ? String.fromCodePoint(value) : match;
		}
		return NAMED_ENTITIES[code] ?? match;
	});
}

/**
 * @param {string} html
 * @param {number} [max]
 */
function excerpt(html, max = 220) {
	const text = decodeEntities(String(html ?? '').replace(/<[^>]*>/g, ' '))
		.replace(/\s+/g, ' ')
		.trim();

	if (text.length <= max) return text;

	const cut = text.slice(0, max);
	const lastSpace = cut.lastIndexOf(' ');
	return `${(lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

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
			excerpt: excerpt(article.content)
		})),
		articlesLang,
		articlesError
	};
};
