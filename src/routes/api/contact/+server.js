/**
 * @file src/routes/api/contact/+server.js
 * @description Formulario de contacto del sitio público.
 *
 * Recibe `{ info: { name, email, phone, comments } }` en JSON (lo envía la
 * acción de `(www)/[[lang]]/contact/+page.server.js`) y lo manda al buzón del
 * equipo con el mismo SMTP que las reservas: Office365 configurado en `.env`,
 * con respaldo a la tabla `options`.
 *
 * Todo el contenido del visitante se escapa antes de entrar en el HTML: el
 * endpoint es público y sin escapar se podría usar para inyectar marcado en el
 * correo interno.
 */

import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { sendMail } from '$lib/server/mailer.js';

/** Buzón que recibe los mensajes; se puede cambiar con `CONTACT_MAIL_TO`. */
const RECIPIENT = (env.CONTACT_MAIL_TO ?? '').trim() || 'info@aventoura.de';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** @param {unknown} value */
const text = (value) => String(value ?? '').trim();

/** @param {string} value */
function escapeHtml(value) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

/** Cuerpo del correo interno, en texto plano además de HTML. */
function buildHtml({ name, email, phone, comments }) {
	const row = (label, value) =>
		`<tr><td style="padding:8px 12px;border-bottom:1px solid #e6e1d8;color:#38505c;width:30%">${label}</td><td style="padding:8px 12px;border-bottom:1px solid #e6e1d8;color:#0b1f2a">${value}</td></tr>`;

	return `<div style="font-family:Arial,sans-serif;color:#0b1f2a;max-width:640px">
		<h2 style="margin:0 0 4px">Nuevo mensaje desde la web</h2>
		<p style="margin:0 0 16px;color:#38505c;font-size:13px">Formulario de contacto de Rent a Car Cuba</p>
		<table style="width:100%;border-collapse:collapse;font-size:14px">
			${row('Nombre', escapeHtml(name) || '—')}
			${row('Correo', `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>`)}
			${row('Teléfono', escapeHtml(phone) || '—')}
		</table>
		<h3 style="margin:20px 0 6px;font-size:14px">Mensaje</h3>
		<div style="white-space:pre-wrap;font-size:14px;line-height:1.6">${escapeHtml(comments)}</div>
	</div>`;
}

/** @type {import('./$types').RequestHandler} */
export async function POST({ request }) {
	/** @type {any} */
	let body;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'invalid_json' }, { status: 400 });
	}

	const info = body?.info ?? {};
	const name = text(info.name);
	const email = text(info.email).toLowerCase();
	const phone = text(info.phone);
	const comments = text(info.comments);

	if (!email || !EMAIL_RE.test(email)) {
		return json({ error: 'invalid_email' }, { status: 400 });
	}
	if (comments.length < 3) {
		return json({ error: 'missing_message' }, { status: 400 });
	}

	const subject = `Consulta web — ${name || email}`;

	try {
		await sendMail({
			to: RECIPIENT,
			replyTo: email,
			subject,
			html: buildHtml({ name, email, phone, comments }),
			text: `Nuevo mensaje desde la web\n\nNombre: ${name}\nCorreo: ${email}\nTeléfono: ${phone}\n\n${comments}`
		});
	} catch (cause) {
		console.error('[contact] no se pudo enviar el mensaje:', cause?.message ?? cause);
		return json({ error: 'send_failed' }, { status: 502 });
	}

	return json({ success: true });
}
