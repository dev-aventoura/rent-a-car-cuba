<script>
	import { _, locale } from '$language/i18n';
	import Icon from '@iconify/svelte';
	import sanitizeHtml from 'sanitize-html';
	import { fly } from 'svelte/transition';

	export let data;

	let articles = data.data.articles;
</script>

<section
	class="mb-10 flex flex-col justify-start justify-items-center gap-10 justify-self-center sm:mx-20 sm:my-10"
>
	{#if articles}
		{#each articles.filter((obj) => obj.language == $locale) as article, i}
			{#if article}
				<!-- {#if article.language == $locale} -->
				<div
					in:fly={{
						x: i % 2 ? 200 : -200,
						duration: 500,
						delay: 200 + i * 100,
					}}
					class="group relative flex min-h-[200px] cursor-pointer flex-col-reverse overflow-hidden border border-transparent shadow-xl duration-500 odd:rounded-l-xl even:rounded-r-xl hover:border-custom-main sm:flex-row odd:sm:flex-row-reverse"
				>
					<a
						href={'/info/' + article.permalink}
						class="flex min-h-12 w-full flex-col justify-between gap-2 border-white px-2 py-2 text-sm backdrop-blur"
					>
						<div class="flex flex-col gap-2">
							<span class="text-2xl tracking-tight"
								>{article.title}</span
							>

							<span class="text-sm text-slate-600">
								{@html sanitizeHtml(
									article.content.length >= 600
										? article.content.slice(0, 600) + '...'
										: article.content,
									{
										allowedTags: [],
									}
								)}
							</span>
						</div>
						<div class="mx-2 flex group-odd:justify-end">
							<div
								class="hover:text-custom-main-dark flex items-center gap-1 border-b border-b-transparent font-bold text-custom-main duration-300 hover:border-b-slate-300"
							>
								{$_('rental.more')}
								<Icon icon="mdi:arrow-right-thin" />
							</div>
						</div>
					</a>

					{#if article.media}
						<div class="sm:w-1/2">
							<img
								class="aspect-video object-cover"
								src={article.media}
								alt="Article media"
							/>
						</div>
					{:else}
						<div
							class="flex aspect-video flex-col items-center justify-center bg-slate-100 text-slate-500 sm:w-1/2"
						>
							<span class="flex w-24 text-slate-400">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
									><path
										fill="currentColor"
										d="M13.09 20H6l6-6l1.88 1.88c.62-.98 1.48-1.78 2.52-2.28L18 12v1.09c.33-.05.66-.09 1-.09s.67.04 1 .09V8l-6-6H6c-1.11 0-2 .89-2 2v16a2 2 0 0 0 2 2h7.81c-.35-.61-.6-1.28-.72-2M13 3.5L18.5 9H13zM8 9a2 2 0 1 1 0 4c-1.11 0-2-.89-2-2s.9-2 2-2m14.54 7.88L20.41 19l2.13 2.12l-1.42 1.42L19 20.41l-2.12 2.13l-1.41-1.42L17.59 19l-2.12-2.12l1.41-1.41L19 17.59l2.12-2.12z"
									/></svg
								>
							</span>
							Missing Media
						</div>
					{/if}
				</div>
			{/if}
		{/each}
	{:else}
		{#each Array(12) as a, i}
			<div
				class="group relative flex aspect-[1/1] w-[30%] animate-pulse justify-center overflow-hidden rounded-t-xl border bg-slate-200"
			></div>
		{/each}
	{/if}
</section>
