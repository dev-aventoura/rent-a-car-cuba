/**
 * @file src/lib/site/analytics.js
 * @description Google Analytics 4 (gtag.js) del sitio público.
 *
 * Dos reglas mandan aquí:
 *
 *  1. **No se carga nada hasta que el visitante acepta la categoría
 *     «analytics»** del aviso de cookies. El script de gtag solo se inyecta
 *     después, así que antes del consentimiento no hay ninguna petición a
 *     Google ni cookies `_ga`.
 *  2. **SvelteKit es una SPA**: al navegar no se recarga la página, por lo que
 *     `page_view` se envía a mano en cada navegación (`config` va con
 *     `send_page_view: false`). Los eventos de negocio (búsqueda, ficha,
 *     checkout, compra, lead) viajan con el idioma y los datos del alquiler.
 *
 * Todo es *fail closed*: sin navegador, sin consentimiento o sin un
 * Measurement ID válido, las funciones no hacen nada.
 */

import { browser } from '$app/environment';
import { env } from '$env/dynamic/public';

/** ID por defecto del sitio; se puede cambiar con `PUBLIC_GA_MEASUREMENT_ID`. */
const FALLBACK_MEASUREMENT_ID = 'G-FCQQLVCRWM';

/** GA4 Measurement ID (`G-` + 4 o más alfanuméricos). */
const MEASUREMENT_ID_RE = /^G-[A-Z0-9]{4,}$/;

/** Medición configurada: env pública, o el ID del sitio. */
const MEASUREMENT_ID = String(env.PUBLIC_GA_MEASUREMENT_ID ?? '').trim() || FALLBACK_MEASUREMENT_ID;

const GTAG_SRC = 'https://www.googletagmanager.com/gtag/js?id=';

/** Cookies de medición que se borran al retirar el consentimiento. */
const ANALYTICS_COOKIES = ['_ga', '_gid', '_gat'];

const DEBUG_STORAGE_KEY = 'rac_ga_debug';

/** Cookie del aviso de consentimiento (mismo nombre que en CookieConsent.svelte). */
const CONSENT_COOKIE = 'rac_cookie_consent';

/** Tope de eventos en memoria mientras no hay consentimiento. */
const MAX_PENDING_EVENTS = 40;

/** @type {boolean} */
let started = false;
/** @type {boolean} */
let allowed = false;
/** @type {boolean} */
let explicitDenied = false;
/** @type {boolean} */
let debug = false;

/** Eventos ocurridos antes del consentimiento, para enviarlos al aceptarlo. */
/** @type {{ event: string, params: Record<string, any> }[]} */
let pending = [];

/** Measurement ID que se está usando. */
export function measurementId() {
	return MEASUREMENT_ID;
}

/** `true` cuando el ID configurado tiene forma de Measurement ID de GA4. */
export function isConfigured() {
	return MEASUREMENT_ID_RE.test(MEASUREMENT_ID);
}

/** `true` cuando el consentimiento de analítica está concedido y gtag cargado. */
export function isAnalyticsStarted() {
	return started && allowed;
}

/**
 * `dataLayer` de gtag, creada la primera vez que se necesita.
 *
 * @returns {any[]}
 */
function dataLayer() {
	if (!browser) return [];
	const w = /** @type {any} */ (window);
	w.dataLayer = w.dataLayer || [];
	return w.dataLayer;
}

/**
 * Empuja una llamada al `dataLayer`.
 *
 * gtag.js solo procesa objetos `arguments` (lo que hace el snippet oficial con
 * `dataLayer.push(arguments)`); un array plano se ignora silenciosamente. Por eso
 * la función usa `arguments` y no un array.
 *
 * @param {...any} args
 */
function gtag() {
	dataLayer().push(arguments);
}

/** El modo debug se activa con `PUBLIC_GA_DEBUG=true` o con `?ga_debug=1`. */
function debugEnabled() {
	if (!browser) return false;
	if (String(env.PUBLIC_GA_DEBUG ?? '').toLowerCase() === 'true') return true;

	try {
		const url = new URL(window.location.href);
		const param = url.searchParams.get('ga_debug');
		if (param === '1') localStorage.setItem(DEBUG_STORAGE_KEY, '1');
		if (param === '0') localStorage.removeItem(DEBUG_STORAGE_KEY);
		return localStorage.getItem(DEBUG_STORAGE_KEY) === '1';
	} catch {
		return false;
	}
}

/** Inyecta el loader de gtag una sola vez. */
function loadGtag() {
	const existing = document.querySelector('script[data-rac-ga]');
	if (existing) return;

	const script = document.createElement('script');
	script.async = true;
	script.src = `${GTAG_SRC}${encodeURIComponent(MEASUREMENT_ID)}`;
	script.dataset.racGa = '1';
	document.head.appendChild(script);
}

/**
 * Arranca gtag con el consentimiento ya concedido. Idempotente.
 *
 * @returns {boolean} `true` si en esta llamada se ha cargado.
 */
function start() {
	if (!browser || started || !isConfigured()) return false;
	started = true;
	debug = debugEnabled();

	// Consent Mode v2: solo analítica; publicidad siempre denegada. Como el
	// script se carga después del consentimiento, `analytics_storage` entra ya
	// concedido, pero el default deja constancia del estado.
	gtag('consent', 'default', {
		ad_storage: 'denied',
		ad_user_data: 'denied',
		ad_personalization: 'denied',
		analytics_storage: 'granted',
		functionality_storage: 'granted',
		security_storage: 'granted',
		wait_for_update: 500
	});
	gtag('js', new Date());
	gtag('config', MEASUREMENT_ID, {
		send_page_view: false,
		allow_google_signals: false,
		allow_ad_personalization_signals: false,
		...(debug ? { debug_mode: true } : {})
	});
	loadGtag();

	// Primer page_view: gtag va con `send_page_view: false`, así que la carga
	// inicial (y la aceptación del consentimiento) lo mandan desde aquí.
	emitPageView();

	if (debug) console.info('[GA4] gtag cargado con', MEASUREMENT_ID);
	return true;
}

/** Borra las cookies de medición (`_ga*`) al retirar el consentimiento. */
function clearAnalyticsCookies() {
	if (!browser) return;

	const hostname = window.location.hostname;
	const domains = ['', hostname, `.${hostname}`];

	for (const cookie of document.cookie.split(';')) {
		const name = cookie.split('=')[0]?.trim();
		if (!name) continue;
		if (!ANALYTICS_COOKIES.some((prefix) => name === prefix || name.startsWith(`${prefix}_`))) {
			continue;
		}
		for (const domain of domains) {
			const domainPart = domain ? `; domain=${domain}` : '';
			document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${domainPart}`;
		}
	}
}

/**
 * Lee la cookie del aviso de cookies sin esperar a que la librería arranque.
 *
 * Devuelve `true`/`false` si hay consentimiento guardado para analítica, o
 * `null` si no hay cookie o no se puede interpretar (se trata como denegado).
 *
 * @returns {boolean | null}
 */
function analyticsConsentFromCookie() {
	if (!browser) return null;

	const entry = document.cookie
		.split(';')
		.map((part) => part.trim())
		.find((part) => part.startsWith(`${CONSENT_COOKIE}=`));
	if (!entry) return null;

	const raw = entry.slice(CONSENT_COOKIE.length + 1);
	try {
		const value = JSON.parse(decodeURIComponent(raw));
		return Array.isArray(value?.categories) ? value.categories.includes('analytics') : null;
	} catch {
		return null;
	}
}

/**
 * Si el visitante ya aceptó la analítica en una visita anterior, arranca gtag
 * sin esperar al aviso de cookies. Así los eventos de `onMount` de las páginas
 * no se pierden en una carga directa.
 */
function ensureStartedFromCookie() {
	if (allowed || explicitDenied || started) return;
	if (analyticsConsentFromCookie() === true) {
		allowed = true;
		start();
	}
}

/**
 * Envía un evento ya validado (sin comprobar consentimiento).
 *
 * @param {string} event
 * @param {Record<string, any>} params
 */
function emit(event, params) {
	gtag('event', event, params);
	if (debug) console.info('[GA4]', event, params);
}

/** Envía los eventos que esperaban consentimiento y vacía la cola. */
function flushPending() {
	const events = pending.splice(0);
	for (const entry of events) emit(entry.event, entry.params);
}

/**
 * Actualiza el consentimiento de analítica (llamado por el aviso de cookies).
 *
 * @param {boolean} granted
 * @returns {boolean} `true` si acaba de arrancar en esta llamada.
 */
export function setAnalyticsConsent(granted) {
	if (!browser) return false;

	if (!granted) {
		allowed = false;
		explicitDenied = true;
		pending = [];
		if (started) {
			gtag('consent', 'update', {
				ad_storage: 'denied',
				ad_user_data: 'denied',
				ad_personalization: 'denied',
				analytics_storage: 'denied'
			});
		}
		clearAnalyticsCookies();
		if (debug) console.info('[GA4] consentimiento retirado');
		return false;
	}

	explicitDenied = false;
	const wasStarted = started;
	allowed = true;
	const justStarted = start();
	if (started) {
		gtag('consent', 'update', { analytics_storage: 'granted' });
		flushPending();
	}
	if (!wasStarted && debug) console.info('[GA4] consentimiento concedido');
	return justStarted;
}

/**
 * Envía un evento a GA4. Sin consentimiento lo guarda en memoria (máximo
 * `MAX_PENDING_EVENTS`) y lo manda si el visitante acepta en esta misma visita;
 * si rechaza, la cola se descarta.
 *
 * @param {string} event Nombre del evento (`search`, `view_item`, …).
 * @param {Record<string, any>} [params]
 */
export function track(event, params = {}) {
	if (!browser) return;

	/** @type {Record<string, any>} */
	const clean = {};
	for (const [key, value] of Object.entries(params)) {
		if (value === undefined || value === null || value === '') continue;
		clean[key] = value;
	}

	ensureStartedFromCookie();

	if (!allowed) {
		// Los page_view no se encolan: al aceptar se manda solo la página actual
		// (los eventos de negocio sí esperan en memoria hasta el consentimiento).
		if (event !== 'page_view' && !explicitDenied && isConfigured()) {
			pending.push({ event, params: clean });
			if (pending.length > MAX_PENDING_EVENTS) pending.shift();
		}
		return;
	}

	if (!started) start();
	if (!started) return;

	emit(event, clean);
}

/**
 * `page_view` de la carga actual. Lo llama `start()` y, para las navegaciones
 * de la SPA, el layout con la URL y el título nuevos.
 *
 * @param {{ lang?: string, title?: string, referrer?: string }} [input]
 */
export function trackPageView({ lang = '', title = '', referrer = '' } = {}) {
	if (!browser) return;

	if (lang) setUserProperties({ language: lang });

	track('page_view', {
		page_location: window.location.href,
		page_title: title || document.title,
		page_referrer: referrer || undefined,
		language: lang || document.documentElement.lang || undefined
	});
}

/** `page_view` de arranque, sin pasar por la cola de consentimiento. */
function emitPageView() {
	if (!browser) return;
	const lang = document.documentElement.lang || undefined;
	setUserProperties({ language: lang });
	emit('page_view', {
		page_location: window.location.href,
		page_title: document.title,
		page_referrer: document.referrer || undefined,
		language: lang
	});
}

/**
 * Propiedades de usuario de GA4 (se envían con los siguientes eventos).
 *
 * @param {Record<string, any>} properties
 */
export function setUserProperties(properties) {
	if (!browser) return;
	ensureStartedFromCookie();
	if (!started) return;
	gtag('set', 'user_properties', properties);
}

/**
 * Convierte un coche de las páginas en un `item` de GA4.
 *
 * @param {{ slug?: string, title?: string, supplier?: string, price?: number|null, currency?: string|null, quote?: any }} car
 * @param {number} [index]
 */
export function carItem(car, index = 0) {
	const quote = car?.quote ?? {};
	const price = Number(quote.perUnitMin ?? car?.price ?? 0);
	return {
		item_id: String(car?.slug ?? car?.code ?? ''),
		item_name: String(car?.title ?? car?.car_type ?? ''),
		item_brand: car?.supplier ? String(car.supplier) : undefined,
		item_category: 'car_rental',
		price: Number.isFinite(price) && price > 0 ? price : undefined,
		index
	};
}

/**
 * `view_item_list`: los resultados de búsqueda (o la flota destacada).
 *
 * @param {{ listId: string, listName: string, items: any[], lang?: string }} input
 */
export function trackViewItemList({ listId, listName, items, lang = '' }) {
	const list = (Array.isArray(items) ? items : []).slice(0, 25);
	track('view_item_list', {
		item_list_id: listId,
		item_list_name: listName,
		items: list,
		language: lang || undefined
	});
}

/**
 * `select_item`: el visitante abre un coche desde un listado.
 *
 * @param {{ listId: string, listName: string, item: any, index?: number, lang?: string }} input
 */
export function trackSelectItem({ listId, listName, item, index = 0, lang = '' }) {
	track('select_item', {
		item_list_id: listId,
		item_list_name: listName,
		items: [{ ...item, index }],
		language: lang || undefined
	});
}

/**
 * `view_item`: ficha de un coche.
 *
 * @param {{ item: any, value?: number|null, currency?: string, days?: number, lang?: string, extra?: Record<string, any> }} input
 */
export function trackViewItem({ item, value = null, currency = '', days = 0, lang = '', extra = {} }) {
	track('view_item', {
		currency: currency || undefined,
		value: Number.isFinite(Number(value)) ? Number(value) : undefined,
		items: [item],
		rental_days: days || undefined,
		language: lang || undefined,
		...extra
	});
}

/**
 * `begin_checkout`: el visitante entra al formulario de reserva.
 *
 * @param {{ items: any[], value?: number|null, currency?: string, days?: number, lang?: string, extra?: Record<string, any> }} input
 */
export function trackBeginCheckout({ items, value = null, currency = '', days = 0, lang = '', extra = {} }) {
	track('begin_checkout', {
		currency: currency || undefined,
		value: Number.isFinite(Number(value)) ? Number(value) : undefined,
		items: Array.isArray(items) ? items : [],
		rental_days: days || undefined,
		language: lang || undefined,
		...extra
	});
}

/**
 * `purchase`: reserva creada (la página de confirmación). GA4 deduplica por
 * `transaction_id`; además el sitio lo envía una sola vez por sesión.
 *
 * @param {{ transactionId: string, items: any[], value?: number|null, currency?: string, days?: number, lang?: string, extra?: Record<string, any> }} input
 */
export function trackPurchase({ transactionId, items, value = null, currency = '', days = 0, lang = '', extra = {} }) {
	track('purchase', {
		transaction_id: transactionId,
		currency: currency || undefined,
		value: Number.isFinite(Number(value)) ? Number(value) : undefined,
		items: Array.isArray(items) ? items : [],
		rental_days: days || undefined,
		language: lang || undefined,
		...extra
	});
}

/**
 * `generate_lead`: formulario de contacto o alta del newsletter.
 *
 * @param {{ leadType: 'contact'|'newsletter', lang?: string, extra?: Record<string, any> }} input
 */
export function trackGenerateLead({ leadType, lang = '', extra = {} }) {
	track('generate_lead', {
		lead_type: leadType,
		form_name: leadType,
		language: lang || undefined,
		...extra
	});
}
