/**
 * @file src/routes/(www)/[[lang]]/about/+page.js
 * @description Carga de la página «Quiénes somos».
 *
 * El texto de presentación vive en `website_info` (fila editorial
 * `about_info`) y el equipo en `website_team`. Se consulta con la clave
 * anónima porque la página es universal (`+page.js`), y nunca se deja que un
 * fallo de red tumbe la página: en ese caso se pinta el texto de respaldo.
 */

import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { normalizeLang } from '$lib/site/format.js';
import { site } from '$config/config';

const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
	auth: { persistSession: false, autoRefreshToken: false }
});

const TEAM_BUCKET = `${site.cloud}static/media/upload/_team/`;

/**
 * Busca la fila de presentación en un idioma concreto.
 *
 * @param {string} lang
 * @param {boolean} onlyPublic
 */
async function fetchAboutRow(lang, onlyPublic) {
	let request = supabase
		.from('website_info')
		.select('id, title, content, language')
		.eq('title', 'about_info')
		.eq('language', lang);

	if (onlyPublic) request = request.eq('public', true);

	const { data, error } = await request.limit(1);
	if (error) throw error;
	return data?.[0] ?? null;
}

/** @type {import('./$types').PageLoad} */
export const load = async ({ params }) => {
	const lang = normalizeLang(params.lang);

	/** @type {any | null} */
	let about = null;
	let aboutLang = lang;

	try {
		// 1) Texto publicado en el idioma de la ruta y, si no hay, en inglés.
		about = await fetchAboutRow(lang, true);
		if (!about && lang !== 'en') {
			about = await fetchAboutRow('en', true);
			aboutLang = 'en';
		}

		// 2) Las filas editoriales de «about_info» no están marcadas como
		//    públicas porque no son artículos del listado, pero son el texto
		//    propio de esta página. Es el último recurso antes del texto local.
		if (!about) {
			for (const code of [lang, 'en']) {
				const row = await fetchAboutRow(code, false);
				if (row) {
					about = row;
					aboutLang = code;
					break;
				}
			}
		}
	} catch (error) {
		console.error('[about] no se pudo cargar website_info:', error?.message ?? error);
	}

	/** @type {any[]} */
	let team = [];
	try {
		const { data, error } = await supabase
			.from('website_team')
			.select('id, name, position, office, media')
			.order('id', { ascending: true });

		if (error) throw error;

		team = (data ?? []).map((member) => ({
			...member,
			image: member.media ? `${TEAM_BUCKET}${member.media}` : ''
		}));
	} catch (error) {
		console.error('[about] no se pudo cargar website_team:', error?.message ?? error);
	}

	return { about, aboutLang, team };
};
