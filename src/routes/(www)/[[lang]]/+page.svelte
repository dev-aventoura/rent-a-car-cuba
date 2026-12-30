<script>
	/**
	 * Portada: héroe con buscador, flota destacada, garantías, pasos, opiniones
	 * y artículos.
	 */
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { localePath } from '$lib/site/paths.js';
	import { carItem, trackViewItemList } from '$lib/site/analytics.js';
	import SearchBar from '$lib/site/components/SearchBar.svelte';
	import Button from '$lib/site/components/Button.svelte';
	import CarCard from '$lib/site/components/CarCard.svelte';
	import SectionHeading from '$lib/site/components/SectionHeading.svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import { BRAND } from '$lib/site/site.js';
	import heroImage from '$assets/media/Rotes_Auto_Strand_Gepaeck.jpg';

	/** @type {{ lang: string, search: any, days: number, featured: any[], reviews: any[], articles: any[], apiError: boolean }} */
	export let data;

	$: tr = (key, vars) => t(data.lang, key, vars);
	$: search = data.search;

	// GA4: la flota destacada como listado (solo se envía tras el consentimiento).
	onMount(() => {
		if (!data.featured.length) return;
		trackViewItemList({
			listId: 'featured',
			listName: t(data.lang, 'home.fleet.title'),
			items: data.featured.map((car, index) => carItem(car, index)),
			lang: data.lang
		});
	});

	const promises = [
		{ icon: 'mdi:airplane-landing', key: 'home.hero.point1' },
		{ icon: 'mdi:shield-check-outline', key: 'home.hero.point2' },
		{ icon: 'mdi:calendar-refresh', key: 'home.hero.point3' }
	];

	const reasons = [
		{ icon: 'mdi:office-building-marker', base: 'home.why.1' },
		{ icon: 'mdi:cash-check', base: 'home.why.2' },
		{ icon: 'mdi:translate', base: 'home.why.3' },
		{ icon: 'mdi:car-wrench', base: 'home.why.4' }
	];

	const steps = ['home.steps.1', 'home.steps.2', 'home.steps.3'];
</script>

<svelte:head>
	<title>{tr('seo.home.title')}</title>
	<meta name="description" content={tr('seo.home.description')} />
</svelte:head>

<!-- Héroe -->
<section class="relative isolate overflow-hidden bg-[var(--site-ink)]">
	<img
		src={heroImage}
		alt="Coche de alquiler en una playa de Cuba"
		class="absolute inset-0 h-full w-full object-cover opacity-80"
		fetchpriority="high"
	/>
	<div class="absolute inset-0 bg-gradient-to-r from-[#04121b]/90 via-[#04121b]/65 to-[#04121b]/20"></div>

	<div class="site-container relative z-10 pb-28 pt-16 sm:pt-24 lg:pb-36">
		<div class="max-w-2xl text-white">
			<p class="site-eyebrow !text-[var(--site-gold)]">{tr('home.hero.eyebrow')}</p>
			<h1 class="site-display mt-3 text-white">{tr('home.hero.title')}</h1>
			<p class="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
				{tr('home.hero.subtitle')}
			</p>

			<ul class="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-white/90">
				{#each promises as promise (promise.key)}
					<li class="flex items-center gap-2">
						<Icon icon={promise.icon} class="text-lg text-[var(--site-gold)]" />
						{tr(promise.key)}
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>

<!-- Buscador solapado -->
<section class="relative z-20 -mt-20 sm:-mt-24">
	<div class="site-container">
		<SearchBar
			lang={data.lang}
			from={search.from}
			to={search.to}
			ptime={search.ptime}
			dtime={search.dtime}
			pickup={search.pickup}
			dropoff={search.dropoff}
			localities={data.localities}
		/>
	</div>
</section>

<!-- Flota destacada -->
<section class="site-container py-16 sm:py-20">
	<SectionHeading
		eyebrow={tr('nav.cars')}
		title={tr('home.fleet.title')}
		subtitle={tr('home.fleet.subtitle')}
	>
		<Button slot="action" href={localePath(data.lang, '/rental')} variant="outline" icon="mdi:arrow-right">
			{tr('home.fleet.all')}
		</Button>
	</SectionHeading>

	{#if data.apiError}
		<div class="mt-6"><Alert tone="warning">{tr('results.errors.text')}</Alert></div>
	{:else if data.featured.length === 0}
		<div class="mt-6"><Alert tone="info">{tr('results.empty.text')}</Alert></div>
	{:else}
		<div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.featured as car, index (car.slug)}
				<CarCard
					{car}
					lang={data.lang}
					from={search.from}
					to={search.to}
					pickup={search.pickup}
					dropoff={search.dropoff}
					ptime={search.ptime}
					dtime={search.dtime}
					days={data.days}
					listId="featured"
					listName={tr('home.fleet.title')}
					{index}
				/>
			{/each}
		</div>
	{/if}
</section>

<!-- Por qué nosotros -->
<section class="bg-[var(--site-sand)] py-16 sm:py-20">
	<div class="site-container">
		<SectionHeading
			eyebrow={BRAND.parent}
			title={tr('home.why.title')}
			subtitle={tr('home.why.subtitle')}
			align="center"
		/>

		<div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each reasons as reason (reason.base)}
				<div class="site-card h-full p-6">
					<div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--site-primary)]/10 text-[var(--site-primary)]">
						<Icon icon={reason.icon} class="text-2xl" />
					</div>
					<h3 class="site-h3 mt-4">{tr(`${reason.base}.title`)}</h3>
					<p class="mt-2 text-sm leading-relaxed text-[var(--site-ink-soft)]">
						{tr(`${reason.base}.text`)}
					</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<!-- Pasos -->
<section class="site-container py-16 sm:py-20">
	<div class="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:items-start">
		<SectionHeading eyebrow="01–03" title={tr('home.steps.title')} />
		<ol class="grid gap-4 sm:grid-cols-3">
			{#each steps as step, index (step)}
				<li class="site-card relative h-full p-6">
					<span class="text-4xl font-black text-[var(--site-primary)]/15">0{index + 1}</span>
					<h3 class="site-h3 mt-2">{tr(`${step}.title`)}</h3>
					<p class="mt-2 text-sm leading-relaxed text-[var(--site-ink-soft)]">{tr(`${step}.text`)}</p>
				</li>
			{/each}
		</ol>
	</div>
</section>

<!-- Opiniones -->
{#if data.reviews.length}
	<section class="bg-[var(--site-ink)] py-16 text-white sm:py-20">
		<div class="site-container">
			<SectionHeading
				eyebrow="★★★★★"
				title={tr('home.reviews.title')}
				subtitle={tr('home.reviews.subtitle')}
			/>

			<div class="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3">
				{#each data.reviews as review (review.id)}
					<figure class="mb-4 break-inside-avoid rounded-2xl border border-white/10 bg-white/[0.04] p-6">
						<div class="flex gap-1 text-[var(--site-gold)]">
							{#each Array(5) as _, index (index)}
								<Icon icon="mdi:star" class="text-base" />
							{/each}
						</div>
						<blockquote class="mt-4 text-sm leading-relaxed text-white/85">
							“{review.excerpt}”
						</blockquote>
						<figcaption class="mt-4 flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wide text-white/60">
							<span>{review.name}</span>
							{#if review.origin}
								<span class="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] tracking-normal text-white/50">
									{review.origin}
								</span>
							{/if}
						</figcaption>
					</figure>
				{/each}
			</div>
		</div>
	</section>
{/if}

<!-- Artículos -->
{#if data.articles.length}
	<section class="site-container py-16 sm:py-20">
		<SectionHeading
			eyebrow={tr('nav.blog')}
			title={tr('home.articles.title')}
			subtitle={tr('home.articles.subtitle')}
		>
			<Button slot="action" href={localePath(data.lang, '/info')} variant="outline" icon="mdi:arrow-right">
				{tr('home.articles.all')}
			</Button>
		</SectionHeading>

		<div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each data.articles as article (article.permalink)}
				<a
					href={localePath(data.lang, `/info/${article.permalink}`)}
					class="site-card site-card-hover flex h-full flex-col p-6"
				>
					<h3 class="site-h3">{article.title}</h3>
					<p class="mt-2 flex-1 text-sm leading-relaxed text-[var(--site-ink-soft)]">
						{article.excerpt}
					</p>
					<span class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-primary)]">
						{tr('content.read_more')}
						<Icon icon="mdi:arrow-right" class="text-base" />
					</span>
				</a>
			{/each}
		</div>
	</section>
{/if}

<!-- Llamada final -->
<section class="site-container pb-4">
	<div class="overflow-hidden rounded-3xl bg-[var(--site-primary)] px-6 py-12 text-white sm:px-12">
		<div class="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
			<div class="max-w-xl">
				<h2 class="site-h2 text-white">{tr('home.cta.title')}</h2>
				<p class="mt-2 text-sm text-white/85 sm:text-base">{tr('home.cta.text')}</p>
			</div>
			<div class="flex flex-wrap gap-3">
				<a href={localePath(data.lang, '/contact')} class="site-btn bg-white text-[var(--site-primary)] hover:bg-white/90">
					{tr('home.cta.button')}
				</a>
				<a href={BRAND.phoneHref} class="site-btn border border-white/30 text-white hover:bg-white/10">
					<Icon icon="mdi:phone-outline" class="text-lg" />
					{BRAND.phone}
				</a>
			</div>
		</div>
	</div>
</section>
