/**
 * @file src/routes/(www)/[[lang]]/+page.server.js
 * @description Carga de la portada: coches destacados (API), opiniones y
 * artículos (Supabase). Ninguna de las tres fuentes puede tumbar la página: si
 * fallan, la portada se pinta sin esa sección.
 */

import { searchCars } from '$lib/server/digitour.js';
import { loadLocalities } from '$lib/server/localities.js';
import { query } from '$lib/server/db.js';
import { defaultSearch } from '$lib/site/site.js';
import { defaultLocality } from '$lib/site/localities.js';
import { rentalDays } from '$lib/site/format.js';

/** @type {import('./$types').PageServerLoad} */
export const load = async ({ params }) => {
	const lang = params.lang ?? 'es';
	const fallback = defaultSearch();

	/** @type {any[]} */
	let localities = [];
	try {
		localities = await loadLocalities();
	} catch (error) {
		console.error('[home] localidades no disponibles:', error?.message ?? error);
	}

	const pickup = defaultLocality(localities);
	const search = {
		...fallback,
		ptime: '10:00',
		dtime: '10:00',
		pickup: pickup ? String(pickup.id) : '',
		dropoff: pickup ? String(pickup.id) : ''
	};
	const days = rentalDays(search.from, search.to, search.ptime, search.dtime);

	/** @type {any[]} */
	let featured = [];
	let apiError = false;

	try {
		const { rows } = await searchCars({
			from: search.from,
			to: search.to,
			fromTime: search.ptime,
			toTime: search.dtime,
			limit: 24
		});
		featured = rows
			.filter((row) => row?.quote?.available !== false)
			.slice(0, 3)
			.map((row) => ({
				slug: row.slug,
				title: row.title,
				supplier: row.subtitle,
				image: row.image,
				price: row.price,
				currency: row.currency,
				quote: row.quote
			}));
	} catch (error) {
		apiError = true;
		console.error('[home] catálogo no disponible:', error?.message ?? error);
	}

	/** @type {any[]} */
	let reviews = [];
	try {
		reviews = await query(
			`select name, country, content from website_reviews
			 where public is true and language = $1
			 order by id desc limit 6`,
			[lang]
		);
	} catch (error) {
		console.error('[home] opiniones no disponibles:', error?.message ?? error);
	}

	/** @type {any[]} */
	let articles = [];
	try {
		articles = await query(
			`select id, title, permalink, content, media from website_info
			 where public is true and frontpage is true and language = $1
			 order by id desc limit 4`,
			[lang]
		);
	} catch (error) {
		console.error('[home] artículos no disponibles:', error?.message ?? error);
	}

	return {
		search,
		localities,
		days,
		featured,
		apiError,
		reviews: reviews.map((review) => ({
			...review,
			excerpt: String(review.content ?? '').replace(/<[^>]+>/g, '').slice(0, 220)
		})),
		articles: articles.map((article) => ({
			id: article.id,
			title: article.title,
			permalink: article.permalink,
			excerpt: String(article.content ?? '')
				.replace(/<[^>]+>/g, ' ')
				.replace(/\s+/g, ' ')
				.slice(0, 160)
		}))
	};
};
