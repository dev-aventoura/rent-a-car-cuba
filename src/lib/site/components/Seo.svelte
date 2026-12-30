<script>
	/**
	 * Cabecera SEO por página: título, descripción, Open Graph, Twitter Card y
	 * bloques JSON-LD. El canonical y los hreflang viven en el layout público.
	 */
	import { page } from '$app/stores';
	import { BRAND } from '$lib/site/site.js';
	import { OG_IMAGE, SITE_ORIGIN, absoluteUrl, jsonLdString, ogLocale } from '$lib/site/seo.js';

	/** @type {string} */
	export let title;
	/** @type {string} */
	export let description = '';
	/** @type {string} */
	export let image = OG_IMAGE;
	/** @type {string} */
	export let imageAlt = '';
	/** @type {string} */
	export let type = 'website';
	/** @type {string} */
	export let publishedTime = '';
	/** @type {boolean} */
	export let noindex = false;
	/** @type {any[] | any} */
	export let jsonLd = [];

	$: lang = $page.data.lang ?? 'es';
	$: path = $page.data.path ?? '/';
	$: canonicalUrl = `${SITE_ORIGIN}/${lang}${path === '/' ? '' : path}`;
	$: ogImage = absoluteUrl(image);
	$: ldItems = (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).filter(Boolean);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if noindex}<meta name="robots" content="noindex" />{/if}
	<meta property="og:site_name" content={BRAND.name} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:locale" content={ogLocale(lang)} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:alt" content={imageAlt || title} />
	{#if publishedTime}<meta property="article:published_time" content={publishedTime} />{/if}
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
	{@html ldItems.map((item) => `<script type="application/ld+json">${jsonLdString(item)}<\/script>`).join('')}
</svelte:head>
