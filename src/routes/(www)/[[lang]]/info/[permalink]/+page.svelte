<script>
	/**
	 * Página de artículo de la guía: contenido HTML de `website_info` dentro de
	 * `site-prose`, con metadatos, temas, artículos relacionados y aviso cuando
	 * se muestra la versión inglesa por falta de traducción.
	 */
	import Icon from '@iconify/svelte';
	import Button from '$lib/site/components/Button.svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import Seo from '$lib/site/components/Seo.svelte';
	import { SITE_ORIGIN, absoluteUrl, breadcrumbLd } from '$lib/site/seo.js';
	import { localePath } from '$lib/site/paths.js';
	import { longDate } from '$lib/site/format.js';
	import { htmlToText } from '$lib/site/html.js';
	import { t } from '$lib/site/i18n/index.js';
	import dict from '$lib/site/i18n/pages/info.js';

	/** @type {{ lang: string, article: any, articleLang: string, related: any[] }} */
	export let data;

	const MAP_PERMALINKS = ['tankstellen-in-kuba', 'gasolineras-en-cuba', 'cuba-gas-stations-map'];

	$: lang = data.lang ?? 'es';
	$: page = dict[lang] ?? dict.es;
	$: tr = (key) => page[key] ?? dict.es[key] ?? key;
	$: article = data.article;
	$: related = data.related ?? [];

	$: plainText = article ? htmlToText(article.content) : '';
	$: readingMinutes = Math.max(1, Math.round(plainText.split(' ').filter(Boolean).length / 200));
	$: readingText = tr('article.reading_time').replaceAll('{minutes}', String(readingMinutes));
	$: description = plainText
		? `${plainText.slice(0, 180).trimEnd()}${plainText.length > 180 ? '…' : ''}`
		: tr('seo.description');
	$: labels = article?.labels
		? String(article.labels)
				.split(',')
				.map((label) => label.trim())
				.filter(Boolean)
		: [];
	$: showMap = article ? MAP_PERMALINKS.includes(article.permalink) : false;
	$: articlePath = (permalink) => localePath(lang, `/info/${encodeURIComponent(permalink)}`);
	$: canonicalUrl = article
		? `${SITE_ORIGIN}/${lang}/info/${encodeURIComponent(article.permalink)}`
		: `${SITE_ORIGIN}/${lang}/info`;
	$: ogImage = article?.media || '/og-image.jpg';
	$: jsonLd = article
		? [
				breadcrumbLd([
					{ name: t(lang, 'nav.home'), url: localePath(lang) },
					{ name: tr('hero.eyebrow'), url: localePath(lang, '/info') },
					{ name: article.title, url: canonicalUrl }
				]),
				{
					'@context': 'https://schema.org',
					'@type': 'BlogPosting',
					headline: article.title,
					description,
					image: [absoluteUrl(ogImage)],
					datePublished: article.created_at,
					dateModified: article.created_at,
					inLanguage: lang,
					mainEntityOfPage: canonicalUrl,
					author: { '@type': 'Organization', name: 'Rent a Car Cuba' },
					publisher: {
						'@type': 'Organization',
						name: 'Rent a Car Cuba',
						logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/logo_full.png` }
					}
				}
			]
		: [];
</script>

<Seo
	title={article ? `${article.title} | Rent a Car Cuba` : tr('article.notfound.title')}
	{description}
	image={ogImage}
	imageAlt={article?.title ?? ''}
	type="article"
	publishedTime={article?.created_at ?? ''}
	noindex={!article}
	{jsonLd}
/>

{#if !article}
	<!-- Artículo inexistente -->
	<section class="site-container py-16 sm:py-24">
		<div class="site-card mx-auto max-w-xl px-6 py-12 text-center">
			<div
				class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--site-primary)]/10 text-[var(--site-primary)]"
			>
				<Icon icon="mdi:file-document-outline" class="text-2xl" />
			</div>
			<h1 class="site-h2 mt-4">{tr('article.notfound.title')}</h1>
			<p class="mt-2 text-sm leading-relaxed text-[var(--site-ink-soft)]">
				{tr('article.notfound.text')}
			</p>
			<div class="mt-6 flex flex-wrap justify-center gap-3">
				<Button href={localePath(lang, '/info')} variant="primary" icon="mdi:arrow-left" iconPosition="left">
					{tr('article.back')}
				</Button>
				<Button href={localePath(lang, '/rental')} variant="outline">
					{tr('list.cta.button')}
				</Button>
			</div>
		</div>
	</section>
{:else}
	<!-- Cabecera del artículo -->
	<section class="border-b border-[var(--site-line)] bg-[var(--site-sand)]">
		<div class="site-container py-10 sm:py-14">
			<a
				href={localePath(lang, '/info')}
				class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--site-primary)] transition hover:opacity-80"
			>
				<Icon icon="mdi:arrow-left" class="text-base" />
				{tr('article.back')}
			</a>

			<h1 class="site-h1 mt-4 max-w-4xl">{article.title}</h1>

			<div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--site-ink-soft)]">
				{#if article.author}
					<span class="inline-flex items-center gap-1.5">
						<Icon icon="mdi:account-outline" class="text-base" />
						{article.author}
					</span>
				{/if}
				{#if article.created_at}
					<span class="inline-flex items-center gap-1.5">
						<Icon icon="mdi:calendar-blank-outline" class="text-base" />
						<time datetime={article.created_at}>{longDate(article.created_at, lang)}</time>
					</span>
				{/if}
				<span class="inline-flex items-center gap-1.5">
					<Icon icon="mdi:clock-outline" class="text-base" />
					{readingText}
				</span>
			</div>
		</div>
	</section>

	{#if data.articleLang !== lang}
		<div class="site-container pt-8">
			<div class="max-w-3xl"><Alert tone="info">{tr('article.fallback.notice')}</Alert></div>
		</div>
	{/if}

	{#if article.media}
		<figure class="site-container pt-8">
			<img
				src={article.media}
				alt={article.title}
				class="aspect-[16/9] w-full rounded-3xl border border-[var(--site-line)] object-cover"
				loading="eager"
			/>
		</figure>
	{/if}

	<!-- Cuerpo y metadatos -->
	<section class="site-container py-10 sm:py-14">
		<div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_290px] lg:items-start">
			<article class="site-prose max-w-none [&_a]:break-words [&_h1]:mt-8 [&_h1]:text-2xl [&_h1]:font-extrabold [&_h1]:text-[var(--site-ink)] [&_h4]:mt-6 [&_h4]:font-bold [&_h4]:text-[var(--site-ink)] [&_table]:w-full [&_td]:border [&_td]:border-[var(--site-line)] [&_td]:p-2 [&_th]:border [&_th]:border-[var(--site-line)] [&_th]:p-2">
				{@html article.content}
			</article>

			<aside class="space-y-4 lg:sticky lg:top-24">
				<div class="site-card p-5">
					{#if article.author}
						<p class="site-eyebrow">{tr('article.author')}</p>
						<p class="mt-1 break-all text-sm font-semibold text-[var(--site-ink)]">{article.author}</p>
					{/if}
					{#if article.created_at}
						<p class="site-eyebrow mt-4">{tr('article.published')}</p>
						<p class="mt-1 text-sm text-[var(--site-ink-soft)]">{longDate(article.created_at, lang)}</p>
					{/if}
					<p class="site-eyebrow mt-4">{tr('article.reading')}</p>
					<p class="mt-1 text-sm text-[var(--site-ink-soft)]">{readingText}</p>

					{#if labels.length}
						<p class="site-eyebrow mt-4">{tr('article.labels')}</p>
						<div class="mt-2 flex flex-wrap gap-1.5">
							{#each labels as label (label)}<span class="site-chip">{label}</span>{/each}
						</div>
					{/if}
				</div>

				{#if showMap}
					<div class="site-panel">
						<p class="text-sm font-bold text-[var(--site-ink)]">{t(lang, 'nav.map')}</p>
						<a
							href={localePath(lang, '/map')}
							class="site-btn-primary site-btn-sm mt-3 w-full"
						>
							<Icon icon="mdi:map-marker-path" class="text-base" />
							{t(lang, 'nav.map')}
						</a>
					</div>
				{/if}

				<div class="site-panel">
					<p class="text-sm font-bold text-[var(--site-ink)]">{tr('article.share.title')}</p>
					<p class="mt-1 text-xs leading-relaxed text-[var(--site-ink-soft)]">
						{tr('article.share.text')}
					</p>
					<a href={localePath(lang, '/rental')} class="site-btn-primary site-btn-sm mt-3 w-full">
						<Icon icon="mdi:car-side" class="text-base" />
						{tr('article.share.button')}
					</a>
				</div>
			</aside>
		</div>
	</section>

	<!-- Relacionados -->
	{#if related.length}
		<section class="border-t border-[var(--site-line)] bg-[var(--site-sand)] py-14">
			<div class="site-container">
				<div class="flex flex-wrap items-end justify-between gap-3">
					<h2 class="site-h2">{tr('article.related')}</h2>
					<a
						href={localePath(lang, '/info')}
						class="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-primary)] hover:underline"
					>
						{tr('article.related_all')}
						<Icon icon="mdi:arrow-right" class="text-base" />
					</a>
				</div>

				<div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each related as item (item.permalink)}
						<a
							href={articlePath(item.permalink)}
							class="site-card site-card-hover group flex h-full flex-col overflow-hidden"
						>
							{#if item.media}
								<div class="aspect-video overflow-hidden bg-[var(--site-sand)]">
									<img
										src={item.media}
										alt={item.title}
										class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
										loading="lazy"
									/>
								</div>
							{/if}
							<div class="flex flex-1 flex-col p-5">
								<time class="text-[11px] font-medium text-[var(--site-ink-soft)]" datetime={item.created_at}>
									{longDate(item.created_at, lang)}
								</time>
								<h3 class="site-h3 mt-1.5">{item.title}</h3>
								<span class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-primary)]">
									{tr('card.read')}
									<Icon icon="mdi:arrow-right" class="text-base" />
								</span>
							</div>
						</a>
					{/each}
				</div>
			</div>
		</section>
	{/if}
{/if}
