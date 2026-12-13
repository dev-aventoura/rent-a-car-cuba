/**
 * Booking lead time of a rental.
 *
 * DigiTour publishes `min_lead_days` on every car product: the first rental day
 * must be at least that many days after today. The fallback keeps the site
 * usable against an older API and matches the 7 days default.
 */

export const DEFAULT_MIN_LEAD_DAYS = 7;

const integer = (value) => {
	const parsed = Number(value);
	return Number.isFinite(parsed) ? Math.round(parsed) : null;
};

/**
 * @param {any} product Product returned by the DigiTour catalog.
 * @returns {number}
 */
export function bookingLeadDaysOf(product) {
	const value = integer(product?.min_lead_days ?? product?.minLeadDays);
	if (value === null || value < 0 || value > 365) return DEFAULT_MIN_LEAD_DAYS;
	return value;
}

/**
 * Earliest pick-up date as `YYYY-MM-DD`, counting from today in UTC.
 *
 * @param {number} leadDays
 * @param {Date} [today]
 * @returns {string}
 */
export function earliestPickupDate(leadDays, today = new Date()) {
	const date = new Date(
		Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
	);
	date.setUTCDate(date.getUTCDate() + Math.max(0, Math.round(Number(leadDays) || 0)));
	return date.toISOString().slice(0, 10);
}
