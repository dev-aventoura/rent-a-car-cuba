/**
 * @file src/lib/site/format.js
 * @description Utilidades de formato del sitio público. Sin dependencias de
 * servidor: lo usan tanto las cargas de datos como los componentes.
 */

import dayjs from 'dayjs';

/** Códigos de idioma soportados, en el orden del selector. */
export const LANGS = /** @type {const} */ (['es', 'en', 'de']);
export const DEFAULT_LANG = 'es';

/**
 * @param {string | undefined | null} value
 * @returns {'es' | 'en' | 'de'}
 */
export function normalizeLang(value) {
	const lang = (value ?? '').toLowerCase().slice(0, 2);
	return LANGS.includes(lang) ? /** @type {any} */ (lang) : DEFAULT_LANG;
}

/** Símbolos de las dos divisas que maneja el catálogo. */
const SYMBOLS = { USD: '$', EUR: '€', CUP: '$', GBP: '£' };

/**
 * @param {number | null | undefined} amount
 * @param {string} [currency]
 * @returns {string} `1.234 €` / `$120`
 */
export function money(amount, currency = 'USD') {
	if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '—';
	const symbol = SYMBOLS[currency] ?? currency;
	const rounded = Math.round(Number(amount) * 100) / 100;
	const formatted = new Intl.NumberFormat('es-ES', {
		minimumFractionDigits: 0,
		maximumFractionDigits: Number.isInteger(rounded) ? 0 : 2
	}).format(rounded);
	return symbol === currency ? `${formatted} ${symbol}` : `${symbol}${formatted}`;
}

/**
 * Fecha legible: `vie, 5 dic 2026`.
 *
 * Las fechas ISO sin hora se interpretan a mediodía local para que no se
 * desplacen un día al renderizar en zonas al oeste de UTC.
 *
 * @param {string | Date | null | undefined} value
 * @param {string} [lang]
 */
export function longDate(value, lang = 'es') {
	if (!value) return '—';
	const input =
		typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
			? `${value}T12:00:00`
			: value;
	const date = new Date(input);
	if (Number.isNaN(date.getTime())) return '—';
	const locale = { es: 'es-ES', en: 'en-GB', de: 'de-DE' }[lang] ?? 'es-ES';
	return new Intl.DateTimeFormat(locale, {
		weekday: 'short',
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	}).format(date);
}

/**
 * Fecha corta para inputs y URLs: `2026-12-05`.
 *
 * @param {string | Date | null | undefined} value
 */
export function isoDate(value) {
	if (!value) return '';
	if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
	return dayjs(value).format('YYYY-MM-DD');
}

/**
 * Normaliza una hora a `HH:MM` de 24 horas.
 *
 * Acepta una o dos cifras en la hora (`9:05` → `09:05`); no admite segundos.
 * Devuelve `''` si el valor no es una hora válida (00:00–23:59).
 *
 * @param {string | null | undefined} value
 * @returns {string}
 */
export function normalizeTime(value) {
	const match = /^(\d{1,2}):(\d{2})$/.exec(String(value ?? '').trim());
	if (!match) return '';

	const hours = Number(match[1]);
	const minutes = Number(match[2]);
	if (hours > 23 || minutes > 59) return '';

	return `${String(hours).padStart(2, '0')}:${match[2]}`;
}

/**
 * Minutos desde medianoche de una hora ya normalizada.
 *
 * @param {string} value
 */
function timeMinutes(value) {
	const [hours, minutes] = value.split(':').map(Number);
	return hours * 60 + minutes;
}

/**
 * Días de alquiler entre dos fechas ISO (mínimo 1).
 *
 * Con horas se aplica la misma regla que el admin de DigiTour: se suma un día
 * cuando la devolución es estrictamente más tarde que la recogida. Sin horas
 * (o con alguna inválida) se mantiene el cálculo anterior de solo fechas.
 *
 * @param {string} from
 * @param {string} to
 * @param {string | null | undefined} [pickupTime]
 * @param {string | null | undefined} [dropoffTime]
 */
export function rentalDays(from, to, pickupTime, dropoffTime) {
	const diff = dayjs(to).diff(dayjs(from), 'day');
	const days = Number.isFinite(diff) && diff > 0 ? diff : 0;

	const pickup = normalizeTime(pickupTime);
	const dropoff = normalizeTime(dropoffTime);
	const extraDay = pickup && dropoff && timeMinutes(dropoff) > timeMinutes(pickup) ? 1 : 0;

	const total = days + extraDay;
	return total > 0 ? total : 1;
}

/**
 * Hora `HH:mm` de un instante ISO, respetando la zona del navegador.
 *
 * @param {string | null | undefined} value
 */
export function clock(value) {
	return value ? dayjs(value).format('HH:mm') : '';
}

/** Convierte un importe a texto con dos decimales fijos (para plantillas de correo). */
export function amountText(amount, currency = 'USD') {
	return `${money(amount, currency)}`;
}

/**
 * Pide a ImageKit una versión redimensionada de la imagen del coche
 * (la API devuelve el original, que pesa de más para una tarjeta).
 *
 * @param {string | null | undefined} url
 * @param {number} [width]
 * @param {number} [height]
 */
export function imageUrl(url, width = 900, height = 600) {
	if (!url) return '';
	if (!url.includes('ik.imagekit.io') || url.includes('/tr:')) return url;

	return url.replace('/media/', `/tr:w-${width},h-${height},fo-auto/media/`);
}

/** Capitaliza la primera letra. */
export function capitalize(value) {
	const text = String(value ?? '');
	return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}
