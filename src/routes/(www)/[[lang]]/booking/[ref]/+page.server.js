/**
 * @file src/routes/(www)/[[lang]]/booking/[ref]/+page.server.js
 * @description Confirmación de la reserva.
 *
 * Se lee de Supabase y no de la API porque el token del sitio no tiene el
 * scope `bookings:read` (solo crea reservas).
 */

import { error } from '@sveltejs/kit';
import { findBooking } from '$lib/server/bookings.js';
import { serverConfig } from '$lib/server/env.js';

/** @type {import('./$types').PageServerLoad} */
export const load = async ({ params }) => {
	const row = await findBooking(params.ref);

	if (!row) {
		if (serverConfig.dryRun) {
			// En modo de prueba no se ha escrito nada: se pinta la confirmación igual.
			return {
				lang: params.lang ?? 'es',
				reference: params.ref,
				booking: {
					ref: params.ref,
					client: '',
					created_at: new Date().toISOString(),
					start_date: null,
					end_date: null,
					trip_length: null,
					trip_loc_departure: null,
					trip_loc_return: null,
					vendor: '',
					car_type: '',
					currency: 'USD',
					price: null
				},
				dryRun: true
			};
		}
		throw error(404, 'BOOKING_NOT_FOUND');
	}

	return {
		lang: params.lang ?? 'es',
		reference: row.ref,
		dryRun: false,
		booking: row
	};
};
