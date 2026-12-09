<script>
	/** Tarjeta de coche del listado y de la portada. */
	import Icon from '@iconify/svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { carPath } from '$lib/site/paths.js';
	import { carItem, trackSelectItem } from '$lib/site/analytics.js';
	import { money, imageUrl } from '$lib/site/format.js';

	export let car;
	export let lang = 'es';
	export let from = '';
	export let to = '';
	export let pickup = '';
	export let dropoff = '';
	export let ptime = '';
	export let dtime = '';
	export let days = 1;
	/** Listado al que pertenece la tarjeta (GA4 `select_item`). */
	export let listId = 'cars';
	export let listName = '';
	export let index = 0;

	$: tr = (key, vars) => t(lang, key, vars);
	$: available = car?.quote?.available !== false;
	$: price = car?.quote?.perUnitMin ?? car?.price ?? null;
	$: total = car?.quote?.total ?? null;
	$: symbol = car?.quote?.currency ?? car?.currency ?? 'USD';
	$: href = carPath(lang, car.slug, { from, to, pickup, dropoff, ptime, dtime });

	/** Abrir la ficha desde el listado (evento de ecommerce de GA4). */
	function trackOpen() {
		trackSelectItem({
			listId,
			listName: listName || listId,
			item: carItem(car, index),
			index,
			lang
		});
	}
</script>

<article
	class="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--site-line)] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-32px_rgba(11,31,42,0.45)]"
>
	<a href={href} class="relative block aspect-[16/9] overflow-hidden bg-[var(--site-sand)]" on:click={trackOpen}>
		{#if car.image}
			<img
				src={imageUrl(car.image, 720, 405)}
				alt={car.title}
				loading="lazy"
				class="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
			/>
		{:else}
			<div class="flex h-full items-center justify-center text-[var(--site-ink-soft)]">
				<Icon icon="mdi:car-side" class="text-5xl opacity-40" />
			</div>
		{/if}

		<div class="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>

		{#if car.supplier}
			<span class="site-badge absolute left-3 top-3 bg-white/95 text-[var(--site-ink)] shadow-sm">
				{car.supplier}
			</span>
		{/if}

		{#if !available}
			<span class="site-badge absolute right-3 top-3 bg-slate-900/85 text-white">
				{tr('results.unavailable')}
			</span>
		{:else if price !== null}
			<span class="absolute bottom-3 right-3 flex items-baseline gap-1 rounded-full bg-white/95 px-3 py-1.5 shadow-sm">
				<span class="text-lg font-extrabold leading-none text-[var(--site-primary)]">
					{money(price, symbol)}
				</span>
				<span class="text-[10px] font-semibold uppercase tracking-wide text-[var(--site-ink-soft)]">
					{tr('results.per_day')}
				</span>
			</span>
		{/if}
	</a>

	<div class="flex flex-1 flex-col gap-3 p-5">
		<div>
			<h3 class="site-h3 leading-snug">
				<a href={href} class="hover:text-[var(--site-primary)]" on:click={trackOpen}>{car.title}</a>
			</h3>
			{#if available && total !== null}
				<p class="mt-1 text-xs text-[var(--site-ink-soft)]">
					{tr('results.for_days', { days })} ·
					<span class="font-semibold text-[var(--site-ink)]">{money(total, symbol)}</span>
				</p>
			{/if}
		</div>

		<div class="mt-auto flex items-center justify-between gap-2 border-t border-[var(--site-line)] pt-3">
			<a
				href={href}
				class="text-xs font-semibold text-[var(--site-ink-soft)] transition hover:text-[var(--site-primary)]"
				on:click={trackOpen}
			>
				{tr('results.details')}
			</a>
			{#if available}
				<a href={href} class="site-btn-primary site-btn-sm" on:click={trackOpen}>
					{tr('results.book')}
					<Icon icon="mdi:arrow-right" class="text-base" />
				</a>
			{:else}
				<span class="text-xs text-[var(--site-ink-soft)]">{car?.quote?.reason || '—'}</span>
			{/if}
		</div>
	</div>
</article>
