/**
 * @file src/lib/server/db.js
 * @description Acceso a la base de datos de Supabase (PostgreSQL) del sitio.
 *
 * El admin sigue leyendo las mismas tablas con `@supabase/supabase-js`; aquí se
 * escribe con SQL directo para que una reserva sea atómica y no dependa del RLS
 * del rol anónimo.
 *
 * Nota sobre el host: Supabase publica la conexión directa en
 * `db.<ref>.supabase.co`, que solo tiene registro AAAA (IPv6). Muchos entornos
 * de build y de Vercel salen por IPv4, así que la cadena del `.env` se reescribe
 * al pooler IPv4 salvo que exista `PRIVATE_SUPABASE_POOLER_URL`.
 */

import pg from 'pg';
import { serverConfig } from './env.js';

const { Pool } = pg;

/**
 * Convierte la cadena directa de Supabase en una cadena válida sobre IPv4.
 *
 * @param {string} connectionString
 * @returns {string}
 */
function resolveConnectionString(connectionString) {
	if (serverConfig.poolerUrl) return serverConfig.poolerUrl;

	let url;
	try {
		url = new URL(connectionString);
	} catch {
		throw new Error('PRIVATE_SUPABASE_CONNECTION_STRING no es una URL válida');
	}

	const match = /^db\.([a-z0-9]+)\.supabase\.co$/i.exec(url.hostname);
	if (!match) return connectionString;

	const projectRef = match[1];
	url.hostname = `aws-0-${serverConfig.poolerRegion}.pooler.supabase.com`;
	url.port = '5432';
	url.username = `postgres.${projectRef}`;
	return url.toString();
}

/** Pool perezoso: en build no se abre ninguna conexión. */
let pool;

/** @returns {import('pg').Pool} */
export function getPool() {
	if (!pool) {
		pool = new Pool({
			connectionString: resolveConnectionString(serverConfig.databaseUrl),
			ssl: { rejectUnauthorized: false },
			max: 5,
			idleTimeoutMillis: 30_000,
			connectionTimeoutMillis: 10_000
		});

		// Sin este handler, un fallo del pool tumba el proceso serverless.
		pool.on('error', (error) => {
			console.error('[db] error en una conexión inactiva del pool:', error.message);
		});
	}
	return pool;
}

/**
 * Ejecuta una consulta con parámetros posicionales (`$1`, `$2`…).
 *
 * @template T
 * @param {string} text
 * @param {unknown[]} [params]
 * @returns {Promise<T[]>}
 */
export async function query(text, params = []) {
	const result = await getPool().query(text, params);
	return /** @type {T[]} */ (result.rows);
}

/**
 * Ejecuta una consulta que devuelve una sola fila.
 *
 * @template T
 * @param {string} text
 * @param {unknown[]} [params]
 * @returns {Promise<T | null>}
 */
export async function queryOne(text, params = []) {
	const rows = await query(text, params);
	return rows[0] ?? null;
}
