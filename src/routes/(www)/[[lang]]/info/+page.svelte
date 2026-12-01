<script>
	/**
	 * Listado de artículos de la guía de Cuba.
	 */
	import Icon from '@iconify/svelte';
	import Button from '$lib/site/components/Button.svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import { localePath } from '$lib/site/paths.js';
	import { longDate } from '$lib/site/format.js';
	import dict from '$lib/site/i18n/pages/info.js';

	/** @type {{ lang: string, articles: any[], articlesLang: string, articlesError: boolean }} */
	export let data;

	$: lang = data.lang ?? 'es';
	$: page = dict[lang] ?? dict.es;
	$: tr = (key) => page[key] ?? dict.es[key] ?? key;
	$: articles = data.articles ?? [];
	$: countText = tr('list.count').replaceAll('{count}', String(articles.length));
	$: articlePath = (permalink) => localePath(lang, `/info/${encodeURIComponent(permalink)}`);
</script>

<svelte:head>
	<title>{tr('seo.title')}</title>
	<meta name="description" content={tr('seo.description')} />
</svelte:head>

<!-- Cabecera -->
<section class="border-b border-[var(--site-line)] bg-[var(--site-sand)] py-12 sm:py-16">
	<div class="site-container">
		<div class="max-w-3xl">
			<p class="site-eyebrow">{tr('hero.eyebrow')}</p>
			<h1 class="site-h1 mt-2">{tr('hero.title')}</h1>
			<p class="site-lead mt-3">{tr('hero.lead')}</p>
		</div>
		{#if articles.length}
			<p class="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--site-ink-soft)]">
				<Icon icon="mdi:book-open-page-variant-outline" class="text-base" />
				{countText}
			</p>
		{/if}
	</div>
</section>

<section class="site-container py-12 sm:py-16">
	{#if data.articlesError}
		<div class="max-w-3xl">
			<Alert tone="warning">
				<p class="font-semibold">{tr('error.title')}</p>
				<p class="mt-1">{tr('error.text')}</p>
			</Alert>
		</div>
	{:else if articles.length === 0}
		<div class="site-card mx-auto max-w-xl px-6 py-10 text-center">
			<div
				class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--site-primary)]/10 text-[var(--site-primary)]"
			>
				<Icon icon="mdi:book-open-blank-variant-outline" class="text-2xl" />
			</div>
			<h2 class="site-h3 mt-4">{tr('empty.title')}</h2>
			<p class="mt-2 text-sm text-[var(--site-ink-soft)]">{tr('empty.text')}</p>
			<div class="mt-5 flex flex-wrap justify-center gap-3">
				<Button href={localePath(lang, '/rental')} variant="primary" size="sm">
					{tr('list.cta.button')}
				</Button>
				<Button href={localePath(lang, '/help')} variant="outline" size="sm">
					{tr('hero.eyebrow')}
				</Button>
			</div>
		</div>
	{:else}
		{#if data.articlesLang !== lang}
			<div class="mb-8 max-w-3xl">
				<Alert tone="info">{tr('article.fallback.notice')}</Alert>
			</div>
		{/if}

		<div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
			{#each articles as article, index}
				{#if index === 0}
					<a
						href={articlePath(article.permalink)}
						class="site-card site-card-hover group grid overflow-hidden md:col-span-2 lg:col-span-3 lg:grid-cols-2"
					>
						<div class="order-1 aspect-[16/10] overflow-hidden bg-[var(--site-sand)] lg:order-2 lg:aspect-auto lg:h-full">
							{#if article.media}
								<img
									src={article.media}
									alt={article.title}
									class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
									loading="eager"
								/>
							{:else}
								<div class="flex h-full min-h-[220px] w-full items-center justify-center text-[var(--site-primary)]/30">
									<Icon icon="mdi:image-outline" class="text-6xl" />
								</div>
							{/if}
						</div>

						<div class="order-2 flex flex-col p-6 sm:p-8 lg:order-1 lg:justify-center">
							<p class="inline-flex items-center gap-2 text-xs font-medium text-[var(--site-ink-soft)]">
								<Icon icon="mdi:calendar-blank-outline" class="text-base" />
								<time datetime={article.created_at}>{longDate(article.created_at, lang)}</time>
							</p>
							<h2 class="site-h2 mt-3">{article.title}</h2>
							<p class="mt-3 text-sm leading-relaxed text-[var(--site-ink-soft)] sm:text-base">
								{article.excerpt}
							</p>
							<span class="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-primary)]">
								{tr('card.read')}
								<Icon icon="mdi:arrow-right" class="text-base" />
							</span>
						</div>
					</a>
				{:else}
					<a
						href={articlePath(article.permalink)}
						class="site-card site-card-hover group flex h-full flex-col overflow-hidden"
					>
						<div class="aspect-video overflow-hidden bg-[var(--site-sand)]">
							{#if article.media}
								<img
									src={article.media}
									alt={article.title}
									class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
									loading="lazy"
								/>
							{:else}
								<div class="flex h-full w-full items-center justify-center text-[var(--site-primary)]/30">
									<Icon icon="mdi:image-outline" class="text-5xl" />
								</div>
							{/if}
						</div>

						<div class="flex flex-1 flex-col p-5">
							<p class="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--site-ink-soft)]">
								<Icon icon="mdi:calendar-blank-outline" class="text-sm" />
								<time datetime={article.created_at}>{longDate(article.created_at, lang)}</time>
							</p>
							<h3 class="site-h3 mt-2">{article.title}</h3>
							<p class="mt-2 flex-1 text-sm leading-relaxed text-[var(--site-ink-soft)]">
								{article.excerpt}
							</p>
							<span class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-primary)]">
								{tr('card.read')}
								<Icon icon="mdi:arrow-right" class="text-base" />
							</span>
						</div>
					</a>
				{/if}
			{/each}
		</div>

		<!-- Llamada a la flota -->
		<div class="mt-14">
			<div
				class="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[var(--site-primary)] px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10"
			>
				<div>
					<h2 class="site-h3 text-white">{tr('list.cta.title')}</h2>
					<p class="mt-1.5 max-w-lg text-sm text-white/85">{tr('list.cta.text')}</p>
				</div>
				<a
					href={localePath(lang, '/rental')}
					class="site-btn shrink-0 bg-white text-[var(--site-primary)] hover:bg-white/90"
				>
					<Icon icon="mdi:car-side" class="text-lg" />
					{tr('list.cta.button')}
				</a>
			</div>
		</div>
	{/if}
</section>
