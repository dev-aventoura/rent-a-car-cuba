<script>
	/**
	 * Layout del sitio público: cabecera, contenido y pie.
	 *
	 * El admin tiene su propio layout y no pasa por aquí.
	 */
	import '$lib/site/site.css';
	import { page } from '$app/stores';
	import Header from '$lib/site/components/Header.svelte';
	import Footer from '$lib/site/components/Footer.svelte';
	import { BRAND } from '$lib/site/site.js';

	/** @type {{ lang: string, path: string }} */
	export let data;

	$: lang = data.lang ?? 'es';
	$: origin = $page.url.origin;
	$: canonical = `${origin}/${lang}${data.path === '/' ? '' : data.path}`;
	$: alternates = ['es', 'en', 'de'].map((code) => ({
		code,
		href: `${origin}/${code}${data.path === '/' ? '' : data.path}`
	}));
</script>

<svelte:head>
	<link rel="canonical" href={canonical} />
	{#each alternates as alternate}
		<link rel="alternate" hreflang={alternate.code} href={alternate.href} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={`${origin}/es${data.path === '/' ? '' : data.path}`} />
	<meta name="author" content={BRAND.parent} />
	<meta name="theme-color" content="#0C5983" />
</svelte:head>

<div class="site-body flex min-h-screen flex-col">
	<Header {lang} />
	<main class="flex-1">
		<slot />
	</main>
	<Footer {lang} />
</div>
