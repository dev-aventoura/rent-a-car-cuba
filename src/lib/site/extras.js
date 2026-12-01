/**
 * @file src/lib/site/extras.js
 * @description Servicios adicionales que el cliente puede solicitar.
 *
 * La API de DigiTour cotiza el coche con sus tarifas y no publica extras con
 * precio, así que aquí no se inventa dinero: se piden como solicitud y viajan
 * en `special_requests` de la reserva y en `site_rental.extras`. El proveedor
 * confirma disponibilidad y precio al entregar el coche.
 */

/**
 * @typedef {{ code: string, icon: string, label: Record<'es'|'en'|'de', string>, hint: Record<'es'|'en'|'de', string> }} SiteExtra
 */

/** @type {SiteExtra[]} */
export const EXTRAS = [
	{
		code: 'additional_driver',
		icon: 'mdi:account-plus',
		label: {
			es: 'Conductor adicional',
			en: 'Additional driver',
			de: 'Zusatzfahrer'
		},
		hint: {
			es: 'Otro conductor autorizado para el mismo coche.',
			en: 'A second authorised driver for the same car.',
			de: 'Ein zweiter berechtigter Fahrer für dasselbe Auto.'
		}
	},
	{
		code: 'child_seat',
		icon: 'mdi:baby-carriage',
		label: { es: 'Silla infantil', en: 'Child seat', de: 'Kindersitz' },
		hint: {
			es: 'Silla homologada; indica la edad del niño en el mensaje.',
			en: 'Approved child seat; tell us the child age in the message.',
			de: 'Geprüfter Kindersitz; bitte Alter des Kindes angeben.'
		}
	},
	{
		code: 'gps',
		icon: 'mdi:map-marker-path',
		label: { es: 'Navegador GPS', en: 'GPS unit', de: 'GPS-Gerät' },
		hint: {
			es: 'Navegador con mapas de Cuba, sujeto a disponibilidad.',
			en: 'GPS with Cuba maps, subject to availability.',
			de: 'GPS mit Kuba-Karten, solange verfügbar.'
		}
	},
	{
		code: 'hotel_delivery',
		icon: 'mdi:office-building-marker',
		label: {
			es: 'Entrega en el hotel',
			en: 'Hotel delivery',
			de: 'Lieferung ins Hotel'
		},
		hint: {
			es: 'Recogida o devolución en la puerta de tu alojamiento.',
			en: 'Pick-up or drop-off at your accommodation.',
			de: 'Abholung oder Rückgabe an Ihrer Unterkunft.'
		}
	}
];

/** @param {string} code */
export function findExtra(code) {
	return EXTRAS.find((extra) => extra.code === code) ?? null;
}

/**
 * Lista legible para el correo y para la fila del admin.
 *
 * @param {string[]} codes
 * @param {string} lang
 */
export function extrasSummary(codes, lang = 'es') {
	return codes
		.map((code) => findExtra(code))
		.filter(Boolean)
		.map((extra) => extra.label[lang] ?? extra.label.es);
}
