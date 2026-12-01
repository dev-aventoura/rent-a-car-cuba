<script>
	/**
	 * Buscador de coches.
	 *
	 * Punto de recogida, punto de devolución (oculto hasta que se activa el
	 * interruptor) y un único campo de fechas que abre el calendario de rango.
	 * Envía un GET a /{lang}/rental con `from`, `to`, `pickup` y `dropoff`
	 * (ids de localidad de la API), así que el resultado es compartible.
	 */
	import Icon from '@iconify/svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { localityOptions } from '$lib/site/localities.js';
	import { localePath } from '$lib/site/paths.js';
	import { rentalDays } from '$lib/site/format.js';
	import Combobox from './Combobox.svelte';
	import DateRange from './DateRange.svelte';
	import Toggle from './Toggle.svelte';

	export let lang = 'es';
	export let from = '';
	export let to = '';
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
	$: days = from && to ? rentalDays(from, to) : 0;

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
		? 'rounded-[26px] border border-white/60 bg-white/95 p-2 shadow-[0_40px_90px_-40px_rgba(4,18,27,0.75)] backdrop-blur'
		: 'site-card p-2'}
>
	<div
		class={`grid items-stretch gap-1 lg:divide-x lg:divide-[var(--site-line)] ${
			differentDropoff ? 'lg:grid-cols-[1.1fr_1.1fr_1.35fr_auto]' : 'lg:grid-cols-[1.15fr_1.45fr_auto]'
		}`}
	>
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

		{#if differentDropoff}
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
		{/if}

		<DateRange
			{lang}
			bind:from
			bind:to
			layout="single"
			variant="bare"
			label={tr('search.dates')}
			hint={days > 0 ? `${days} ${tr('results.days')}` : ''}
		/>

		<button
			type="submit"
			class="m-1 flex items-center justify-center gap-2 rounded-2xl bg-[var(--site-primary)] px-6 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--site-primary-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-primary)]"
		>
			<Icon icon="mdi:magnify" class="text-xl" />
			{tr('search.submit')}
		</button>
	</div>

	<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pb-2 pt-1">
		<Toggle checked={differentDropoff} label={tr('search.different_return')} on:change={onToggle} />

		{#if variant === 'hero'}
			<span class="hidden items-center gap-1.5 text-[11px] text-[var(--site-ink-soft)] sm:flex">
				<Icon icon="mdi:shield-check-outline" class="text-sm text-emerald-600" />
				{tr('search.note')}
			</span>
		{/if}
	</div>
</form>
