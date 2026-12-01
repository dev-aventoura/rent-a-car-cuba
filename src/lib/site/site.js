/**
 * @file src/lib/site/site.js
 * @description Constantes de marca y contacto del sitio público.
 *
 * Los datos de contacto son los que ya publicaba el sitio anterior; están aquí
 * para que el rediseño no dependa de la tabla de traducciones.
 */

export const BRAND = {
	name: 'Rent a Car Cuba',
	parent: 'avenTOURa',
	legal: 'avenTOURa GmbH',
	/** Teléfono de la central (Freiburg). */
	phone: '+49 761-211699-0',
	phoneHref: 'tel:+497612116990',
	/** Oficinas que se muestran en el pie. */
	offices: [
		{
			city: 'Freiburg',
			lines: ['avenTOURa GmbH', 'Rehlingstraße 17', '79100 Freiburg, Alemania']
		},
		{
			city: 'La Habana',
			lines: [
				'Lonja del Comercio de la Habana',
				'Calle Lamparilla 2, oficina J, 2º piso',
				'Habana Vieja, Cuba'
			]
		}
	],
	social: [
		{ network: 'facebook', href: 'https://www.facebook.com/aventoura/', icon: 'mdi:facebook' },
		{
			network: 'instagram',
			href: 'https://www.instagram.com/aventoura_reisen/',
			icon: 'fa6-brands:instagram'
		},
		{ network: 'youtube', href: 'https://www.youtube.com/@aventoura3034', icon: 'fa6-brands:youtube' }
	]
};

/**
 * Valores por defecto de la búsqueda: recogida dentro de una semana y siete
 * días de alquiler, que es la duración más habitual.
 */
export function defaultSearch() {
	const start = new Date();
	start.setDate(start.getDate() + 7);
	const end = new Date(start);
	end.setDate(end.getDate() + 7);

	return {
		from: start.toISOString().slice(0, 10),
		to: end.toISOString().slice(0, 10),
		pickup: 'HAV-T3',
		dropoff: 'HAV-T3'
	};
}
