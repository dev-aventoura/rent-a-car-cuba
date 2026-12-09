<script>
	/**
	 * @file src/lib/site/components/CookieConsent.svelte
	 * @description Aviso de cookies del sitio público (opt-in, RGPD).
	 *
	 * La librería `vanilla-cookieconsent` monta los dos modales en el cliente. Aquí
	 * solo se configura: categorías `necessary`, `functionality` y `analytics`
	 * (Google Analytics 4). El consentimiento se traduce a `setAnalyticsConsent()`
	 * del módulo de analítica, que es el único que carga gtag.
	 *
	 * El modal de preferencias se puede reabrir desde el pie con el evento
	 * `rac:cookie-settings`.
	 */

	import { onMount } from 'svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { localePath } from '$lib/site/paths.js';
	import { setAnalyticsConsent } from '$lib/site/analytics.js';
	import 'vanilla-cookieconsent/dist/cookieconsent.css';

	/** @type {string} */
	export let lang = 'es';

	const LANGS = ['es', 'en', 'de'];

	/** @type {any} */
	let cc = null;
	let ran = false;

	/**
	 * Textos de una categoría.
	 *
	 * @param {string} code
	 * @param {string} key
	 */
	const categorySection = (code, key) => ({
		title: t(code, `cookie.${key}_title`),
		description: t(code, `cookie.${key}_description`)
	});

	/**
	 * Traducciones de los dos modales en los tres idiomas del sitio.
	 *
	 * @returns {Record<string, any>}
	 */
	function translations() {
		/** @type {Record<string, any>} */
		const result = {};

		for (const code of LANGS) {
			result[code] = {
				consentModal: {
					title: t(code, 'cookie.title'),
					description: t(code, 'cookie.description'),
					acceptAllBtn: t(code, 'cookie.accept_all'),
					acceptNecessaryBtn: t(code, 'cookie.reject_all'),
					showPreferencesBtn: t(code, 'cookie.manage'),
					footer: `<a href="${localePath(code, '/privacy')}">${t(code, 'cookie.privacy_link')}</a>`
				},
				preferencesModal: {
					title: t(code, 'cookie.preferences_title'),
					acceptAllBtn: t(code, 'cookie.accept_all'),
					acceptNecessaryBtn: t(code, 'cookie.reject_all'),
					savePreferencesBtn: t(code, 'cookie.save'),
					closeIconLabel: t(code, 'cookie.close'),
					serviceCounterLabel: t(code, 'cookie.service_counter'),
					sections: [
						{
							title: t(code, 'cookie.usage_title'),
							description: t(code, 'cookie.usage_description')
						},
						{ ...categorySection(code, 'necessary'), linkedCategory: 'necessary' },
						{ ...categorySection(code, 'functionality'), linkedCategory: 'functionality' },
						{ ...categorySection(code, 'analytics'), linkedCategory: 'analytics' },
						{
							title: t(code, 'cookie.more_title'),
							description: t(code, 'cookie.more_description')
						}
					]
				}
			};
		}

		return result;
	}

	/** Lee el consentimiento actual y arranca o para la analítica. */
	function applyConsent() {
		if (!cc) return;
		setAnalyticsConsent(Boolean(cc.acceptedCategory('analytics')));
	}

	onMount(() => {
		let disposed = false;
		let openRequested = false;

		const openSettings = () => {
			openRequested = true;
			if (ran && cc) cc.showPreferences();
		};

		window.addEventListener('rac:cookie-settings', openSettings);

		(async () => {
			try {
				const mod = await import('vanilla-cookieconsent');
				if (disposed) return;

				const api = /** @type {any} */ (mod?.default?.run ? mod.default : mod);
				cc = api;

				await api.run({
					mode: 'opt-in',
					autoShow: true,
					hideFromBots: true,
					manageScriptTags: false,
					autoClearCookies: true,
					cookie: {
						name: 'rac_cookie_consent',
						sameSite: 'Lax',
						expiresAfterDays: 365
					},
					guiOptions: {
						consentModal: {
							layout: 'cloud',
							position: 'bottom right',
							equalWeightButtons: true,
							flipButtons: false
						},
						preferencesModal: {
							layout: 'box',
							position: 'right',
							equalWeightButtons: true,
							flipButtons: false
						}
					},
					categories: {
						necessary: { readOnly: true },
						functionality: {},
						analytics: {
							services: {
								google_analytics: {
									label: t(lang, 'cookie.service_ga'),
									cookies: [{ name: '_ga' }, { name: /^_ga_/ }, { name: '_gid' }]
								}
							}
						}
					},
					language: {
						default: lang,
						translations: translations()
					},
					onConsent: applyConsent,
					onChange: applyConsent
				});

				ran = true;
				if (openRequested) api.showPreferences();
				applyConsent();
			} catch (error) {
				console.error('[cookies] no se pudo iniciar el aviso de cookies:', error);
			}
		})();

		return () => {
			disposed = true;
			window.removeEventListener('rac:cookie-settings', openSettings);
		};
	});
</script>

<!-- Los modales los crea la librería en el cliente. -->
