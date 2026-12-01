/**
 * @file src/routes/sitemap.xml/+server.js
 * @description Sitemap del sitio público: páginas fijas en los tres idiomas y
 * los coches que ahora mismo devuelve el catálogo de DigiTour.
 */

import { searchCars } from '$lib/server/digitour.js';
import { defaultSearch } from '$lib/site/site.js';

const HOST = 'https://rent-a-car-cuba.com';
const LANGS = ['es', 'en', 'de'];

/** Rutas sin prefijo de idioma. */
const STATIC_PATHS = ['/', '/rental', '/info', '/help', '/about', '/contact', '/legal', '/privacy', '/terms-of-use'];

/**
 * @param {string} path
 * @param {number} [priority]
 */
function urlEntry(path, priority = 0.7) {
	const alternates = LANGS.map(
		(lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${HOST}/${lang}${path === '/' ? '' : path}"/>`
	).join('\n');

	return `  <url>
    <loc>${HOST}${path === '/' ? '' : path}</loc>
${alternates}
    <xhtml:link rel="alternate" hreflang="x-default" href="${HOST}/es${path === '/' ? '' : path}"/>
    <priority>${priority}</priority>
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

	const entries = [
		...STATIC_PATHS.map((path) => urlEntry(path, path === '/' ? 1 : 0.8)),
		...cars.map((slug) => urlEntry(`/rental/${encodeURIComponent(slug)}`, 0.6))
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
