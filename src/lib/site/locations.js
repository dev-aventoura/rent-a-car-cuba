/**
 * @file src/lib/site/locations.js
 * @description Puntos de recogida y devolución que ofrece el sitio.
 *
 * La API pública de DigiTour v1 no expone el catálogo de oficinas (no hay
 * endpoint de localidades): la reserva de coche acepta `pickup_location` y
 * `dropoff_location` como texto libre. Esta lista reproduce la información que
 * el negocio usa en su propio catálogo —código, ciudad, tipo (A aeropuerto /
 * L oficina), dirección y si abre 24 h— y se envía tal cual a la API, guardando
 * además la forma `{ Code, Name, Loc, Desc, type, airport }` que el admin pinta
 * en `site_rental.trip_loc_departure` / `trip_loc_return`.
 */

/**
 * @typedef {{
 *   code: string,
 *   name: string,
 *   loc: string,
 *   desc: string,
 *   type: 'A' | 'L',
 *   airport: boolean,
 *   hours: boolean
 * }} SiteLocation
 */

/** @type {SiteLocation[]} */
export const LOCATIONS = [
	{
		code: 'HAV-T3',
		name: 'La Habana — Aeropuerto José Martí, Terminal 3',
		loc: 'La Habana',
		desc: 'Terminal 3, Ave. Van Troy e/ Final y Carretera Aeropuerto, Boyeros',
		type: 'A',
		airport: true,
		hours: true
	},
	{
		code: 'HAV-T2',
		name: 'La Habana — Aeropuerto José Martí, Terminal 2',
		loc: 'La Habana',
		desc: 'Terminal 2, Ave. Van Troy e/ Final y Carretera Aeropuerto, Boyeros',
		type: 'A',
		airport: true,
		hours: true
	},
	{
		code: 'HAV-KOH',
		name: 'La Habana — Oficina Kohly',
		loc: 'La Habana',
		desc: 'Calle 47 e/ 36 y 41, Rpto. Kohly, Playa',
		type: 'L',
		airport: false,
		hours: false
	},
	{
		code: 'HAV-VED',
		name: 'La Habana — Oficina Vedado',
		loc: 'La Habana',
		desc: 'Calle L e/ 17 y 19, Vedado, Plaza de la Revolución',
		type: 'L',
		airport: false,
		hours: false
	},
	{
		code: 'VRA',
		name: 'Varadero — Aeropuerto Juan Gualberto Gómez',
		loc: 'Varadero',
		desc: 'Ave. Mártires de Barbados km 5-6, Carbonera, Matanzas',
		type: 'A',
		airport: true,
		hours: true
	},
	{
		code: 'VRA-OFF',
		name: 'Varadero — Oficina 1ra Avenida',
		loc: 'Varadero',
		desc: 'Ave. 1ra y Calle 8, Varadero, Matanzas',
		type: 'L',
		airport: false,
		hours: false
	},
	{
		code: 'SCU',
		name: 'Santiago de Cuba — Aeropuerto Antonio Maceo',
		loc: 'Santiago de Cuba',
		desc: 'Carretera Ave. Eduardo Chivas km 2½, Santiago de Cuba',
		type: 'A',
		airport: true,
		hours: true
	},
	{
		code: 'SNU',
		name: 'Santa Clara — Aeropuerto Abel Santamaría',
		loc: 'Santa Clara',
		desc: 'Carretera a Malezas km 11, Santa Clara, Villa Clara',
		type: 'A',
		airport: true,
		hours: true
	},
	{
		code: 'CCC',
		name: 'Cayo Coco — Aeropuerto Jardines del Rey',
		loc: 'Cayo Coco',
		desc: 'Casasa, Cayo Coco, Ciego de Ávila',
		type: 'A',
		airport: true,
		hours: false
	},
	{
		code: 'CYO',
		name: 'Cayo Largo — Aeropuerto Vilo Acuña',
		loc: 'Cayo Largo del Sur',
		desc: 'Aeropuerto Internacional Vilo Acuña, Isla de la Juventud',
		type: 'A',
		airport: true,
		hours: true
	},
	{
		code: 'HOG',
		name: 'Holguín — Aeropuerto Frank País',
		loc: 'Holguín',
		desc: 'Autopista Nacional y Carretera Central, Holguín',
		type: 'A',
		airport: true,
		hours: true
	},
	{
		code: 'TRD',
		name: 'Trinidad — Oficina centro histórico',
		loc: 'Trinidad',
		desc: 'Calle Frank País e/ Fidel Claro y Simón Bolívar, Trinidad',
		type: 'L',
		airport: false,
		hours: false
	}
];

/** @param {string | null | undefined} code */
export function findLocation(code) {
	return LOCATIONS.find((location) => location.code === code) ?? null;
}

/** Etiqueta corta para tarjetas y resúmenes. */
export function locationLabel(code) {
	return findLocation(code)?.name ?? '';
}

const TYPE_LABEL = {
	es: { A: 'Aeropuerto', L: 'Oficina' },
	en: { A: 'Airport', L: 'Office' },
	de: { A: 'Flughafen', L: 'Büro' }
};

const HOURS_LABEL = { es: '24 h', en: '24 h', de: '24 Std.' };

/**
 * Opciones listas para el combobox: nombre, ciudad, tipo y horario como meta,
 * y la dirección como descripción secundaria.
 *
 * @param {string} [lang]
 */
export function locationOptions(lang = 'es') {
	const labels = TYPE_LABEL[lang] ?? TYPE_LABEL.es;
	const hours = HOURS_LABEL[lang] ?? HOURS_LABEL.es;

	return LOCATIONS.map((location) => ({
		value: location.code,
		label: location.name,
		meta: `${location.loc} · ${labels[location.type]}${location.hours ? ` · ${hours}` : ''}`,
		desc: location.desc,
		type: location.type
	}));
}

/**
 * Forma que consume el admin (`trip_loc_departure` / `trip_loc_return`).
 *
 * @param {SiteLocation | null} location
 */
export function toBookingLocation(location) {
	if (!location) return null;
	return {
		value: LOCATIONS.indexOf(location) + 1,
		Code: location.code,
		Name: location.name,
		Desc: location.desc,
		Loc: location.loc,
		hours: location.hours,
		airport: location.airport,
		type: location.type
	};
}
