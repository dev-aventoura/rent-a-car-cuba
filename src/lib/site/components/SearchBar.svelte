<script>
	/**
	 * Buscador de coches.
	 *
	 * Tres controles: punto de recogida, punto de devolución (con opción de
	 * devolver en el mismo sitio) y rango de fechas con easepick. Envía un GET a
	 * /{lang}/rental con `from`, `to`, `pickup` y `dropoff`, así que el resultado
	 * es compartible y cacheable.
	 */
	import Icon from '@iconify/svelte';
	import dayjs from 'dayjs';
	import { t } from '$lib/site/i18n/index.js';
	import { locationOptions } from '$lib/site/locations.js';
	import { localePath } from '$lib/site/paths.js';
	import { rentalDays } from '$lib/site/format.js';
	import Combobox from './Combobox.svelte';
	import DateRange from './DateRange.svelte';

	export let lang = 'es';
	export let from = '';
	export let to = '';
	export let pickup = 'HAV-T3';
	export let dropoff = 'HAV-T3';
	/** @type {'hero'|'inline'} */
	export let variant = 'hero';

	$: tr = (key, vars) => t(lang, key, vars);
	$: options = locationOptions(lang);
	$: days = from && to ? rentalDays(from, to) : 0;

	let samePlace = pickup === dropoff;

	// Mientras "devolver en el mismo lugar" esté marcado, la devolución sigue a
	// la recogida; al desmarcarlo, el usuario puede cambiarla por separado.
	$: if (samePlace && dropoff !== pickup) dropoff = pickup;

	function toggleSame(event) {
		samePlace = event.currentTarget.checked;
		if (samePlace) dropoff = pickup;
	}
</script>

<form
	method="GET"
	action={localePath(lang, '/rental')}
	class={variant === 'hero'
		? 'rounded-3xl border border-white/50 bg-white/95 p-3 shadow-[0_30px_70px_-30px_rgba(4,18,27,0.7)] backdrop-blur sm:p-4'
		: 'site-card p-4 sm:p-5'}
>
	<div class="grid gap-2 lg:grid-cols-[1.05fr_1.05fr_1.5fr_auto] lg:items-end">
		<div class="rounded-2xl bg-[var(--site-sand)]/60 p-2">
			<Combobox
				name="pickup"
				label={tr('search.pickup')}
				{lang}
				bind:value={pickup}
				options={options}
				placeholder={tr('search.pickup')}
			/>
		</div>

		<div class="rounded-2xl bg-[var(--site-sand)]/60 p-2">
			<Combobox
				name="dropoff"
				label={tr('search.dropoff')}
				{lang}
				bind:value={dropoff}
				options={options}
				placeholder={tr('search.dropoff')}
				disabled={samePlace}
			/>
		</div>

		<div class="rounded-2xl bg-[var(--site-sand)]/60 p-2">
			<DateRange
				{lang}
				bind:from
				bind:to
				labelFrom={tr('search.from')}
				labelTo={tr('search.to')}
			/>
		</div>

		<button type="submit" class="site-btn-primary h-[58px] w-full px-6 lg:w-auto">
			<Icon icon="mdi:magnify" class="text-xl" />
			{tr('search.submit')}
		</button>
	</div>

	<div class="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1">
		<label class="flex cursor-pointer items-center gap-2 text-[11px] font-medium text-[var(--site-ink-soft)]">
			<input
				type="checkbox"
				class="h-3.5 w-3.5 rounded border-slate-300 text-[var(--site-primary)] focus:ring-[var(--site-primary)]"
				checked={samePlace}
				on:change={toggleSame}
			/>
			{tr('search.same')}
		</label>

		{#if days > 0}
			<span class="flex items-center gap-1 text-[11px] font-semibold text-[var(--site-primary)]">
				<Icon icon="mdi:calendar-check-outline" class="text-sm" />
				{days} {tr('results.days')}
			</span>
		{/if}

		{#if variant === 'hero'}
			<span class="ml-auto hidden items-center gap-1.5 text-[11px] text-[var(--site-ink-soft)] sm:flex">
				<Icon icon="mdi:shield-check-outline" class="text-sm text-emerald-600" />
				{tr('search.note')}
			</span>
		{/if}
	</div>
</form>
