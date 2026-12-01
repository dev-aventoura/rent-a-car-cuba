<script>
	import { locale } from '$language/i18n.js';
	import { onMount } from 'svelte';

	export let data;

	let article = [];

	onMount(async () => {
		const { data: article_raw, error } = await data.supabase
			.from('website_info')
			.select()
			.eq('title', 'terms_of_use_info');

		if (error && dev) console.log(error);

		console.log(article_raw);
		article = article_raw;
	});
</script>

<section class="article flex-col gap-4 p-5 text-sm sm:mx-10">
	<!-- <h2 class="mb-3 text-xl font-bold">{@html $_('static.about.title')}</h2> -->
	<!-- {@html $_('static.about.welcome_message')} -->

	{#if article.length > 0}
		{@html article.filter((obj) => obj.language == $locale)[0].content}
	{/if}
</section>
