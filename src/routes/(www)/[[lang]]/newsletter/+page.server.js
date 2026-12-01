/**
 * @file src/routes/(www)/[[lang]]/newsletter/+page.server.js
 * @description Acción de servidor del formulario de newsletter (respaldo sin JS).
 *
 * La página inserta desde el navegador con `@supabase/supabase-js` (la política
 * RLS de `newsletter_list` permite INSERT al rol anónimo). Esta acción repite la
 * inserción en servidor para que el formulario siga funcionando sin JavaScript:
 * se envía por POST normal y el `on:submit|preventDefault` del cliente evita
 * que ambos caminos se ejecuten a la vez.
 *
 * Esquema real de `newsletter_list`: `id, created_at, email, confirmed`. No
 * existe la columna `language`, así que no se envía.
 */

import { fail, redirect } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { localePath } from '$lib/site/paths.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** El correo es único en la tabla (`newsletter_list_email_key`). */
function isDuplicate(error) {
	return (
		error?.code === '23505' ||
		/duplicate key|unique constraint|already exists/i.test(error?.message ?? '')
	);
}

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request, params }) => {
		const lang = params.lang ?? 'es';
		const form = await request.formData();
		const email = String(form.get('email') ?? '')
			.trim()
			.toLowerCase();

		if (!email || !EMAIL_RE.test(email)) {
			return fail(400, { errors: { email: 'invalid' }, email });
		}

		// `fetch` nativo: supabase-js lee cabeceras (`content-range`) que el
		// fetch de SvelteKit bloquea sin `filterSerializedResponseHeaders`.
		const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
			auth: { persistSession: false, autoRefreshToken: false }
		});

		let duplicate = false;
		try {
			const { error } = await supabase
				.from('newsletter_list')
				.insert({ email, confirmed: false });

			if (error) {
				if (isDuplicate(error)) duplicate = true;
				else throw error;
			}
		} catch (cause) {
			console.error('[newsletter] no se pudo guardar la suscripción:', cause?.message ?? cause);
			return fail(502, { errors: { form: 'unavailable' }, email });
		}

		const target = localePath(lang, '/newsletter/thank-you');
		throw redirect(303, duplicate ? `${target}?status=exists` : target);
	}
};
