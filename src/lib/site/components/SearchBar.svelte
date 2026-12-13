<script>
	/**
	 * Buscador de coches.
	 *
	 * Estructura de "pill" segmentada: recogida, devolución (solo si se activa el
	 * interruptor) y fechas, con una barra inferior integrada para el interruptor
	 * y el aviso de precio final. Envía un GET a /{lang}/rental con `from`, `to`,
	 * `pickup` y `dropoff` (ids de localidad de la API).
	 */
	import Icon from '@iconify/svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { localityOptions } from '$lib/site/localities.js';
	import { localePath } from '$lib/site/paths.js';
	import { rentalDays } from '$lib/site/format.js';
	import { earliestPickupDate } from '$lib/site/booking-lead.js';
	import Combobox from './Combobox.svelte';
	import DateRange from './DateRange.svelte';
	import Toggle from './Toggle.svelte';

	export let lang = 'es';
	export let from = '';
	export let to = '';
	/** Hora de recogida (`HH:MM`); viaja con la búsqueda para conservarla. */
	export let ptime = '10:00';
	/** Hora de devolución (`HH:MM`); viaja con la búsqueda para conservarla. */
	export let dtime = '10:00';
	/** Id de la localidad de recogida. */
	export let pickup = '';
	/** Id de la localidad de devolución. */
	export let dropoff = '';
	/** @type {any[]} */
	export let localities = [];
	/** @type {'hero'|'inline'} */
	export let variant = 'hero';

	$: tr = (key, vars) => t(lang, key, vars);
	$: pickupOptions = localityOptions(localities, lang, 'pickup');
	$: dropoffOptions = localityOptions(localities, lang, 'dropoff');
	$: days = from && to ? rentalDays(from, to, ptime, dtime) : 0;
	$: minSearchDate = earliestPickupDate(7);

	/** La devolución solo aparece si el usuario la activa. */
	let differentDropoff = Boolean(dropoff) && dropoff !== pickup;

	$: if (!differentDropoff && dropoff !== pickup) dropoff = pickup;
	$: if (differentDropoff && !dropoff) dropoff = pickup;

	function onToggle(event) {
		differentDropoff = event.detail;
		if (!differentDropoff) dropoff = pickup;
	}
</script>

<form
	method="GET"
	action={localePath(lang, '/rental')}
	class={variant === 'hero'
		? 'rounded-[30px] border border-white/60 bg-white/95 p-1.5 shadow-[0_40px_90px_-40px_rgba(4,18,27,0.8)] backdrop-blur lg:w-fit lg:max-w-full'
		: 'site-card p-1.5 lg:w-fit lg:max-w-full'}
>
	<input type="hidden" name="ptime" value={ptime} />
	<input type="hidden" name="dtime" value={dtime} />
	<div class="flex flex-col lg:flex-row lg:items-stretch">
		<div class="min-w-0 lg:w-[420px] lg:shrink-0">
			<Combobox
				name="pickup"
				label={tr('search.pickup')}
				{lang}
				bind:value={pickup}
				options={pickupOptions}
				placeholder={tr('search.pickup')}
				variant="bare"
				icon="mdi:map-marker-outline"
			/>
		</div>

		{#if differentDropoff}
			<span class="mx-3 h-px bg-[var(--site-line)] lg:mx-0 lg:my-4 lg:h-auto lg:w-px" aria-hidden="true"></span>

			<div class="min-w-0 lg:w-[340px] lg:shrink-0">
				<Combobox
					name="dropoff"
					label={tr('search.dropoff')}
					{lang}
					bind:value={dropoff}
					options={dropoffOptions}
					placeholder={tr('search.dropoff')}
					variant="bare"
					icon="mdi:map-marker-check-outline"
				/>
			</div>
		{/if}

		<span class="mx-3 h-px bg-[var(--site-line)] lg:mx-0 lg:my-4 lg:h-auto lg:w-px" aria-hidden="true"></span>

		<div class="min-w-0 lg:w-[300px] lg:shrink-0">
			<DateRange
				{lang}
				bind:from
				bind:to
				layout="single"
				variant="bare"
				minDate={minSearchDate}
				label={tr('search.dates')}
				hint={days > 0 ? `${days} ${tr('results.days')}` : ''}
			/>
		</div>

		<div class="p-1.5 lg:flex lg:items-center lg:pl-2">
			<button
				type="submit"
				class="flex w-full items-center justify-center gap-2 rounded-[22px] bg-[var(--site-primary)] px-6 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--site-primary-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-primary)] lg:w-auto"
			>
				<Icon icon="mdi:magnify" class="text-xl" />
				{tr('search.submit')}
			</button>
		</div>
	</div>

	<div
		class="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[24px] bg-[var(--site-sand)] px-4 py-2.5"
	>
		<Toggle checked={differentDropoff} label={tr('search.different_return')} on:change={onToggle} />

		{#if variant === 'hero'}
			<span class="flex items-center gap-1.5 text-[11px] font-medium text-[var(--site-ink-soft)]">
				<Icon icon="mdi:shield-check-outline" class="text-sm text-emerald-600" />
				{tr('search.note')}
			</span>
		{/if}
	</div>
</form>
