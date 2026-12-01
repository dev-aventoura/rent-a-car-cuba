/**
 * @file src/lib/server/bookings.js
 * @description Escritura de la reserva en Supabase.
 *
 * El admin (`/admin/database/rentals` y `/admin/database/clients`) lee las
 * tablas `site_rental` y `site_clients`. Aquí se guardan con la misma forma que
 * usaba el sitio anterior para que las reservas aparezcan sin tocar el panel:
 *
 * - `site_clients`: una fila por correo (índice único `email`), actualizada si
 *   el cliente ya existía.
 * - `site_rental`: una fila por reserva, con `trip_loc_departure` /
 *   `trip_loc_return` en el formato `{ Code, Name, Loc, Desc, … }` que pinta el
 *   admin y un `data` con la instantánea de la cotización de DigiTour.
 */

import { query, queryOne } from './db.js';
import { EXTRAS, findExtra } from '$lib/site/extras.js';

/**
 * Referencia legible y única: `RAC-20261130-4F7K2Q`.
 *
 * @returns {string}
 */
export function createReference() {
	const now = new Date();
	const stamp = now.toISOString().slice(0, 10).replaceAll('-', '');
	const random = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, 'X');
	return `RAC-${stamp}-${random}`;
}

/**
 * Normaliza el correo: es la clave del cliente en el directorio.
 *
 * @param {string} email
 */
export function normalizeEmail(email) {
	return String(email ?? '').trim().toLowerCase();
}

/**
 * Guarda (o actualiza) el cliente del directorio.
 *
 * @param {Record<string, any>} personal
 * @returns {Promise<number | null>} id del cliente
 */
async function upsertClient(personal) {
	const email = normalizeEmail(personal.email);
	if (!email) return null;

	const fullName = [personal.salutation, personal.name, personal.surname]
		.filter(Boolean)
		.join(' ')
		.trim();

	const rows = await query(
		`insert into site_clients
			(email, name, surname, full_name, title, salutation, country, nationality, age, birthdate,
			 phone, address, zipcode, city, flight, message, currency, language, passport)
		 values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
		 on conflict (email) do update set
			name = coalesce(excluded.name, site_clients.name),
			surname = coalesce(excluded.surname, site_clients.surname),
			full_name = coalesce(excluded.full_name, site_clients.full_name),
			title = coalesce(excluded.title, site_clients.title),
			salutation = coalesce(excluded.salutation, site_clients.salutation),
			country = coalesce(excluded.country, site_clients.country),
			nationality = coalesce(excluded.nationality, site_clients.nationality),
			age = coalesce(excluded.age, site_clients.age),
			birthdate = coalesce(excluded.birthdate, site_clients.birthdate),
			phone = coalesce(excluded.phone, site_clients.phone),
			address = coalesce(excluded.address, site_clients.address),
			zipcode = coalesce(excluded.zipcode, site_clients.zipcode),
			city = coalesce(excluded.city, site_clients.city),
			flight = coalesce(excluded.flight, site_clients.flight),
			passport = coalesce(excluded.passport, site_clients.passport),
			language = coalesce(excluded.language, site_clients.language)
		 returning id`,
		[
			email,
			personal.name || null,
			personal.surname || null,
			fullName || null,
			personal.title || null,
			personal.salutation || null,
			personal.country || null,
			personal.nationality || null,
			personal.age ?? null,
			personal.birthdate || null,
			personal.phone || null,
			personal.address || null,
			personal.zipcode || null,
			personal.city || null,
			personal.flight || null,
			personal.message || null,
			personal.currency || null,
			personal.language || null,
			personal.passport || null
		]
	);

	return rows[0]?.id ?? null;
}

/**
 * Inserta la reserva en `site_rental`.
 *
 * @param {{
 *   reference: string,
 *   search: { from: string, to: string, pickup: string, dropoff: string },
 *   days: number,
 *   product: { slug: string, title: string, subtitle?: string, image?: string },
 *   quote: { total?: number, currency?: string, perUnitMin?: number },
 *   rate: { code?: string, perDay?: number } | null,
 *   personal: Record<string, any>,
 *   extras: { code: string, quantity?: number }[],
 *   apiBooking: any,
 *   departure: Record<string, any> | null,
 *   dropoff: Record<string, any> | null
 * }} input
 */
async function insertRental({
	reference,
	search,
	days,
	product,
	quote,
	rate,
	personal,
	extras,
	apiBooking,
	departure,
	dropoff
}) {
	const currency = quote?.currency ?? 'USD';
	const price = quote?.total ?? null;

	const data = {
		source: 'digitour',
		booking_id: apiBooking?.booking?.id ?? null,
		identifier: apiBooking?.booking?.identifier ?? null,
		status: apiBooking?.booking?.status ?? 'pending',
		product: {
			slug: product.slug,
			title: product.title,
			subtitle: product.subtitle ?? null,
			image: product.image ?? null
		},
		quote,
		rate: rate ?? null,
		rates: {
			currency,
			value: rate?.perDay ?? quote?.perUnitMin ?? null,
			total: price
		},
		amenities: {},
		notes: {},
		extras: extras
			.map(({ code, quantity }) => {
				const extra = findExtra(code);
				if (!extra) return null;
				const qty = Math.max(1, Math.min(Number(quantity ?? 1), extra.max));
				const units = extra.unit === 'day' ? Math.max(1, days) : 1;
				return {
					code,
					name: extra.label?.[personal.language] ?? extra.label?.es ?? code,
					quantity: qty,
					unit: extra.unit,
					price: extra.price,
					value: extra.price * qty * units,
					total: extra.price * qty * units
				};
			})
			.filter(Boolean)
	};

	const rows = await query(
		`insert into site_rental
			(client, start_date, start_hour, end_date, end_hour, trip_length,
			 trip_loc_departure, trip_loc_return, data, extras, vendor, car_type, code, ref,
			 currency, category, price, discount)
		 values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
		 on conflict do nothing
		 returning id`,
		[
			normalizeEmail(personal.email),
			search.from,
			personal.pickup_time || '10:00',
			search.to,
			personal.dropoff_time || '10:00',
			days,
			JSON.stringify(departure),
			JSON.stringify(dropoff),
			JSON.stringify(data),
			JSON.stringify(data.extras),
			product.subtitle ?? '',
			product.title ?? '',
			product.slug ?? '',
			reference,
			currency,
			rate?.code ?? '',
			price === null ? '' : String(price),
			'0'
		]
	);

	return rows[0]?.id ?? null;
}

/**
 * Persiste la reserva completa (cliente + reserva) y devuelve su referencia.
 *
 * @param {Parameters<typeof insertRental>[0]}
 */
export async function saveBooking(input) {
	const clientId = await upsertClient(input.personal);
	const rentalId = await insertRental(input);

	return { reference: input.reference, clientId, rentalId };
}

/**
 * Recupera una reserva por su referencia (la página de confirmación no puede
 * leer de la API: el token no tiene `bookings:read`).
 *
 * @param {string} reference
 */
export async function findBooking(reference) {
	return queryOne(
		`select id, ref, client, created_at, start_date, start_hour, end_date, end_hour,
		        trip_length, trip_loc_departure, trip_loc_return, vendor, car_type, code,
		        currency, price, data
		 from site_rental where ref = $1 limit 1`,
		[reference]
	);
}

/** Códigos de extras válidos, para validar el formulario. */
export const EXTRA_CODES = EXTRAS.map((extra) => extra.code);

/** Importe como número, venga de la API o de la fila guardada. */
export function bookingAmount(row) {
	const value = Number(String(row?.price ?? '').replace(/[^0-9.,-]/g, '').replace(',', '.'));
	return Number.isFinite(value) ? value : null;
}
