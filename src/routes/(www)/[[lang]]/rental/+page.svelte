<script>
	import Seo from '$lib/site/components/Seo.svelte';
	/** Resultados de búsqueda: resumen de la búsqueda + rejilla de coches. */
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { longDate, money, rentalDays } from '$lib/site/format.js';
	import { rentalPath } from '$lib/site/paths.js';
	import { carItem, track, trackViewItemList } from '$lib/site/analytics.js';
	import SearchBar from '$lib/site/components/SearchBar.svelte';
	import CarCard from '$lib/site/components/CarCard.svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import Button from '$lib/site/components/Button.svelte';

	/** @type {{ lang: string, search: any, days: number, cars: any[], error: string|null, total: number }} */
	export let data;

	$: tr = (key, vars) => t(data.lang, key, vars);
	$: search = data.search;
	$: nights = rentalDays(search.from, search.to, search.ptime, search.dtime);

	// GA4: búsqueda + resultados del listado (solo tras el consentimiento).
	onMount(() => {
		track('search', {
			search_type: 'car_rental',
			pickup_date: search.from,
			return_date: search.to,
			pickup_location: data.pickupName,
			dropoff_location: data.dropoffName,
			rental_days: nights,
			result_count: data.cars.length,
			language: data.lang
		});

		if (!data.cars.length) return;
		trackViewItemList({
			listId: 'cars',
			listName: t(data.lang, 'results.title'),
			items: data.cars.map((car, index) => carItem(car, index)),
			lang: data.lang
		});
	});

	let editing = false;
</script>

<Seo
	title={`${tr('seo.cars.title')} — Rent a Car Cuba`}
	description={tr('seo.cars.description')}
/>

<div class="border-b border-[var(--site-line)] bg-[var(--site-sand)]">
	<div class="site-container py-8 sm:py-10">
		<div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
			<div>
				<p class="site-eyebrow">{tr('results.title')}</p>
				<h1 class="site-h1 mt-2">{tr('results.title')}</h1>
				<p class="mt-2 max-w-2xl text-sm text-[var(--site-ink-soft)] sm:text-base">
					{tr('results.subtitle', {
						days: nights,
						from: longDate(search.from, data.lang),
						to: longDate(search.to, data.lang)
					})}
				</p>
			</div>

			<Button variant="outline" icon="mdi:tune-variant" on:click={() => (editing = !editing)}>
				{tr('results.modify')}
			</Button>
		</div>

		<div class="mt-4 flex flex-wrap items-center gap-2">
			<span class="site-chip">
				<Icon icon="mdi:map-marker-outline" class="text-base text-[var(--site-primary)]" />
				{data.pickupName}
			</span>
			{#if !data.samePlace}
				<span class="site-chip">
					<Icon icon="mdi:map-marker-check-outline" class="text-base text-[var(--site-primary)]" />
					{data.dropoffName}
				</span>
			{/if}
			<span class="site-chip">
				<Icon icon="mdi:calendar-arrow-right" class="text-base text-[var(--site-primary)]" />
				{longDate(search.from, data.lang)}
			</span>
			<span class="site-chip">
				<Icon icon="mdi:calendar-arrow-left" class="text-base text-[var(--site-primary)]" />
				{longDate(search.to, data.lang)}
			</span>
			<span class="site-chip">
				<Icon icon="mdi:clock-outline" class="text-base text-[var(--site-primary)]" />
				{nights} {tr('results.days')}
			</span>
		</div>

		{#if editing}
			<div class="mt-5">
				<SearchBar
					lang={data.lang}
					variant="inline"
					from={search.from}
					to={search.to}
					ptime={search.ptime}
					dtime={search.dtime}
					pickup={search.pickup}
					dropoff={data.samePlace ? search.pickup : search.dropoff}
					localities={data.localities}
				/>
			</div>
		{/if}
	</div>
</div>

<section class="site-container py-10 sm:py-12">
	{#if data.error}
		<Alert tone="error">
			<strong class="block">{tr('results.errors.title')}</strong>
			{tr('results.errors.text')}
		</Alert>
	{:else if data.cars.length === 0}
		<div class="site-card mx-auto max-w-xl px-6 py-14 text-center">
			<Icon icon="mdi:car-off" class="mx-auto text-5xl text-[var(--site-ink-soft)]/40" />
			<h2 class="site-h2 mt-4">{tr('results.empty.title')}</h2>
			<p class="mt-2 text-sm text-[var(--site-ink-soft)]">{tr('results.empty.text')}</p>
			<div class="mt-6 flex justify-center">
				<Button href={rentalPath(data.lang)} icon="mdi:magnify">
					{tr('results.modify')}
				</Button>
			</div>
		</div>
	{:else}
		<div class="mb-5 flex items-center justify-between">
			<p class="text-sm font-semibold text-[var(--site-ink-soft)]">
				{tr('results.count', { count: data.cars.length })}
			</p>
		</div>

		<div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
			{#each data.cars as car, index (car.slug)}
				<CarCard
					{car}
					lang={data.lang}
					from={search.from}
					to={search.to}
					pickup={search.pickup}
					dropoff={search.dropoff}
					ptime={search.ptime}
					dtime={search.dtime}
					days={nights}
					listId="cars"
					listName={tr('results.title')}
					{index}
				/>
			{/each}
		</div>
	{/if}
</section>
