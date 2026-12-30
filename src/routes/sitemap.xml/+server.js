/**
 * @file src/routes/sitemap.xml/+server.js
 * @description Sitemap del sitio público: páginas fijas y coches en los tres
 * idiomas, y artículos de la guía (cada uno con su permalink e idioma).
 */

import { searchCars } from '$lib/server/digitour.js';
import { query } from '$lib/server/db.js';
import { defaultSearch } from '$lib/site/site.js';

const HOST = 'https://rent-a-car-cuba.com';
const LANGS = ['es', 'en', 'de'];

/** Rutas sin prefijo de idioma. */
const STATIC_PATHS = ['/', '/rental', '/info', '/help', '/about', '/contact', '/legal', '/privacy', '/terms-of-use'];

/** @param {string} lang @param {string} path */
function localized(lang, path) {
	return `${HOST}/${lang}${path === '/' ? '' : path}`;
}

/**
 * Página con equivalente en los tres idiomas (hreflang cruzado).
 *
 * @param {string} lang
 * @param {string} path
 * @param {number} [priority]
 * @param {string} [lastmod]
 */
function urlEntry(lang, path, priority = 0.7, lastmod = '') {
	const alternates = LANGS.map(
		(code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${localized(code, path)}"/>`
	).join('\n');

	return `  <url>
    <loc>${localized(lang, path)}</loc>
${alternates}
    <xhtml:link rel="alternate" hreflang="x-default" href="${localized('es', path)}"/>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}    <priority>${priority}</priority>
  </url>`;
}

/**
 * Artículo: cada idioma tiene su propio permalink, así que no se cruzan
 * hreflang entre idiomas.
 *
 * @param {string} lang
 * @param {string} permalink
 * @param {string} lastmod
 */
function articleEntry(lang, permalink, lastmod) {
	return `  <url>
    <loc>${HOST}/${lang}/info/${encodeURIComponent(permalink)}</loc>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}    <priority>0.6</priority>
  </url>`;
}

export async function GET() {
	/** @type {string[]} */
	let cars = [];

	try {
		const search = defaultSearch();
		const { rows } = await searchCars({ from: search.from, to: search.to, limit: 100 });
		cars = rows.map((row) => row.slug);
	} catch (error) {
		// El sitemap no debe caerse porque la API esté de baja.
		console.error('[sitemap] catálogo no disponible:', error?.message ?? error);
	}

	/** @type {{ permalink: string, language: string, created_at?: string | Date }[]} */
	let articles = [];
	try {
		articles = await query(
			`select permalink, language, created_at from website_info where public is true`
		);
	} catch (error) {
		console.error('[sitemap] artículos no disponibles:', error?.message ?? error);
	}

	const entries = [
		...LANGS.flatMap((lang) =>
			STATIC_PATHS.map((path) => urlEntry(lang, path, path === '/' ? 1 : 0.8))
		),
		...LANGS.flatMap((lang) =>
			cars.map((slug) => urlEntry(lang, `/rental/${encodeURIComponent(slug)}`, 0.6))
		),
		...articles.map((article) =>
			articleEntry(
				article.language,
				article.permalink,
				article.created_at ? new Date(article.created_at).toISOString() : ''
			)
		)
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="https://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="https://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
