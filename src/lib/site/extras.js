/**
 * @file src/lib/site/extras.js
 * @description Servicios adicionales del alquiler.
 *
 * La API de DigiTour cotiza el coche y sus tarifas, pero no publica extras: sus
 * precios los fija el negocio y son los mismos que el proveedor cobra en el
 * mostrador. Aquí viven el precio, la unidad (por reserva o por día) y el
 * máximo de unidades; el importe se suma al total que ve el cliente, se guarda
 * en `site_rental.extras` y viaja en el correo de confirmación.
 */

/**
 * @typedef {{
 *   code: string,
 *   icon: string,
 *   price: number,
 *   unit: 'booking' | 'day',
 *   max: number,
 *   label: Record<'es'|'en'|'de', string>,
 *   hint: Record<'es'|'en'|'de', string>
 * }} SiteExtra
 */

/** @type {SiteExtra[]} */
export const EXTRAS = [
	{
		code: 'road_map',
		icon: 'mdi:map-outline',
		price: 0,
		unit: 'booking',
		max: 1,
		label: {
			es: 'Mapa de carreteras de Cuba',
			en: 'Road map of Cuba',
			de: 'Straßenkarte von Kuba'
		},
		hint: {
			es: 'Recomendado además de una aplicación de ruta: solo el mapa en papel muestra el estado de las carreteras por colores, con gasolineras e información práctica.',
			en: 'Recommended in addition to a route app: only the paper map shows road conditions in colour, with petrol stations and practical information.',
			de: 'Empfohlen zusätzlich zur Routen-App: Nur die Papierkarte zeigt den Straßenzustand farbig, mit Tankstellen und praktischen Hinweisen.'
		}
	},
	{
		code: 'evisa',
		icon: 'mdi:passport',
		price: 35,
		unit: 'booking',
		max: 1,
		label: {
			es: 'E-Visado para Cuba (reemplaza la tarjeta de entrada)',
			en: 'E-visa for Cuba (replaces the entry card)',
			de: 'E-Visum für Kuba (ersetzt die Einreisekarte)'
		},
		hint: {
			es: 'Recibirás un número de visado electrónico que se introduce en el formulario digital D’Viajeros. Los cubanos no necesitan e-visado.',
			en: 'You will receive an e-visa number to enter in the digital D’Viajeros form. Cuban citizens do not need an e-visa.',
			de: 'Sie erhalten eine E-Visum-Nummer für das digitale D’Viajeros-Formular. Kubaner benötigen kein E-Visum.'
		}
	},
	{
		code: 'additional_driver',
		icon: 'mdi:account-plus',
		price: 3,
		unit: 'day',
		max: 2,
		label: {
			es: 'Conductor adicional',
			en: 'Additional driver',
			de: 'Zusatzfahrer'
		},
		hint: {
			es: 'Hasta dos conductores adicionales. El conductor principal debe recoger y devolver el coche; se abona en el mostrador.',
			en: 'Up to two additional drivers. The main driver must pick up and return the car; paid at the desk.',
			de: 'Bis zu zwei Zusatzfahrer. Der Hauptfahrer muss das Auto abholen und zurückgeben; Zahlung am Schalter.'
		}
	},
	{
		code: 'full_fuel',
		icon: 'mdi:gas-station',
		price: 5,
		unit: 'booking',
		max: 1,
		label: {
			es: 'Depósito lleno',
			en: 'Full fuel',
			de: 'Voller Tank'
		},
		hint: {
			es: 'El coche se entrega con el depósito lleno; si no se devuelve lleno, el combustible que falte se cobra al precio local más una comisión de repostaje.',
			en: 'The car is handed over with a full tank; if returned empty the missing fuel is charged at the local rate plus a refuelling fee.',
			de: 'Das Auto wird mit vollem Tank übergeben; fehlender Kraftstoff wird zum lokalen Preis plus Servicegebühr berechnet.'
		}
	}
];

/** @param {string} code */
export function findExtra(code) {
	return EXTRAS.find((extra) => extra.code === code) ?? null;
}

/**
 * Importe de una línea de extras.
 *
 * @param {{ code: string, quantity?: number }} line
 * @param {number} days
 * @param {string} [currency]
 */
export function extraAmount(line, days = 1, currency = 'USD') {
	const extra = findExtra(line.code);
	if (!extra) return 0;
	const quantity = Math.max(0, Math.min(Number(line.quantity ?? 0), extra.max));
	const units = extra.unit === 'day' ? Math.max(1, days) : 1;
	return extra.price * quantity * units;
}

/**
 * Total de los extras seleccionados.
 *
 * @param {{ code: string, quantity?: number }[]} lines
 * @param {number} days
 */
export function extrasTotal(lines, days = 1) {
	return (lines ?? []).reduce((sum, line) => sum + extraAmount(line, days), 0);
}

/**
 * Normaliza lo que llega del formulario (`extra_<code>` = cantidad).
 *
 * @param {(name: string) => string | null} get
 */
export function readExtraLines(get) {
	return EXTRAS.map((extra) => {
		const raw = Number(get(`extra_${extra.code}`) ?? 0);
		const quantity = Number.isFinite(raw) ? Math.max(0, Math.min(Math.trunc(raw), extra.max)) : 0;
		return { code: extra.code, quantity };
	}).filter((line) => line.quantity > 0);
}

/**
 * Lista legible para correos, admin y resúmenes.
 *
 * @param {{ code: string, quantity?: number }[]} lines
 * @param {string} [lang]
 */
export function extrasSummary(lines, lang = 'es') {
	return (lines ?? [])
		.map((line) => {
			const extra = findExtra(line.code);
			if (!extra) return null;
			const quantity = Math.max(1, Number(line.quantity ?? 1));
			const label = extra.label[lang] ?? extra.label.es;
			return quantity > 1 ? `${quantity} × ${label}` : label;
		})
		.filter(Boolean);
}
