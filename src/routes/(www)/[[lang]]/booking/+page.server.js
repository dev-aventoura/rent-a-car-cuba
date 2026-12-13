/**
 * @file src/routes/(www)/[[lang]]/booking/+page.server.js
 * @description Formulario de reserva y su acción de servidor.
 *
 * La acción hace las tres cosas que pide el negocio, en este orden:
 *  1. crea la reserva en la API de DigiTour (que vuelve a cotizar el coche);
 *  2. la guarda en Supabase para que el admin la vea en `site_rental` y el
 *     cliente en `site_clients`;
 *  3. envía el correo de confirmación con la plantilla del admin.
 *
 * Si el paso 1 falla, no se guarda ni se envía nada.
 */

import { error, fail, redirect } from '@sveltejs/kit';
import { createBooking, getCar, isNotFound, DigitourError } from '$lib/server/digitour.js';
import { loadLocalities } from '$lib/server/localities.js';
import { saveBooking, findBooking } from '$lib/server/bookings.js';
import { createBookingReference } from '$lib/server/booking-reference.js';
import { sendBookingEmail } from '$lib/server/mailer.js';
import { serverConfig } from '$lib/server/env.js';
import { carPath, localePath } from '$lib/site/paths.js';
import { readSearch as readLocalitySearch, searchIds } from '$lib/site/search.js';
import { findLocality, toBookingLocation, localityName } from '$lib/site/localities.js';
import { rentalDays, normalizeTime } from '$lib/site/format.js';
import { readExtraLines, extrasTotal, extrasSummary, findExtra } from '$lib/site/extras.js';
import { driverAgeRangeOf, isDriverAgeAllowed } from '$lib/site/driver-age.js';
import { bookingLeadDaysOf, earliestPickupDate } from '$lib/site/booking-lead.js';

const PICKUP_HOUR = '10:00';
const DROPOFF_HOUR = '10:00';

/** @type {import('./$types').PageServerLoad} */
export const load = async ({ url, params }) => {
	const lang = params.lang ?? 'es';
	const slug = url.searchParams.get('car');

	if (!slug) {
		throw redirect(303, localePath(lang, '/rental'));
	}

	/** @type {any[]} */
	let localities = [];
	try {
		localities = await loadLocalities();
	} catch (cause) {
		console.error('[booking] localidades no disponibles:', cause?.message ?? cause);
	}

	const resolved = readLocalitySearch(url, localities);
	const search = {
		...searchIds(resolved),
		ptime: resolved.ptime,
		dtime: resolved.dtime
	};

	/** @type {Awaited<ReturnType<typeof getCar>>} */
	let car;
	try {
		car = await getCar(slug, {
			from: search.from,
			to: search.to,
			fromTime: search.ptime,
			toTime: search.dtime
		});
	} catch (cause) {
		if (isNotFound(cause)) throw error(404, 'CAR_NOT_FOUND');
		console.error('[booking] no se pudo cargar el coche:', cause?.message ?? cause);
		throw error(502, 'CATALOG_UNAVAILABLE');
	}

	// Sin cotización para esas fechas no hay nada que reservar: al detalle.
	if (car.quote?.available === false) {
		throw redirect(303, carPath(lang, slug, search));
	}

	return {
		lang,
		slug,
		search,
		pickupName: localityName(resolved.pickup, lang),
		dropoffName: localityName(resolved.dropoff, lang),
		samePlace: (resolved.pickup?.id ?? null) === (resolved.dropoff?.id ?? null),
		days: rentalDays(search.from, search.to, search.ptime, search.dtime),
		product: car.product,
		quote: car.quote,
		driverAge: driverAgeRangeOf(car.product),
		leadDays: bookingLeadDaysOf(car.product),
		rates: car.rates.filter((rate) => rate.covers !== false)
	};
};

/** @param {FormDataEntryValue | null} value */
const text = (value) => String(value ?? '').trim();

/** Correo razonable sin ser exhaustivos: el definitivo lo valida la API. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request, params, url }) => {
		const lang = params.lang ?? 'es';
		const form = await request.formData();

		const values = {
			car: text(form.get('car')),
			from: text(form.get('from')),
			to: text(form.get('to')),
			ptime: normalizeTime(text(form.get('ptime'))) || PICKUP_HOUR,
			dtime: normalizeTime(text(form.get('dtime'))) || DROPOFF_HOUR,
			pickup: text(form.get('pickup')),
			dropoff: text(form.get('dropoff')),
			salutation: text(form.get('salutation')),
			name: text(form.get('name')),
			surname: text(form.get('surname')),
			email: text(form.get('email')).toLowerCase(),
			phone: text(form.get('phone')),
			nationality: text(form.get('nationality')),
			country: text(form.get('country')),
			passport: text(form.get('passport')),
			flight: text(form.get('flight')),
			message: text(form.get('message')),
			driver_age: text(form.get('driver_age')),
			terms: form.get('terms') === 'on'
		};

		const extras = readExtraLines((name) => {
			const value = form.get(name);
			return value === null ? null : text(value);
		});

		/** @type {Record<string, string>} */
		const errors = {};

		if (!values.name) errors.name = 'required';
		if (!values.surname) errors.surname = 'required';
		if (!values.email) errors.email = 'required';
		else if (!EMAIL_RE.test(values.email)) errors.email = 'invalid';
		if (!values.phone) errors.phone = 'required';
		if (!values.passport) errors.passport = 'required';
		if (!values.terms) errors.terms = 'required';
		if (!values.car) errors.car = 'missing';
		if (!values.driver_age) errors.driver_age = 'required';
		else if (!Number.isInteger(Number(values.driver_age))) errors.driver_age = 'age_range';

		if (Object.keys(errors).length > 0) {
			return fail(400, { errors, values, extras, lang });
		}

		const search = {
			from: values.from,
			to: values.to,
			ptime: values.ptime,
			dtime: values.dtime,
			pickup: values.pickup,
			dropoff: values.dropoff
		};
		const days = rentalDays(search.from, search.to, search.ptime, search.dtime);

		// Referencia idempotente: mismo coche, fechas, horas, puntos, correo y
		// extras dentro de la misma hora producen la misma referencia. Un doble
		// envío, un reintento o una recarga no crean una reserva nueva.
		const reference = createBookingReference({
			car: values.car,
			from: search.from,
			to: search.to,
			ptime: search.ptime,
			dtime: search.dtime,
			pickup: search.pickup,
			dropoff: search.dropoff,
			email: values.email,
			extras
		});

		// Modo de prueba: se simula todo el flujo sin crear reservas ni enviar correos.
		if (serverConfig.dryRun) {
			throw redirect(303, localePath(lang, `/booking/${reference}`));
		}

		// Si esta reserva ya se guardó (reintento del mismo formulario), se abre
		// su confirmación sin volver a llamar a la API ni reenviar el correo.
		/** @type {any} */
		let alreadySaved = null;
		try {
			alreadySaved = await findBooking(reference);
		} catch (cause) {
			console.error('[booking] no se pudo comprobar la referencia:', cause?.message ?? cause);
		}
		if (alreadySaved) {
			throw redirect(303, localePath(lang, `/booking/${reference}`));
		}

		/** @type {{ product: any, quote: any, rates: any[] }} */
		let car;
		try {
			car = await getCar(values.car, {
				from: search.from,
				to: search.to,
				fromTime: search.ptime,
				toTime: search.dtime
			});
		} catch (cause) {
			console.error('[booking] catálogo no disponible al reservar:', cause?.message ?? cause);
			return fail(502, { errors: { form: 'generic' }, values, extras, lang });
		}

		const driverAge = Number(values.driver_age);
		const driverAgeRange = driverAgeRangeOf(car.product);
		if (!isDriverAgeAllowed(driverAge, driverAgeRange)) {
			return fail(400, {
				errors: { driver_age: 'age_range' },
				values,
				extras,
				lang,
				driverAge: driverAgeRange
			});
		}

		const leadDays = bookingLeadDaysOf(car.product);
		const earliestPickup = earliestPickupDate(leadDays);
		if (search.from < earliestPickup) {
			return fail(400, {
				errors: { form: 'lead_time' },
				values,
				extras,
				lang,
				leadDays
			});
		}

		const personal = {
			salutation: values.salutation,
			name: values.name,
			surname: values.surname,
			full_name: [values.salutation, values.name, values.surname].filter(Boolean).join(' '),
			email: values.email,
			phone: values.phone,
			nationality: values.nationality,
			country: values.country,
			passport: values.passport,
			flight: values.flight,
			message: values.message,
			address: '',
			zipcode: '',
			city: '',
			birthdate: '',
			age: driverAge,
			pickup_time: values.ptime,
			dropoff_time: values.dtime,
			language: lang,
			currency: car.quote?.currency ?? 'USD'
		};

		/** @type {any[]} */
		let localities = [];
		try {
			localities = await loadLocalities();
		} catch (cause) {
			console.error('[booking] localidades no disponibles al reservar:', cause?.message ?? cause);
			return fail(502, { errors: { form: 'generic' }, values, extras, lang });
		}

		const departureLocality = findLocality(localities, values.pickup);
		const dropoffLocality = findLocality(localities, values.dropoff) ?? departureLocality;
		const departure = toBookingLocation(departureLocality, lang);
		const dropoff = toBookingLocation(dropoffLocality, lang);

		const extraNames = extrasSummary(extras, lang);

		const specialRequests = [
			values.message,
			extraNames.length ? `Extras solicitados: ${extraNames.join(', ')}` : '',
			`Edad del conductor: ${driverAge} años`,
			`Recogida: ${departure?.Name ?? values.pickup}`,
			`Devolución: ${dropoff?.Name ?? values.dropoff}`
		]
			.filter(Boolean)
			.join(' | ');

		/** @type {any} */
		let apiBooking;
		try {
			apiBooking = await createBooking({
				product: values.car,
				from: search.from,
				to: search.to,
				pickup_time: search.ptime,
				dropoff_time: search.dtime,
				guests: { adults: 1, children: 0 },
				customer: {
					email: values.email,
					first_name: values.name,
					last_name: values.surname,
					phone: values.phone || undefined,
					nationality: values.nationality || undefined,
					passport: values.passport || undefined
				},
				special_requests: specialRequests,
				flight: values.flight || undefined,
				reference,
				pickup_location: departure?.Name ?? values.pickup,
				dropoff_location: dropoff?.Name ?? values.dropoff
			});
		} catch (cause) {
			if (cause instanceof DigitourError) {
				console.error('[booking] la API rechazó la reserva:', cause.code, cause.message);
				if (['not_available', 'unavailable', 'invalid_rooms', 'capacity_exceeded'].includes(cause.code)) {
					return fail(409, { errors: { form: 'unavailable' }, values, extras, lang });
				}
				if (cause.status === 400) {
					return fail(400, { errors: { form: 'generic' }, values, extras, lang });
				}
			} else {
				console.error('[booking] error inesperado en la API:', cause);
			}
			return fail(502, { errors: { form: 'generic' }, values, extras, lang });
		}

		// La API devuelve la reserva que ya existe cuando la referencia se repite o
		// cuando detecta un duplicado reciente. En ese caso no se guarda otra fila
		// ni se reenvía el correo: se abre la confirmación que ya existe.
		const duplicated = apiBooking?.created === false || apiBooking?.idempotent === true;
		if (duplicated) {
			const storedReference = String(apiBooking?.booking?.reference ?? '').trim();
			const target = storedReference || reference;
			console.info('[booking] envío duplicado, se reutiliza la reserva', target);
			// Margen para que la petición que ganó la carrera guarde su fila en
			// Supabase antes de abrir la confirmación.
			await new Promise((resolve) => setTimeout(resolve, 250));
			throw redirect(303, localePath(lang, `/booking/${target}`));
		}

		const quote = apiBooking?.booking?.price
			? {
					total: apiBooking.booking.price.total,
					currency: apiBooking.booking.price.currency,
					perUnitMin: car.quote?.perUnitMin
				}
			: car.quote;

		const rate = car.rates.find((item) => item.covers !== false) ?? null;
		const currency = quote?.currency ?? 'USD';
		const extrasAmount = extrasTotal(extras, days);
		const grandTotal = Number(quote?.total ?? 0) + extrasAmount;

		const bookingForEmail = {
			ref: reference,
			code: values.car,
			image: car.product.image ?? '',
			price: quote?.total ?? '',
			currency,
			vendor: car.product.subtitle ?? '',
			car_type: car.product.title ?? '',
			trip_length: days,
			start_date: search.from,
			start_hour: values.ptime,
			end_date: search.to,
			end_hour: values.dtime,
			trip_loc_departure: departure,
			trip_loc_return: dropoff,
			extras: extras
				.map(({ code, quantity }) => {
					const extra = findExtra(code);
					if (!extra) return null;
					const units = extra.unit === 'day' ? days : 1;
					return {
						name: extra.label[lang] ?? extra.label.es,
						quantity,
						total: extra.price * quantity * units
					};
				})
				.filter(Boolean),
			extras_total: extrasAmount,
			grand_total: grandTotal
		};

		// La reserva ya existe en DigiTour: los fallos de aquí en adelante no
		// deben impedir que el cliente vea su confirmación.
		try {
			await saveBooking({
				reference,
				search,
				days,
				product: car.product,
				quote,
				rate,
				personal,
				extras,
				apiBooking,
				departure,
				dropoff
			});
		} catch (cause) {
			console.error('[booking] no se pudo guardar en Supabase:', cause?.message ?? cause);
		}

		const mail = await sendBookingEmail({
			to: values.email,
			lang,
			booking: bookingForEmail,
			personal
		});

		if (!mail.sent) {
			console.error('[booking] reserva', reference, 'creada sin correo de confirmación');
		}

		throw redirect(303, localePath(lang, `/booking/${reference}`));
	}
};
