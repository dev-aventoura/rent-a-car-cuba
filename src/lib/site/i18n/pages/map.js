/**
 * @file src/lib/site/i18n/pages/map.js
 * @description Textos del mapa de puntos de interés (es/en/de).
 *
 * Diccionario local de la página: se importa solo desde
 * `src/routes/(www)/[[lang]]/map/`.
 */

export default {
	es: {
		'seo.title': 'Mapa de puntos de interés — Rent a Car Cuba',
		'seo.description':
			'Encuentra en el mapa las gasolineras y puntos de interés de Cuba que usamos en nuestras rutas. Busca por nombre y consulta las direcciones.',

		'hero.eyebrow': 'Explora la isla',
		'hero.title': 'Mapa de puntos de interés',
		'hero.subtitle':
			'Gasolineras, oficinas y puntos útiles para tu ruta por Cuba. Busca por nombre y haz clic en un punto para ver su dirección.',

		'search': 'Buscar',
		'search_placeholder': 'Busca por nombre o dirección…',
		'count': '{n} puntos de interés',
		'count_one': '1 punto de interés',
		'missing': 'No mostramos {n} puntos sin coordenadas.',

		'list_title': 'Puntos de interés',
		'loading': 'Cargando el mapa…',
		'empty.title': 'Sin resultados',
		'empty.text': 'No hay puntos que coincidan con tu búsqueda. Prueba con otro nombre.',
		'error': 'No pudimos cargar los puntos desde la base de datos; mostramos una lista de respaldo.',
		'map_hint': 'Haz clic en un marcador para ver el nombre y la dirección.',
		'map_open': 'Ver en el mapa'
	},

	en: {
		'seo.title': 'Map of places of interest — Rent a Car Cuba',
		'seo.description':
			'Find the petrol stations and places of interest in Cuba that we use on our routes. Search by name and check the addresses.',

		'hero.eyebrow': 'Explore the island',
		'hero.title': 'Map of places of interest',
		'hero.subtitle':
			'Petrol stations, offices and handy stops for your road trip around Cuba. Search by name and click a point to see its address.',

		'search': 'Search',
		'search_placeholder': 'Search by name or address…',
		'count': '{n} places of interest',
		'count_one': '1 place of interest',
		'missing': 'Not showing {n} points without coordinates.',

		'list_title': 'Places of interest',
		'loading': 'Loading the map…',
		'empty.title': 'No results',
		'empty.text': 'No places match your search. Try another name.',
		'error': "We couldn't load the places from the database; showing a backup list.",
		'map_hint': 'Click a marker to see its name and address.',
		'map_open': 'Show on the map'
	},

	de: {
		'seo.title': 'Karte der Orte von Interesse — Rent a Car Cuba',
		'seo.description':
			'Finden Sie auf der Karte die Tankstellen und Orte von Interesse in Kuba, die wir auf unseren Routen nutzen. Suchen Sie nach Namen und rufen Sie die Adressen ab.',

		'hero.eyebrow': 'Entdecken Sie die Insel',
		'hero.title': 'Karte der Orte von Interesse',
		'hero.subtitle':
			'Tankstellen, Büros und nützliche Stopps für Ihre Rundreise durch Kuba. Suchen Sie nach Namen und klicken Sie auf einen Punkt, um die Adresse zu sehen.',

		'search': 'Suchen',
		'search_placeholder': 'Nach Name oder Adresse suchen…',
		'count': '{n} Orte von Interesse',
		'count_one': '1 Ort von Interesse',
		'missing': 'Es werden {n} Orte ohne Koordinaten nicht angezeigt.',

		'list_title': 'Orte von Interesse',
		'loading': 'Karte wird geladen…',
		'empty.title': 'Keine Ergebnisse',
		'empty.text': 'Keine Orte passen zu Ihrer Suche. Versuchen Sie einen anderen Namen.',
		'error':
			'Die Orte konnten nicht aus der Datenbank geladen werden; wir zeigen eine Ersatzliste.',
		'map_hint': 'Klicken Sie auf einen Marker, um Name und Adresse zu sehen.',
		'map_open': 'Auf der Karte zeigen'
	}
};
