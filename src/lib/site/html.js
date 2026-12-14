/**
 * @file src/lib/site/html.js
 * @description Utilidades para pasar HTML de la base de datos a texto plano.
 *
 * Los artículos antiguos de `website_info` guardan los acentos como entidades
 * HTML (`f&aacute;cil`). El navegador las resuelve al inyectar HTML, pero se
 * ven literales cuando el contenido se muestra como texto (extractos, meta
 * descripción, buscador de ayuda). Aquí se resuelven de forma compartida.
 */

/**
 * Entidades con nombre que aparecen en el contenido antiguo. Se evita el
 * carácter de guion largo: `mdash` y `&#8212;` se convierten en guion normal.
 * @type {Record<string, string>}
 */
const NAMED_ENTITIES = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	iexcl: '¡',
	iquest: '¿',
	cent: '¢',
	pound: '£',
	yen: '¥',
	euro: '€',
	copy: '©',
	reg: '®',
	trade: '™',
	deg: '°',
	plusmn: '±',
	middot: '·',
	bull: '•',
	hellip: '…',
	times: '×',
	divide: '÷',
	frac12: '½',
	frac14: '¼',
	frac34: '¾',
	sup1: '¹',
	sup2: '²',
	sup3: '³',
	ordf: 'ª',
	ordm: 'º',
	laquo: '«',
	raquo: '»',
	lsaquo: '‹',
	rsaquo: '›',
	lsquo: '‘',
	rsquo: '’',
	sbquo: '‚',
	ldquo: '“',
	rdquo: '”',
	bdquo: '„',
	ndash: '–',
	mdash: '-',
	agrave: 'à',
	aacute: 'á',
	acirc: 'â',
	atilde: 'ã',
	auml: 'ä',
	aring: 'å',
	aelig: 'æ',
	ccedil: 'ç',
	egrave: 'è',
	eacute: 'é',
	ecirc: 'ê',
	igrave: 'ì',
	iacute: 'í',
	icirc: 'î',
	ntilde: 'ñ',
	ograve: 'ò',
	oacute: 'ó',
	ocirc: 'ô',
	otilde: 'õ',
	ouml: 'ö',
	oslash: 'ø',
	oelig: 'œ',
	ugrave: 'ù',
	uacute: 'ú',
	ucirc: 'û',
	uuml: 'ü',
	yacute: 'ý',
	yuml: 'ÿ',
	szlig: 'ß',
	eth: 'ð',
	thorn: 'þ',
	Agrave: 'À',
	Aacute: 'Á',
	Acirc: 'Â',
	Atilde: 'Ã',
	Auml: 'Ä',
	Aring: 'Å',
	AElig: 'Æ',
	Ccedil: 'Ç',
	Egrave: 'È',
	Eacute: 'É',
	Ecirc: 'Ê',
	Igrave: 'Ì',
	Iacute: 'Í',
	Icirc: 'Î',
	Ntilde: 'Ñ',
	Ograve: 'Ò',
	Oacute: 'Ó',
	Ocirc: 'Ô',
	Otilde: 'Õ',
	Ouml: 'Ö',
	Oslash: 'Ø',
	OElig: 'Œ',
	Ugrave: 'Ù',
	Uacute: 'Ú',
	Ucirc: 'Û',
	Uuml: 'Ü',
	Yacute: 'Ý',
	ETH: 'Ð',
	THORN: 'Þ'
};

/**
 * Resuelve entidades HTML con nombre y numéricas (decimales y hexadecimales).
 * @param {string} text
 * @returns {string}
 */
export function decodeEntities(text) {
	return String(text ?? '').replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, code) => {
		if (code[0] === '#') {
			const hex = code[1]?.toLowerCase() === 'x';
			const value = parseInt(hex ? code.slice(2) : code.slice(1), hex ? 16 : 10);
			if (!Number.isFinite(value) || value < 0 || value > 0x10ffff) return match;
			if (value === 0x2014) return '-';
			return String.fromCodePoint(value);
		}
		return NAMED_ENTITIES[code] ?? match;
	});
}

/**
 * Quita las etiquetas HTML, resuelve entidades y normaliza espacios.
 * @param {string} html
 * @returns {string}
 */
export function htmlToText(html) {
	return decodeEntities(String(html ?? '').replace(/<[^>]*>/g, ' '))
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Texto plano recortado a `max` caracteres, cortando por palabra y con
 * puntos suspensivos solo si se recorta.
 * @param {string} html
 * @param {number} [max]
 * @returns {string}
 */
export function htmlToExcerpt(html, max = 220) {
	const text = htmlToText(html);
	if (text.length <= max) return text;

	const cut = text.slice(0, max);
	const lastSpace = cut.lastIndexOf(' ');
	return `${(lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}
