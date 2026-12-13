/**
 * Driver age limits of a rental.
 *
 * DigiTour publishes `driver_age: { min, max }` on every car product. The
 * fallback keeps the web usable against an older API while the range is
 * still 16-75.
 */

export const DEFAULT_MIN_DRIVER_AGE = 16;
export const DEFAULT_MAX_DRIVER_AGE = 75;

const integer = (value) => {
	const parsed = Number(value);
	return Number.isFinite(parsed) ? Math.round(parsed) : null;
};

/**
 * @param {any} product Product returned by the DigiTour catalog.
 * @returns {{ min: number, max: number }}
 */
export function driverAgeRangeOf(product) {
	const range = product?.driver_age ?? product?.driverAge ?? {};
	const min = integer(range.min);
	const max = integer(range.max);
	if (min === null || max === null || min < 16 || max > 100 || min > max) {
		return { min: DEFAULT_MIN_DRIVER_AGE, max: DEFAULT_MAX_DRIVER_AGE };
	}
	return { min, max };
}

/**
 * @param {unknown} age
 * @param {{ min: number, max: number }} range
 * @returns {boolean}
 */
export function isDriverAgeAllowed(age, range) {
	const value = integer(age);
	return value !== null && value >= range.min && value <= range.max;
}
