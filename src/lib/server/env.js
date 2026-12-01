/**
 * @file src/lib/server/env.js
 * @description Configuración de servidor, leída una sola vez.
 *
 * Todo lo que hay aquí es privado: nunca debe importarse desde un componente
 * del navegador. Las variables se leen con `$env/dynamic/private` para que el
 * bundle de Vercel las resuelva en tiempo de ejecución y no queden incrustadas
 * en el build.
 */

import { env } from '$env/dynamic/private';

/** Error de configuración: preferimos romper al arrancar a fallar en silencio. */
const required = (name) => {
	const value = (env[name] ?? '').trim();
	if (!value) {
		throw new Error(
			`Falta la variable de entorno ${name}. Copia .env.example a .env y complétala.`
		);
	}
	return value;
};

const optional = (name, fallback = '') => (env[name] ?? '').trim() || fallback;

const apiUrl = required('AVENTOURA_API_URL').replace(/\/+$/, '');

export const serverConfig = {
	/** Base de la API DigiTour, sin barra final (`.../api/v1`). */
	apiUrl,
	/** Token de servidor con scopes catalog:read, bookings:write, customers:write. */
	apiToken: required('AVENTOURA_API_TOKEN'),
	/** Cadena de conexión PostgreSQL de Supabase. */
	databaseUrl: required('PRIVATE_SUPABASE_CONNECTION_STRING'),
	/** Región del pooler para reescribir `db.<ref>.supabase.co` (que es IPv6-only). */
	poolerRegion: optional('SUPABASE_DB_REGION', 'us-east-1'),
	/** Host del pooler ya listo, si se quiere evitar la reescritura automática. */
	poolerUrl: optional('PRIVATE_SUPABASE_POOLER_URL'),
	/** Modo de prueba: no crea reservas reales ni envía correos a producción. */
	dryRun: optional('BOOKING_DRY_RUN', 'false').toLowerCase() === 'true',
	/** Buzón que recibe copia (BCC) de cada reserva. `options.email.greetings_cco` manda. */
	opsBcc: optional('BOOKING_OPS_BCC'),
	/** Remitente por defecto si la tabla `options` no lo define. */
	mailFrom: optional('BOOKING_MAIL_FROM', 'Rent-a-car-Cuba <no-reply@aventoura.de>'),
	/** Nombre del sitio, para correos y metadatos. */
	siteName: optional('PUBLIC_SITE_NAME', 'Rent a Car Cuba'),
	/** Timeout de las llamadas a la API, en milisegundos. */
	apiTimeoutMs: Number(optional('AVENTOURA_API_TIMEOUT_MS', '15000'))
};
