<script>
	/**
	 * Detalle del coche, con panel de reserva editable (fechas y puntos de
	 * recogida) al estilo del catálogo de DigiTour.
	 */
	import Icon from '@iconify/svelte';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { longDate, money, imageUrl, rentalDays } from '$lib/site/format.js';
	import { findLocality, localityOptions } from '$lib/site/localities.js';
	import { EXTRAS } from '$lib/site/extras.js';
	import { bookingPath, localePath, rentalPath, carPath } from '$lib/site/paths.js';
	import { carItem, trackViewItem } from '$lib/site/analytics.js';
	import Button from '$lib/site/components/Button.svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import Seo from '$lib/site/components/Seo.svelte';
	import { BRAND } from '$lib/site/site.js';
	import { SITE_ORIGIN, absoluteUrl, breadcrumbLd } from '$lib/site/seo.js';
	import Combobox from '$lib/site/components/Combobox.svelte';
	import DateRange from '$lib/site/components/DateRange.svelte';
	import TimeSelect from '$lib/site/components/TimeSelect.svelte';
	import Toggle from '$lib/site/components/Toggle.svelte';
	import { earliestPickupDate } from '$lib/site/booking-lead.js';

	/** @type {{ lang: string, slug: string, localities: any[], search: any, samePlace: boolean, days: number, product: any, quote: any, rates: any[], leadDays: number }} */
	export let data;

	$: tr = (key, vars) => t(lang, key, vars);
	$: lang = data.lang;
	$: currency = data.quote?.currency ?? data.product?.currency ?? 'USD';
	$: available = data.quote?.available !== false;
	$: earliestPickup = earliestPickupDate(data.leadDays ?? 7);
	$: perDay = data.quote?.perUnitMin ?? data.product?.price ?? null;
	$: total = data.quote?.total ?? null;
	$: description = `${data.product.title}${data.product.subtitle ? ` · ${data.product.subtitle}` : ''} — ${money(perDay, currency)} ${tr('results.per_day')}`;
	$: canonicalUrl = `${SITE_ORIGIN}/${lang}/rental/${encodeURIComponent(data.slug)}`;
	$: ogImage = imageUrl(data.product.image, 1200, 630) || '/og-image.jpg';
	$: jsonLd = [
		breadcrumbLd([
			{ name: tr('nav.home'), url: localePath(lang) },
			{ name: tr('nav.cars'), url: localePath(lang, '/rental') },
			{ name: data.product.title, url: canonicalUrl }
		]),
		{
			'@context': 'https://schema.org',
			'@type': 'Product',
			name: data.product.title,
			description,
			image: [absoluteUrl(ogImage)],
			sku: data.slug,
			brand: { '@type': 'Brand', name: BRAND.name },
			...(available && perDay
				? {
						offers: {
							'@type': 'Offer',
							url: canonicalUrl,
							price: Number(perDay),
							priceCurrency: currency,
							availability: 'https://schema.org/InStock',
							priceSpecification: {
								'@type': 'UnitPriceSpecification',
								price: Number(perDay),
								priceCurrency: currency,
								unitCode: 'DAY',
								unitText: 'per day'
							}
						}
					}
				: {})
		}
	];

	// GA4: ficha del coche como view_item (solo se envía tras el consentimiento).
	onMount(() => {
		trackViewItem({
			item: carItem({ ...data.product, quote: data.quote }),
			value: total,
			currency,
			days: data.days,
			lang,
			extra: {
				pickup_date: data.search.from,
				return_date: data.search.to,
				pickup_location: data.pickupName,
				dropoff_location: data.dropoffName
			}
		});
	});

	// Estado editable del panel: se inicializa con la búsqueda que llega.
	let from = data.search.from;
	let to = data.search.to;
	let pickup = data.search.pickup;
	let dropoff = data.search.dropoff;
	let pickupTime = data.search.ptime || '10:00';
	let dropoffTime = data.search.dtime || '10:00';
	/** La devolución en otro sitio es opcional: se muestra al activarla. */
	let differentLocation = !data.samePlace;

	$: pickupOptions = localityOptions(data.localities, lang, 'pickup');
	$: dropoffOptions = localityOptions(data.localities, lang, 'dropoff');
	$: pickupLocation = findLocality(data.localities, pickup);
	$: dropoffLocation = findLocality(data.localities, dropoff);
	$: panelDays = from && to ? rentalDays(from, to, pickupTime, dropoffTime) : data.days;
	/**
	 * Solo se enseña una tarifa: la más barata que cubre el rango pedido. La API
	 * devuelve todas las que aplican (por código y tramo de días) y el total ya
	 * viene cotizado por ella, así que aquí solo se elige la mejor.
	 */
	$: bestRate =
		[...data.rates].sort((a, b) => {
			const totalA = a.total ?? (a.perDay ?? 0) * panelDays;
			const totalB = b.total ?? (b.perDay ?? 0) * panelDays;
			return totalA - totalB;
		})[0] ?? null;
	$: rate = bestRate;
	$: if (!differentLocation && dropoff !== pickup) dropoff = pickup;
	$: dirty =
		from !== data.search.from ||
		to !== data.search.to ||
		pickup !== data.search.pickup ||
		dropoff !== data.search.dropoff ||
		pickupTime !== (data.search.ptime || '10:00') ||
		dropoffTime !== (data.search.dtime || '10:00');
	$: bookingHref = bookingPath(lang, {
		slug: data.slug,
		from,
		to,
		pickup,
		dropoff,
		ptime: pickupTime,
		dtime: dropoffTime
	});

	const TIME_OPTIONS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map(
		(time) => ({ value: time, label: time })
	);

	const included = ['car.included.1', 'car.included.2', 'car.included.3', 'car.included.4'];
	const conditions = [
		'car.terms.insurance',
		'car.terms.age',
		'car.terms.fuel',
		'car.terms.oneway',
		'car.terms.license'
	];

	/** Vuelve a pedir el precio con las fechas, las horas y los puntos elegidos. */
	function refreshPrice() {
		goto(
			carPath(lang, data.slug, {
				from,
				to,
				pickup,
				dropoff,
				ptime: pickupTime,
				dtime: dropoffTime
			}),
			{
				keepFocus: true,
				noScroll: true,
				replaceState: true
			}
		);
	}
</script>

<Seo
	title={`${data.product.title} — Rent a Car Cuba`}
	{description}
	image={ogImage}
	type="product"
	{jsonLd}
/>

<div class="border-b border-[var(--site-line)] bg-[var(--site-sand)]/60">
	<div class="site-container py-6">
		<nav class="flex items-center gap-1.5 text-xs text-[var(--site-ink-soft)]" aria-label="Migas de pan">
			<a href={localePath(lang)} class="hover:text-[var(--site-primary)]">{tr('nav.home')}</a>
			<Icon icon="mdi:chevron-right" class="text-sm" />
			<a href={rentalPath(lang, data.search)} class="hover:text-[var(--site-primary)]">{tr('nav.cars')}</a>
			<Icon icon="mdi:chevron-right" class="text-sm" />
			<span class="truncate font-semibold text-[var(--site-ink)]">{data.product.title}</span>
		</nav>

		<div class="mt-4 flex flex-wrap items-end justify-between gap-4">
			<div>
				{#if data.product.subtitle}
					<span class="site-badge bg-white text-[var(--site-primary)] shadow-sm">
						{data.product.subtitle}
					</span>
				{/if}
				<h1 class="site-h1 mt-2">{data.product.title}</h1>
			</div>

			{#if available && perDay}
				<div class="text-right">
					<p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--site-ink-soft)]">
						{tr('results.from')}
					</p>
					<p class="text-3xl font-black leading-none text-[var(--site-primary)]">
						{money(perDay, currency)}
					</p>
					<p class="text-xs text-[var(--site-ink-soft)]">{tr('results.per_day')}</p>
				</div>
			{/if}
		</div>
	</div>
</div>

<div class="site-container py-8">
	<div class="grid gap-8 lg:grid-cols-[1.65fr_1fr] lg:items-start">
		<div class="min-w-0">
			<div class="overflow-hidden rounded-3xl bg-[var(--site-sand)] shadow-[0_30px_70px_-40px_rgba(11,31,42,0.55)]">
				{#if data.product.image}
					<img
						src={imageUrl(data.product.image, 1400, 900)}
						alt={data.product.title}
						class="aspect-[16/10] w-full object-cover"
					/>
				{:else}
					<div class="flex aspect-[16/10] items-center justify-center">
						<Icon icon="mdi:car-side" class="text-6xl text-[var(--site-ink-soft)]/30" />
					</div>
				{/if}
			</div>

			{#if !available}
				<div class="mt-5">
					<Alert tone="warning">{data.quote?.reason || tr('results.unavailable')}</Alert>
				</div>
			{/if}

			<!-- Tarifa aplicada -->
			<section class="mt-10">
				<p class="site-eyebrow">01</p>
				<h2 class="site-h2 mt-1">{tr('car.rate.applied')}</h2>
				<p class="mt-1 text-sm text-[var(--site-ink-soft)]">{tr('car.rates.subtitle')}</p>

				{#if bestRate}
					<div
						class="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--site-line)] bg-white p-5"
					>
						<div class="flex min-w-0 items-center gap-3">
							<span
								class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--site-primary)]/10 text-[var(--site-primary)]"
							>
								<Icon icon="mdi:tag-outline" class="text-xl" />
							</span>
							<div class="min-w-0">
								<p class="flex flex-wrap items-center gap-2 text-sm font-bold">
									<span class="truncate">{tr('car.rate.code')} {bestRate.code}</span>
									<span
										class="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700"
									>
										{tr('car.rate.best')}
									</span>
								</p>
								<p class="mt-0.5 text-xs leading-relaxed text-[var(--site-ink-soft)]">
									{#if bestRate.periodName}{bestRate.periodName} · {/if}{tr('car.summary.minmax', {
										min: bestRate.minDays,
										max: bestRate.maxDays
									})}
								</p>
							</div>
						</div>

						<div class="shrink-0 text-right">
							<p class="text-xl font-extrabold leading-none text-[var(--site-primary)]">
								{money(bestRate.perDay, bestRate.currency)}
							</p>
							<p class="text-[11px] text-[var(--site-ink-soft)]">{tr('results.per_day')}</p>
							{#if bestRate.total}
								<p class="mt-1 text-xs font-semibold text-[var(--site-ink)]">
									{tr('car.rate.total')}: {money(bestRate.total, bestRate.currency)}
								</p>
							{/if}
						</div>
					</div>
				{:else}
					<div class="mt-4"><Alert tone="info">{tr('results.unavailable')}</Alert></div>
				{/if}
			</section>

			<!-- Incluido -->
			<section class="mt-10">
				<p class="site-eyebrow">02</p>
				<h2 class="site-h2 mt-1">{tr('car.included.title')}</h2>
				<ul class="mt-4 grid gap-3 sm:grid-cols-2">
					{#each included as key (key)}
						<li class="flex items-start gap-2 rounded-2xl bg-[var(--site-sand)]/70 p-3.5 text-sm text-[var(--site-ink)]">
							<Icon icon="mdi:check-circle" class="mt-0.5 shrink-0 text-base text-emerald-600" />
							{tr(key)}
						</li>
					{/each}
				</ul>
			</section>

			<!-- Servicios adicionales -->
			<section class="mt-10">
				<p class="site-eyebrow">03</p>
				<h2 class="site-h2 mt-1">{tr('booking.section.extras')}</h2>
				<p class="mt-1 text-sm text-[var(--site-ink-soft)]">{tr('booking.extras.note')}</p>
				<div class="mt-4 grid gap-3 sm:grid-cols-2">
					{#each EXTRAS as extra (extra.code)}
						<div class="flex items-start justify-between gap-3 rounded-2xl border border-[var(--site-line)] p-4">
							<div class="flex min-w-0 items-start gap-3">
								<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--site-primary)]/10 text-[var(--site-primary)]">
									<Icon icon={extra.icon} class="text-lg" />
								</span>
								<div class="min-w-0">
									<p class="text-sm font-semibold">{extra.label[lang] ?? extra.label.es}</p>
									<p class="mt-0.5 line-clamp-3 text-xs leading-relaxed text-[var(--site-ink-soft)]">
										{extra.hint[lang] ?? extra.hint.es}
									</p>
								</div>
							</div>
							<span class="shrink-0 text-right text-xs font-bold text-[var(--site-primary)]">
								{#if extra.price === 0}
									{tr('car.extras.free')}
								{:else}
									{money(extra.price, currency)}
									<span class="block text-[10px] font-medium text-[var(--site-ink-soft)]">
										{extra.unit === 'day' ? tr('car.extras.per_day') : tr('car.extras.per_booking')}
									</span>
								{/if}
							</span>
						</div>
					{/each}
				</div>
			</section>

			<!-- Condiciones -->
			<section class="mt-10">
				<p class="site-eyebrow">04</p>
				<h2 class="site-h2 mt-1">{tr('car.terms.title')}</h2>
				<div class="mt-4 divide-y divide-[var(--site-line)] overflow-hidden rounded-2xl border border-[var(--site-line)]">
					{#each conditions as key, index (key)}
						<details class="group bg-white" open={index === 0}>
							<summary class="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold transition hover:bg-[var(--site-sand)]/60">
								{tr(`${key}.title`)}
								<Icon icon="mdi:chevron-down" class="text-lg text-[var(--site-ink-soft)] transition group-open:rotate-180" />
							</summary>
							<p class="px-4 pb-4 text-sm leading-relaxed text-[var(--site-ink-soft)]">
								{key === 'car.terms.age'
									? tr(`${key}.text`, data.driverAge)
									: tr(`${key}.text`)}
							</p>
						</details>
					{/each}
				</div>
				<p class="mt-3 text-xs text-[var(--site-ink-soft)]">{tr('car.notes')}</p>
			</section>
		</div>

		<!-- Panel de reserva -->
		<aside class="lg:sticky lg:top-24">
			<div class="overflow-hidden rounded-3xl border border-[var(--site-line)] bg-white shadow-[0_28px_60px_-40px_rgba(11,31,42,0.6)]">
				<div class="border-b border-[var(--site-line)] bg-[var(--site-sand)]/60 px-5 py-4">
					<h2 class="text-base font-extrabold">{tr('car.summary.title')}</h2>
				</div>

				<div class="space-y-3 p-4">
					<Combobox
						name="panel-pickup"
						label={tr('search.pickup')}
						{lang}
						bind:value={pickup}
						options={pickupOptions}
						placeholder={tr('search.pickup')}
					/>

					<Toggle
						checked={differentLocation}
						label={tr('car.summary.different')}
						on:change={(event) => {
							differentLocation = event.detail;
							if (!differentLocation) dropoff = pickup;
						}}
					/>

					{#if differentLocation}
						<Combobox
							name="panel-dropoff"
							label={tr('search.dropoff')}
							{lang}
							bind:value={dropoff}
							options={dropoffOptions}
							placeholder={tr('search.dropoff')}
						/>
					{/if}

					<DateRange
						{lang}
						bind:from
						bind:to
						layout="single"
						label={tr('search.dates')}
						minDate={earliestPickup}
					/>

					<div class="grid grid-cols-2 gap-2">
						<TimeSelect
							name="pickup-time"
							label={tr('car.summary.pickup_time')}
							options={TIME_OPTIONS.map((time) => time.value)}
							bind:value={pickupTime}
						/>
						<TimeSelect
							name="dropoff-time"
							label={tr('car.summary.return_time')}
							options={TIME_OPTIONS.map((time) => time.value)}
							bind:value={dropoffTime}
						/>
					</div>

					{#if dirty}
						<button
							type="button"
							class="site-btn-outline site-btn-sm w-full"
							on:click={refreshPrice}
						>
							<Icon icon="mdi:refresh" class="text-base" />
							{tr('car.summary.refresh')}
						</button>
					{/if}

					<div class="flex items-center gap-2 rounded-xl bg-[var(--site-primary)]/5 px-3 py-2 text-xs">
						<Icon icon="mdi:calendar-range" class="shrink-0 text-base text-[var(--site-primary)]" />
						<span class="font-bold text-[var(--site-primary)]">{panelDays} {tr('results.days')}</span>
						<span class="truncate text-[var(--site-ink-soft)]">
							{longDate(from, lang)} → {longDate(to, lang)}
						</span>
					</div>

					<div class="space-y-2 rounded-2xl border border-[var(--site-line)] p-3">
						<div class="flex items-start justify-between gap-2 text-sm">
							<div class="min-w-0">
								<p class="truncate font-semibold">{data.product.title}</p>
								<p class="text-xs text-[var(--site-ink-soft)]">
									{money(perDay, currency)} × {panelDays} {tr('results.days')}{#if rate}
										· <span class="font-semibold">{rate.code}</span>
									{/if}
								</p>
								{#if rate}
									<p class="mt-0.5 text-[11px] text-[var(--site-ink-soft)]">
										{tr('car.summary.minmax', { min: rate.minDays, max: rate.maxDays })}
									</p>
								{/if}
							</div>
							<span class="shrink-0 font-bold">
								{available && total ? money(total, currency) : '—'}
							</span>
						</div>

						<div class="flex justify-between border-t border-[var(--site-line)] pt-2 text-xs">
							<span class="text-[var(--site-ink-soft)]">{tr('car.summary.avg_day')}</span>
							<span class="font-semibold">{money(perDay, currency)}</span>
						</div>

						<div class="flex items-baseline justify-between gap-2 border-t border-[var(--site-line)] pt-2">
							<span class="text-sm font-semibold">{tr('car.summary.total')}</span>
							<span class="text-2xl font-black leading-none text-[var(--site-primary)]">
								{available && total ? money(total, currency) : '—'}
							</span>
						</div>
					</div>

					{#if available}
						<Button href={bookingHref} variant="accent" size="lg" fullWidth icon="mdi:lock-outline" iconPosition="left">
							{tr('car.summary.book')} · {money(total, currency)}
						</Button>
					{:else}
						<Button href={rentalPath(lang, { from, to, pickup, dropoff, ptime: pickupTime, dtime: dropoffTime })} variant="outline" fullWidth>
							{tr('results.modify')}
						</Button>
					{/if}

					<div class="space-y-1 pt-1">
						<p class="flex items-center justify-center gap-1.5 text-[11px] font-medium text-emerald-700">
							<Icon icon="mdi:shield-check-outline" class="text-sm" />
							{tr('car.summary.not_charged')}
						</p>
						<p class="flex items-center justify-center gap-1.5 text-[10px] text-[var(--site-ink-soft)]">
							<Icon icon="mdi:lock-outline" class="text-xs" />
							{tr('car.summary.secure')}
						</p>
					</div>
				</div>
			</div>
		</aside>
	</div>
</div>
