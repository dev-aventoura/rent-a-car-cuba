/**
 * @file src/routes/(www)/[[lang]]/contact/+page.server.js
 * @description Acción de servidor del formulario de contacto.
 *
 * El formulario se envía con un POST normal (funciona sin JavaScript) a esta
 * misma ruta. La acción valida los campos y reenvía el cuerpo en el formato
 * exacto que espera `src/routes/api/contact/+server.js`:
 *
 *   { "info": { "name", "email", "phone", "comments" } }
 *
 * Ese endpoint lee el cuerpo con `request.json()`, así que no se puede hacer
 * un POST directo del formulario (FormData/urlencoded) contra `/api/contact`:
 * la acción actúa de puente y mantiene el envío sin JavaScript.
 */

import { fail, redirect } from '@sveltejs/kit';
import { normalizeLang } from '$lib/site/format.js';
import { localePath } from '$lib/site/paths.js';
import dict from '$lib/site/i18n/pages/contact.js';

/** Correo razonable: el definitivo lo valida el buzón de destino. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Asuntos admitidos por el desplegable de la página. */
const SUBJECTS = ['booking', 'vehicle', 'trip', 'other'];

/**
 * @param {FormDataEntryValue | null} value
 * @returns {string}
 */
const text = (value) => String(value ?? '').trim();

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request, fetch, params }) => {
		const lang = normalizeLang(params.lang);
		const form = await request.formData();

		const rawSubject = text(form.get('subject'));
		const subject = SUBJECTS.includes(rawSubject) ? rawSubject : 'other';

		const values = {
			name: text(form.get('name')),
			email: text(form.get('email')).toLowerCase(),
			phone: text(form.get('phone')),
			subject,
			message: text(form.get('message')),
			privacy: form.get('privacy') === 'on'
		};

		/** @type {Record<string, string>} */
		const errors = {};

		if (!values.name) errors.name = 'required';
		if (!values.email) errors.email = 'required';
		else if (!EMAIL_RE.test(values.email)) errors.email = 'invalid';
		if (values.message.length < 10) errors.message = 'required';
		if (!values.privacy) errors.privacy = 'required';

		if (Object.keys(errors).length > 0) {
			return fail(400, { errors, values });
		}

		const subjectLabel =
			dict[lang]?.[`subject.${subject}`] ?? dict.es[`subject.${subject}`] ?? subject;

		// El endpoint solo muestra `comments`: el asunto se antepone al mensaje.
		// Escapar el HTML es responsabilidad del endpoint, que es público.
		const comments = [`Asunto: ${subjectLabel}`, '', values.message].join('\n');

		try {
			const response = await fetch('/api/contact', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					info: {
						name: values.name,
						email: values.email,
						phone: values.phone,
						comments
					}
				})
			});

			if (!response.ok) {
				throw new Error(`El endpoint de contacto respondió ${response.status}`);
			}
		} catch (cause) {
			console.error('[contact] no se pudo reenviar el mensaje:', cause?.message ?? cause);
			return fail(502, { errors: { form: 'unavailable' }, values });
		}

		throw redirect(303, `${localePath(lang, '/contact')}?sent=1`);
	}
};
