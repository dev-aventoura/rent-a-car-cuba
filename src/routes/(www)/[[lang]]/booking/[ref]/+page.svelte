<script>
	/** Confirmación: referencia, resumen y siguientes pasos. */
	import Icon from '@iconify/svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { longDate } from '$lib/site/format.js';
	import { localePath } from '$lib/site/paths.js';

	/** @type {{ lang: string, reference: string, booking: any, dryRun: boolean }} */
	export let data;

	$: tr = (key, vars) => t(data.lang, key, vars);
	$: booking = data.booking;
	$: steps = ['confirm.next.1', 'confirm.next.2', 'confirm.next.3'];
</script>

<svelte:head>
	<title>{tr('seo.confirm.title')} — Rent a Car Cuba</title>
	<meta name="description" content={tr('seo.confirm.description')} />
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="site-container py-12 sm:py-16">
	<div class="mx-auto max-w-3xl">
		<div class="text-center">
			<div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
				<Icon icon="mdi:check" class="text-4xl" />
			</div>
			<h1 class="site-h1 mt-5">{tr('confirm.title')}</h1>
			<p class="mx-auto mt-3 max-w-xl text-sm text-[var(--site-ink-soft)] sm:text-base">
				{tr('confirm.subtitle')}
			</p>
		</div>

		<div class="site-card mt-8 overflow-hidden">
			<div class="flex flex-col items-center justify-between gap-3 border-b border-[var(--site-line)] bg-[var(--site-sand)] px-6 py-5 sm:flex-row">
				<div>
					<p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--site-ink-soft)]">
						{tr('confirm.ref')}
					</p>
					<p class="mt-0.5 text-xl font-extrabold tracking-tight">{data.reference}</p>
				</div>
				<span class="site-badge bg-amber-100 text-amber-800">
					<Icon icon="mdi:clock-outline" class="text-sm" />
					{tr('confirm.status.pending')}
				</span>
			</div>

			<dl class="divide-y divide-[var(--site-line)]">
				{#if booking.car_type}
					<div class="flex items-center justify-between gap-4 px-6 py-4 text-sm">
						<dt class="text-[var(--site-ink-soft)]">{tr('car.overview')}</dt>
						<dd class="text-right font-semibold">
							{booking.car_type}{#if booking.vendor}<span class="block text-xs font-normal text-[var(--site-ink-soft)]">{booking.vendor}</span>{/if}
						</dd>
					</div>
				{/if}
				{#if booking.start_date}
					<div class="flex items-center justify-between gap-4 px-6 py-4 text-sm">
						<dt class="text-[var(--site-ink-soft)]">{tr('car.summary.pickup')}</dt>
						<dd class="text-right font-semibold">
							{longDate(booking.start_date, data.lang)}{#if booking.start_hour}<span class="block text-xs font-normal text-[var(--site-ink-soft)]">{booking.start_hour}</span>{/if}
							{#if booking.trip_loc_departure?.Name}
								<span class="block text-xs font-normal text-[var(--site-ink-soft)]">
									{booking.trip_loc_departure.Name}
								</span>
							{/if}
						</dd>
					</div>
				{/if}
				{#if booking.end_date}
					<div class="flex items-center justify-between gap-4 px-6 py-4 text-sm">
						<dt class="text-[var(--site-ink-soft)]">{tr('car.summary.dropoff')}</dt>
						<dd class="text-right font-semibold">
							{longDate(booking.end_date, data.lang)}{#if booking.end_hour}<span class="block text-xs font-normal text-[var(--site-ink-soft)]">{booking.end_hour}</span>{/if}
							{#if booking.trip_loc_return?.Name}
								<span class="block text-xs font-normal text-[var(--site-ink-soft)]">
									{booking.trip_loc_return.Name}
								</span>
							{/if}
						</dd>
					</div>
				{/if}
				{#if booking.trip_length}
					<div class="flex items-center justify-between gap-4 px-6 py-4 text-sm">
						<dt class="text-[var(--site-ink-soft)]">{tr('car.summary.days')}</dt>
						<dd class="text-right font-semibold">{booking.trip_length} {tr('results.days')}</dd>
					</div>
				{/if}
				{#if booking.client}
					<div class="flex items-center justify-between gap-4 px-6 py-4 text-sm">
						<dt class="text-[var(--site-ink-soft)]">{tr('booking.email')}</dt>
						<dd class="text-right font-semibold">{booking.client}</dd>
					</div>
				{/if}
			</dl>
		</div>

		{#if booking.client}
			<p class="mt-4 flex items-center justify-center gap-2 text-xs text-[var(--site-ink-soft)]">
				<Icon icon="mdi:email-check-outline" class="text-base text-emerald-600" />
				{tr('confirm.email_sent', { email: booking.client })}
			</p>
		{/if}

		<section class="site-card mt-6 p-6">
			<h2 class="site-h3">{tr('confirm.next')}</h2>
			<ol class="mt-4 space-y-4">
				{#each steps as step, index}
					<li class="flex gap-3">
						<span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--site-primary)]/10 text-xs font-bold text-[var(--site-primary)]">
							{index + 1}
						</span>
						<p class="text-sm leading-relaxed text-[var(--site-ink-soft)]">{tr(step)}</p>
					</li>
				{/each}
			</ol>
		</section>

		<div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
			<a href={localePath(data.lang)} class="site-btn-primary">{tr('confirm.home')}</a>
			<a href={localePath(data.lang, '/contact')} class="site-btn-outline">{tr('confirm.help')}</a>
		</div>
	</div>
</div>
