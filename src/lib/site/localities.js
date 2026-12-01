/**
 * @file src/lib/site/localities.js
 * @description Puntos de recogida y devolución, tal y como los publica la API
 * de DigiTour (`GET /localities`).
 *
 * El catálogo trae la misma oficina repetida, una fila por proveedor, y códigos
 * de destino que a veces no existen en `/destinations`. Aquí se deduplica, se
 * traduce el nombre al idioma del sitio y se ordena por destino y tipo, que es
 * lo que consume el selector.
 *
 * Sin dependencias de servidor: lo usan tanto las cargas como los componentes.
 */

const TYPE_ORDER = { A: 0, L: 1, H: 2 };

const TYPE_LABEL = {
	es: { A: 'Aeropuerto', H: 'Hotel', L: 'Oficina' },
	en: { A: 'Airport', H: 'Hotel', L: 'Office' },
	de: { A: 'Flughafen', H: 'Hotel', L: 'Büro' }
};

const HOURS_LABEL = { es: '24 h', en: '24 h', de: '24 Std.' };
/** Grupos para los puntos cuyo código de destino no está en el catálogo. */
const TYPE_GROUP = {
	es: { A: 'Aeropuertos', L: 'Oficinas', H: 'Hoteles' },
	en: { A: 'Airports', L: 'Offices', H: 'Hotels' },
	de: { A: 'Flughäfen', L: 'Büros', H: 'Hotels' }
};

/** Texto normalizado para comparar nombres. */
function key(value) {
	return String(value ?? '')
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();
}

/**
 * Nombre del punto en el idioma pedido (la API solo traduce a es/de).
 *
 * @param {any} locality
 * @param {string} [lang]
 */
export function localityName(locality, lang = 'es') {
	return locality?.alt_name?.[lang] || locality?.name || '';
}

/** @param {string} type */
export function localityTypeLabel(type, lang = 'es') {
	return (TYPE_LABEL[lang] ?? TYPE_LABEL.es)[type] ?? '';
}

/**
 * Deduplica por nombre + destino quedándose con la primera fila publicada.
 *
 * @param {any[]} rows
 */
function dedupe(rows) {
	const seen = new Set();
	return rows.filter((row) => {
		if (!row || row.active === false) return false;
		const id = `${key(row.name)}|${row.destination?.code ?? row.destination?.name ?? ''}`;
		if (seen.has(id)) return false;
		seen.add(id);
		return true;
	});
}

/**
 * Opciones para el combobox, agrupadas por destino.
 *
 * @param {any[]} rows
 * @param {string} [lang]
 * @param {'pickup'|'dropoff'} [mode]
 */
export function localityOptions(rows, lang = 'es', mode = 'pickup') {
	const labels = TYPE_LABEL[lang] ?? TYPE_LABEL.es;
	const hours = HOURS_LABEL[lang] ?? HOURS_LABEL.es;
	const groups = TYPE_GROUP[lang] ?? TYPE_GROUP.es;
	const groupOf = (row) =>
		row.destination?.name || groups[row.type] || groups.L;

	return dedupe(rows)
		.filter((row) => row?.[mode]?.allowed !== false)
		.sort((a, b) => {
			const groupA = groupOf(a);
			const groupB = groupOf(b);
			if (groupA !== groupB) return groupA.localeCompare(groupB, 'es');
			const typeA = TYPE_ORDER[a.type] ?? 9;
			const typeB = TYPE_ORDER[b.type] ?? 9;
			if (typeA !== typeB) return typeA - typeB;
			return localityName(a, lang).localeCompare(localityName(b, lang), 'es');
		})
		.map((row) => ({
			value: String(row.id),
			label: localityName(row, lang),
			group: groupOf(row),
			meta: [
				row.destination?.name || null,
				labels[row.type] ?? null,
				row.full_hours ? hours : null
			]
				.filter(Boolean)
				.join(' · '),
			desc: [row.address, row.supplier?.name].filter(Boolean).join(' · '),
			type: row.type
		}));
}

/**
 * Busca un punto por id (o, por compatibilidad con enlaces antiguos, por nombre).
 *
 * @param {any[]} rows
 * @param {string | number | null | undefined} value
 */
export function findLocality(rows, value) {
	const wanted = String(value ?? '').trim();
	if (!wanted) return null;

	return (
		rows.find((row) => String(row.id) === wanted) ??
		rows.find((row) => key(row.name) === key(wanted)) ??
		rows.find((row) => key(localityName(row, 'es')) === key(wanted)) ??
		null
	);
}

/**
 * Punto por defecto: el aeropuerto de La Habana si existe, si no el primer
 * aeropuerto y, en último caso, el primero de la lista.
 *
 * @param {any[]} rows
 */
export function defaultLocality(rows) {
	const list = dedupe(rows);
	const havana = list.find(
		(row) => row.type === 'A' && key(row.destination?.name ?? '').includes('habana')
	);
	return havana ?? list.find((row) => row.type === 'A') ?? list[0] ?? null;
}

/**
 * Forma que consume el admin (`site_rental.trip_loc_departure` / `_return`).
 *
 * @param {any} locality
 * @param {string} [lang]
 */
export function toBookingLocation(locality, lang = 'es') {
	if (!locality) return null;

	return {
		value: locality.id,
		Code: locality.destination?.code ?? '',
		Name: localityName(locality, lang),
		Desc: locality.address ?? '',
		Loc: locality.destination?.name ?? '',
		hours: Boolean(locality.full_hours),
		airport: locality.type === 'A',
		type: locality.type ?? 'L',
		supplier: locality.supplier?.name ?? ''
	};
}
