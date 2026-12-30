<script>
	/**
	 * Layout del sitio público: cabecera, contenido y pie.
	 *
	 * El admin tiene su propio layout y no pasa por aquí.
	 */
	import '$lib/site/site.css';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/stores';
	import Header from '$lib/site/components/Header.svelte';
	import Footer from '$lib/site/components/Footer.svelte';
	import CookieConsent from '$lib/site/components/CookieConsent.svelte';
	import { trackPageView } from '$lib/site/analytics.js';
	import { BRAND } from '$lib/site/site.js';
	import { ORGANIZATION_LD, jsonLdString } from '$lib/site/seo.js';

	/** @type {{ lang: string, path: string }} */
	export let data;

	$: lang = data.lang ?? 'es';
	$: origin = $page.url.origin;
	$: canonical = `${origin}/${lang}${data.path === '/' ? '' : data.path}`;
	// Los permalinks de artículos no están traducidos: no hay alternates válidos.
	$: isArticle = /^\/info\/.+/.test(data.path ?? '');
	$: alternates = isArticle ? [] : ['es', 'en', 'de'].map((code) => ({
		code,
		href: `${origin}/${code}${data.path === '/' ? '' : data.path}`
	}));

	// GA4 no recarga la página al navegar: cada navegación del cliente manda su
	// propio page_view. La carga inicial la manda el módulo de analítica cuando
	// arranca (tras el consentimiento), por eso `from === null` se ignora aquí.
	afterNavigate(({ from, to }) => {
		if (!from) return;
		trackPageView({
			lang,
			title: typeof document !== 'undefined' ? document.title : '',
			referrer: from.url.href
		});
	});
</script>

<svelte:head>
	<link rel="canonical" href={canonical} />
	{#each alternates as alternate (alternate.code)}
		<link rel="alternate" hreflang={alternate.code} href={alternate.href} />
	{/each}
	{#if !isArticle}
		<link rel="alternate" hreflang="x-default" href={`${origin}/es${data.path === '/' ? '' : data.path}`} />
	{/if}
	<meta name="author" content={BRAND.parent} />
	<meta name="theme-color" content="#0C5983" />
	{@html `<script type="application/ld+json">${jsonLdString(ORGANIZATION_LD)}<\/script>`}
</svelte:head>

<div class="site-body flex min-h-screen flex-col">
	<Header {lang} />
	<main class="flex-1">
		<slot />
	</main>
	<Footer {lang} />
</div>

<!-- Aviso de cookies: solo monta modales en el cliente. -->
<CookieConsent {lang} />
