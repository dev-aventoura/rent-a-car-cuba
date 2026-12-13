/**
 * @file src/lib/server/booking-reference.js
 * @description Referencia idempotente de una reserva de la web.
 *
 * La web crea la reserva en la API de DigiTour con una `reference` que actúa
 * como clave de idempotencia: la API nunca crea dos reservas con la misma
 * referencia. Si la referencia se generase al azar en cada envío, un doble
 * clic, un reintento del navegador o una recarga del formulario crearían
 * reservas duplicadas (pasó con 20 envíos en 15 segundos).
 *
 * Aquí la referencia se deriva del contenido de la reserva (coche, fechas,
 * horas, puntos, correo y extras) más el día y la hora en UTC. Así todos los
 * envíos del mismo formulario dentro de la misma hora producen exactamente la
 * misma referencia y la API devuelve la reserva que ya existe.
 *
 * Módulo puro (solo `node:crypto`): no importa SvelteKit ni la base de datos.
 */

import { createHash } from 'node:crypto';

/**
 * Crea la referencia idempotente `RAC-<AAAAMMDDHH>-<HASH>` (31 caracteres,
 * compatible con `^[A-Za-z0-9-]{3,40}$` de la API).
 *
 * @param {{
 *   car: string,
 *   from: string,
 *   to: string,
 *   ptime?: string,
 *   dtime?: string,
 *   pickup?: string,
 *   dropoff?: string,
 *   email?: string,
 *   extras?: { code?: string, quantity?: number }[]
 * }} input
 * @returns {string}
 */
export function createBookingReference(input) {
	// Cubeta de una hora en UTC: agrupa los envíos repetidos sin impedir una
	// nueva reserva legítima el mismo día.
	const bucket = new Date().toISOString().slice(0, 13).replaceAll(/[-T:]/g, '');

	const extras = [...(Array.isArray(input.extras) ? input.extras : [])]
		.map((extra) => `${String(extra?.code ?? '').trim().toLowerCase()}:${Number(extra?.quantity ?? 0)}`)
		.sort()
		.join(',');

	const parts = [
		input.car,
		input.from,
		input.to,
		input.ptime,
		input.dtime,
		input.pickup,
		input.dropoff,
		String(input.email ?? '').trim().toLowerCase(),
		extras
	].map((value) => String(value ?? '').trim().toLowerCase());

	const hash = createHash('sha256').update(parts.join('|')).digest('hex').slice(0, 16).toUpperCase();
	return `RAC-${bucket}-${hash}`;
}
