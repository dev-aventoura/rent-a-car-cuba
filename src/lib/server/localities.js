/**
 * @file src/lib/server/localities.js
 * @description Carga de los puntos de recogida con respaldo local.
 *
 * La fuente es la API de DigiTour (`/localities`). Si la API no responde, se
 * devuelve la lista curada de `$lib/site/locations.js` con la misma forma, para
 * que el buscador y el formulario de reserva sigan siendo utilizables aunque el
 * catálogo esté de baja.
 */

import { listLocalities, listDestinations } from './digitour.js';
import { LOCATIONS } from '$lib/site/locations.js';

/**
 * Convierte la lista curada al formato de la API.
 *
 * @returns {any[]}
 */
function fallbackLocalities() {
	return LOCATIONS.map((location, index) => ({
		id: `local-${index + 1}`,
		name: location.name,
		alt_name: { es: location.name, de: location.name },
		destination: { code: location.loc.slice(0, 3).toUpperCase(), name: location.loc },
		type: location.type,
		type_label: location.type === 'A' ? 'airport' : 'locality',
		address: location.desc,
		supplier: { id: null, code: '', name: '' },
		pickup: { allowed: true, time: null },
		dropoff: { allowed: true, time: null },
		full_hours: location.hours,
		featured: false,
		active: true
	}));
}

/** @returns {Promise<any[]>} */
export async function loadLocalities() {
	try {
		const [rows, destinations] = await Promise.all([
			listLocalities(),
			// El catálogo de destinos traduce códigos a nombres; algunas localidades
			// llegan con `destination.name` vacío.
			listDestinations().catch((error) => {
				console.error('[localities] sin catálogo de destinos:', error?.message ?? error);
				return [];
			})
		]);

		if (rows.length > 0) {
			const names = new Map(destinations.map((item) => [item.code, item.name]));
			return rows.map((row) => {
				const code = row?.destination?.code;
				if (!code || row.destination.name) return row;
				const name = names.get(code);
				return name ? { ...row, destination: { ...row.destination, name } } : row;
			});
		}

		console.warn('[localities] la API devolvió una lista vacía; se usa la lista local');
	} catch (error) {
		console.error('[localities] no se pudo cargar el catálogo:', error?.message ?? error);
	}

	return fallbackLocalities();
}
