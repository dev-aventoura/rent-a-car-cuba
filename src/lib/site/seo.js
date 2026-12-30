/**
 * @file src/lib/site/seo.js
 * @description Utilidades de SEO: origen canónico, Open Graph y JSON-LD.
 */

import { BRAND } from './site.js';

export const SITE_ORIGIN = 'https://rent-a-car-cuba.com';
export const OG_IMAGE = '/og-image.jpg';

/** @param {string} lang */
export function ogLocale(lang) {
	return { es: 'es_ES', en: 'en_US', de: 'de_DE' }[lang] ?? 'es_ES';
}

/** @param {string | null | undefined} url */
export function absoluteUrl(url) {
	const value = String(url ?? '').trim();
	if (!value) return `${SITE_ORIGIN}${OG_IMAGE}`;
	if (/^https?:\/\//i.test(value)) return value;
	return `${SITE_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`;
}

/** Evita que un `</script>` dentro de un texto rompa el bloque JSON-LD. */
export function jsonLdString(value) {
	return JSON.stringify(value).replace(/</g, '\\u003c');
}

/**
 * @param {{ name: string, url: string }[]} items
 */
export function breadcrumbLd(items) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: absoluteUrl(item.url)
		}))
	};
}

export const ORGANIZATION_LD = {
	'@context': 'https://schema.org',
	'@type': 'Organization',
	name: BRAND.name,
	legalName: BRAND.legal,
	url: SITE_ORIGIN,
	logo: `${SITE_ORIGIN}/logo_full.png`,
	email: 'info@rent-a-car-cuba.com',
	telephone: BRAND.phone,
	address: {
		'@type': 'PostalAddress',
		streetAddress: 'Rehlingstraße 17',
		postalCode: '79100',
		addressLocality: 'Freiburg im Breisgau',
		addressCountry: 'DE'
	},
	contactPoint: {
		'@type': 'ContactPoint',
		contactType: 'customer service',
		telephone: BRAND.phone,
		email: 'info@rent-a-car-cuba.com',
		availableLanguage: ['es', 'en', 'de']
	},
	sameAs: BRAND.social.map((social) => social.href)
};
