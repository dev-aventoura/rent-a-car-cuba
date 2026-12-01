<script>
	import { meta } from '$lib/store/meta';
</script>

{#key $meta}
	{@html `<script type="application/ld+json">{
			"@context": "https://schema.org",
			"@type" : "WebSite",
			"name": "Rent-a-car-CUBA",
			"url": "https://rent-a-car-cuba.com/"
		}</script>`}
	<meta name="description" content={$meta.desc} />
	<meta name="keywords" content={$meta.keywords} />

	<!-- Twitter Card  -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={$meta.title} />
	<meta name="twitter:site" content="@rent-a-car-cuba" />
	<meta name="twitter:description" content={$meta.desc} />
	<meta name="twitter:image" content={$meta.picture} />

	<!-- Open Graph -->
	<meta property="og:type" content="website" />
	<meta property="og:title" content={$meta.title} />
	<meta property="og:image" content={$meta.picture} />
	<meta property="og:description" content={$meta.desc} />
{/key}
