/**
 * @file src/lib/server/mailer.js
 * @description Envío de los correos de reserva.
 *
 * Reutiliza las plantillas HTML que el equipo ya edita en el admin
 * (`website_templates`, códigos `email_greetings_es|en|de`) y la configuración
 * SMTP de la tabla `options`, de modo que un cambio allí se refleja aquí sin
 * tocar código.
 *
 * Si el correo falla, la reserva sigue adelante: se registra el error y el
 * administrador la ve igualmente en el panel.
 */

import nodemailer from 'nodemailer';
import { lookup } from 'node:dns/promises';
import { query, queryOne } from './db.js';
import { serverConfig } from './env.js';
import { money } from '$lib/site/format.js';

/** @typedef {{ host: string, port: number, secure: boolean, user: string, pass: string, from: string, bcc: string }} MailConfig */

/** Caché de la configuración: cambia muy poco y no conviene leerla en cada reserva. */
/** @type {{ value: MailConfig, expires: number } | null} */
let cached = null;
const TTL_MS = 5 * 60_000;

/**
 * Lee la configuración SMTP. Las variables de entorno mandan; la tabla
 * `options` (panel) queda como respaldo para no romper instalaciones que ya la
 * tienen configurada.
 *
 * @returns {Promise<MailConfig>}
 */
async function readMailConfig() {
	if (cached && cached.expires > Date.now()) return cached.value;

	/** @type {Record<string, string>} */
	let options = {};
	try {
		const rows = await query(
			`select code, value from options where code like 'email.%'`
		);
		options = Object.fromEntries(rows.map((row) => [row.code, row.value]));
	} catch (error) {
		console.error('[mail] no se pudieron leer las opciones SMTP:', error?.message ?? error);
	}

	const config = {
		host: process.env.SMTP_HOST || options['email.smtp_host'] || '',
		port: Number(process.env.SMTP_PORT || options['email.smtp_port'] || 587),
		secure: String(process.env.SMTP_SECURE ?? options['email.smtp_secure'] ?? 'false') === 'true',
		user: process.env.SMTP_USER || options['email.smtp_user'] || '',
		pass: process.env.SMTP_PASS || options['email.smtp_password'] || '',
		from: serverConfig.mailFrom,
		bcc: options['email.greetings_cco'] || serverConfig.opsBcc
	};

	cached = { value: config, expires: Date.now() + TTL_MS };
	return config;
}

/** @returns {import('nodemailer').Transporter} */
async function createTransport(config) {
	if (!config.host) {
		throw new Error('No hay servidor SMTP configurado (options.email.smtp_host)');
	}

	// Node resuelve con c-ares (`dns.resolve4`), que en algunas redes no llega al
	// DNS y responde ETIMEOUT aunque el sistema resuelva bien. Resolvemos con el
	// resolutor del sistema y conectamos por IP conservando el nombre para TLS.
	const host = await resolveHost(config.host);

	return nodemailer.createTransport({
		host: host.address,
		port: config.port,
		secure: config.secure,
		auth: config.user ? { user: config.user, pass: config.pass } : undefined,
		tls: { rejectUnauthorized: false, servername: host.name },
		connectionTimeout: 10_000,
		greetingTimeout: 10_000,
		socketTimeout: 20_000
	});
}

/**
 * @param {string} hostname
 * @returns {Promise<{ address: string, name: string }>}
 */
async function resolveHost(hostname) {
	// Ya es una IP: nos la quedamos tal cual.
	if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(':')) {
		return { address: hostname, name: hostname };
	}

	try {
		const { address } = await lookup(hostname, { family: 4 });
		return { address, name: hostname };
	} catch {
		return { address: hostname, name: hostname };
	}
}

/**
 * Servidores que se prueban, en orden.
 *
 * La tabla `options` de Supabase apunta hoy a `mx.aventoura.cu`, que no resuelve
 * por DNS público; el buzón `no-reply@aventoura.de` sí funciona contra
 * Microsoft 365 (es lo que usa el propio panel para sus correos). En vez de
 * depender de un único valor, el mailer busca el primer servidor que responda y
 * lo recuerda durante unos minutos.
 *
 * @param {MailConfig} config
 * @returns {{ host: string, port: number, secure: boolean }[]}
 */
function candidates(config) {
	const list = [];

	if (process.env.SMTP_HOST) {
		list.push({
			host: process.env.SMTP_HOST,
			port: Number(process.env.SMTP_PORT || 587),
			secure: String(process.env.SMTP_SECURE) === 'true'
		});
	}
	if (config.host) list.push({ host: config.host, port: config.port, secure: config.secure });

	// Compatibilidad con el buzón del equipo (panel y flujo anterior).
	if (config.user?.endsWith('@aventoura.de')) {
		list.push({ host: 'smtp.office365.com', port: 587, secure: false });
	}

	// Sin duplicados.
	const seen = new Set();
	return list.filter((item) => {
		const key = `${item.host}:${item.port}`;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}

/** Servidor que funcionó la última vez, para no repetir la búsqueda. */
/** @type {{ host: string, port: number, secure: boolean, expires: number } | null} */
let workingServer = null;

/**
 * Devuelve un transporte ya verificado (o el primero que responda).
 *
 * @param {MailConfig} config
 * @returns {Promise<{ transport: import('nodemailer').Transporter, server: { host: string, port: number, secure: boolean } }>}
 */
async function resolveTransport(config) {
	if (workingServer && workingServer.expires > Date.now()) {
		return {
			transport: await createTransport({ ...config, ...workingServer }),
			server: workingServer
		};
	}

	let lastError;
	for (const server of candidates(config)) {
		const transport = await createTransport({ ...config, ...server });
		try {
			await transport.verify();
			workingServer = { ...server, expires: Date.now() + TTL_MS };
			return { transport, server };
		} catch (error) {
			lastError = error;
			console.warn(`[mail] ${server.host}:${server.port} no responde: ${error?.message ?? error}`);
			transport.close?.();
		}
	}

	throw new Error(`Ningún servidor SMTP responde: ${lastError?.message ?? 'sin candidatos'}`);
}

/**
 * Sustituye los marcadores `[[booking.ref]]`, `[[personal.name]]`… y
 * `[[voucher_html]]` de una plantilla.
 *
 * @param {string} text
 * @param {{ booking: Record<string, any>, personal: Record<string, any>, voucher_html?: string }} context
 */
export function renderTemplate(text, context) {
	if (!text) return '';

	// Objetos anidados: [[booking.trip_loc_departure.Name]]
	const nested = text.replace(/\[\[([a-z_]+)\.([a-z_]+)\.([A-Za-z_]+)\]\]/gi, (match, group, key, sub) => {
		const value = context?.[group]?.[key]?.[sub];
		return value === undefined || value === null ? '' : String(value);
	});

	// Objetos planos: [[booking.ref]], [[personal.email]]
	const flat = nested.replace(/\[\[([a-z_]+)\.([A-Za-z_]+)\]\]/gi, (match, group, key) => {
		const value = context?.[group]?.[key];
		return value === undefined || value === null ? '' : String(value);
	});

	return flat.replaceAll('[[voucher_html]]', context.voucher_html ?? '');
}

/** Etiquetas del resguardo por idioma. */
const VOUCHER_LABELS = {
	es: ['Reserva', 'Vehículo', 'Recogida', 'Devolución', 'Duración', 'Importe'],
	en: ['Booking', 'Vehicle', 'Pick-up', 'Drop-off', 'Duration', 'Amount'],
	de: ['Buchung', 'Fahrzeug', 'Abholung', 'Rückgabe', 'Dauer', 'Betrag']
};

/**
 * HTML del resguardo que se inyecta en la plantilla.
 *
 * @param {Record<string, any>} booking
 * @param {string} [lang]
 */
function voucherHtml(booking, lang = 'es') {
	const [ref, vehicle, pickup, dropoff, duration, amount] =
		VOUCHER_LABELS[lang] ?? VOUCHER_LABELS.es;
	const days = { es: 'días', en: 'days', de: 'Tage' }[lang] ?? 'días';

	const rows = [
		[ref, booking.ref],
		[vehicle, `${booking.car_type} · ${booking.vendor}`],
		[pickup, `${booking.start_date} ${booking.start_hour} — ${booking.trip_loc_departure?.Name ?? ''}`],
		[dropoff, `${booking.end_date} ${booking.end_hour} — ${booking.trip_loc_return?.Name ?? ''}`],
		[duration, `${booking.trip_length} ${days}`],
		[amount, `${booking.price} ${booking.currency}`]
	];

	// Extras y total: solo aparecen cuando el cliente ha contratado alguno.
	if (Array.isArray(booking.extras) && booking.extras.length > 0) {
		const extrasLabel = { es: 'Extras', en: 'Extras', de: 'Extras' }[lang] ?? 'Extras';
		const totalLabel = { es: 'Total', en: 'Total', de: 'Gesamt' }[lang] ?? 'Total';
		const list = booking.extras
			.map((extra) => {
				const quantity = Number(extra.quantity ?? 1);
				const prefix = quantity > 1 ? `${quantity} × ` : '';
				const value = extra.total ? ` (${extra.total} ${booking.currency})` : '';
				return `${prefix}${extra.name}${value}`;
			})
			.join(' · ');

		rows.push([extrasLabel, list]);
		if (booking.grand_total) {
			rows.push([totalLabel, `${booking.grand_total} ${booking.currency}`]);
		}
	}

	return `<table style="width:100%;border-collapse:collapse;margin:16px 0;font-family:Arial,sans-serif;font-size:14px">
		${rows
			.map(
				([label, value]) =>
					`<tr><td style="padding:8px 12px;border-bottom:1px solid #e6e1d8;color:#38505c;width:38%">${escapeHtml(
						String(label)
					)}</td><td style="padding:8px 12px;border-bottom:1px solid #e6e1d8;font-weight:bold;color:#0b1f2a">${escapeHtml(
						String(value ?? '')
					)}</td></tr>`
			)
			.join('')}
	</table>`;
}

/** @param {string} value */
function escapeHtml(value) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

/**
 * Envía el correo de confirmación al cliente y copia oculta al equipo.
 *
 * @param {{
 *   to: string,
 *   lang: string,
 *   booking: Record<string, any>,
 *   personal: Record<string, any>
 * }} params
 * @returns {Promise<{ sent: boolean, error?: string }>}
 */
export async function sendBookingEmail({ to, lang, booking, personal }) {
	try {
		const config = await readMailConfig();
		const code = `email_greetings_${['es', 'en', 'de'].includes(lang) ? lang : 'es'}`;

		const template = await queryOne(
			`select title, content from website_templates where code = $1 limit 1`,
			[code]
		);

		const context = { booking, personal, voucher_html: voucherHtml(booking, lang) };

		const subject = template?.title
			? renderTemplate(template.title, context)
			: `Reserva ${booking.ref} — ${booking.car_type}`;

		const html = template?.content
			? renderTemplate(template.content, context)
			: `<p>Hola ${personal.full_name ?? ''},</p><p>Hemos recibido tu reserva <strong>${booking.ref}</strong>.</p>${context.voucher_html}`;

		// Las plantillas del panel apuntan la foto del coche a la ruta antigua de
		// Storage (`…/_rentals/<code>.webp`), que ya no existe: se sustituye por
		// la imagen que devuelve el catálogo de DigiTour.
		const finalHtml = booking.image
			? html.replace(
					/<img\b[^>]*\bsrc="[^"]*\/_rentals\/[^"]*"[^>]*>/gi,
					`<img src="${escapeHtml(String(booking.image))}" alt="${escapeHtml(
						String(booking.car_type ?? '')
					)}" width="300" style="max-width:100%;height:auto">`
				)
			: html;

		const { transport, server } = await resolveTransport(config);

		// En pruebas no se molesta a la lista de operaciones con correos falsos.
		const bcc = serverConfig.dryRun ? '' : config.bcc;

		await transport.sendMail({
			from: config.from,
			to,
			bcc: bcc || undefined,
			subject,
			html: finalHtml
		});

		console.info(`[mail] reserva ${booking.ref} enviada por ${server.host}:${server.port}`);

		return { sent: true };
	} catch (error) {
		console.error('[mail] no se pudo enviar la reserva:', error?.message ?? error);
		return { sent: false, error: String(error?.message ?? error) };
	}
}

/** Importe con símbolo, expuesto para plantillas y pruebas. */
export { money };

/**
 * Envía un correo con la misma configuración SMTP del sitio (Office365 por
 * `.env`, con respaldo a `options`). Lo usa el formulario de contacto.
 *
 * Lanza si el envío falla: cada llamador decide qué hacer con el error.
 *
 * @param {{ to: string, subject: string, html: string, text?: string, replyTo?: string }} message
 * @returns {Promise<{ sent: true, server: { host: string, port: number } }>}
 */
export async function sendMail({ to, subject, html, text, replyTo }) {
	const config = await readMailConfig();
	const { transport, server } = await resolveTransport(config);

	await transport.sendMail({
		from: config.from,
		to,
		subject,
		html,
		text,
		replyTo: replyTo || undefined
	});

	console.info(`[mail] "${subject}" enviado a ${to} por ${server.host}:${server.port}`);

	return { sent: true, server };
}
