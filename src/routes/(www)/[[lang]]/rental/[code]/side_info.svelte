<script>
	import * as cfg from '$config/config';
	import { _, locale } from '$language/i18n';
	import { calculate_price } from '$lib';
	import { drawer } from '$lib/store/options';
	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';
	import { Popover, Tooltip } from 'flowbite-svelte';
	import { fade } from 'svelte/transition';
	import Amenities from '../amenities.svelte';
	import LocalitySelect from './locality_select.svelte';

	export let car = false;

	let cloud = cfg.site.cloud;

	const searchFocus = (_ret = false) => {
		const el = document.getElementById(
			_ret ? 'return_loc' : 'departure_loc',
		);
		if (!el) return;
		el.blur();
		el.focus();
	};

	const has_location = (loc) => loc && loc != '' && (loc.id || loc.Code);

	const active_extras = ($rental) =>
		($rental.extras || []).filter((x) => x.active);
</script>

<!-- ─── Trip / Locations ─────────────────────────────────────── -->
<div
	class="relative flex flex-col rounded-xl border bg-white p-4 text-xs shadow-sm transition-colors duration-300
    {$rental.trip_loc_departure != '' || $rental.trip_loc_return != ''
		? 'border-custom-main/30'
		: 'border-custom-error/40'}"
>
	<div class="z-10 flex gap-2">
		<div
			class="relative flex flex-col justify-around text-2xl text-custom-main"
		>
			<div
				class="absolute left-1/2 z-0 h-1/2 w-px -translate-x-1/2 border-l-2 border-dashed border-slate-300"
			></div>
			<Icon
				icon="mdi:map-marker-outline"
				class="z-10 h-8 w-8 bg-white p-1 {$rental.trip_loc_departure !=
				''
					? ''
					: 'text-custom-error'}"
			/>
			<Icon
				icon="mdi:map-marker-outline"
				class="z-10 h-8 w-8 bg-white p-1 {$rental.trip_loc_return != ''
					? ''
					: 'text-custom-error'}"
			/>
		</div>

		<div class="flex w-full flex-col gap-3 py-1 text-slate-500">
			<!-- Departure -->
			<div class="flex flex-col gap-1">
				<span
					class="text-[11px] font-semibold uppercase tracking-wide text-slate-400"
				>
					{@html $_('global.header.travel.departure')}
				</span>
				<span
					class="relative z-20 flex flex-col text-base font-bold text-slate-900"
				>
					{#if has_location($rental.trip_loc_departure)}
						<span class="text-sm"
							>{$rental.trip_loc_departure.Name}</span
						>
						{#if $rental.trip_loc_departure?.Desc}
							{#if $rental.trip_loc_departure?.hours}
								<Icon
									icon="mdi:hours-24"
									class="absolute right-4 top-1/2 -translate-y-1/2 text-2xl text-slate-400 duration-300 cursor-pointer hover:text-custom-main"
								/>
								<Tooltip class="min-w-max" type="light">
									{@html $_(
										'global.header.travel.combobox_24hours',
									)}
								</Tooltip>
							{/if}
							<span
								class="max-w-[85%] cursor-pointer text-xs font-normal text-slate-500 duration-300 hover:text-custom-main"
							>
								{$rental.trip_loc_departure
									.Desc}{#if $rental.trip_loc_departure.Loc}, {$rental
										.trip_loc_departure.Loc}{/if}
							</span>
						{/if}
					{:else}
						<a
							href="/search"
							on:click|preventDefault={() => searchFocus(false)}
							class="hidden max-w-max border-b border-transparent text-custom-error duration-500 hover:border-b-custom-error sm:flex"
						>
							{@html $_('messages.rental.missing_location')}
						</a>
						<a
							href="/search"
							on:click|preventDefault={() =>
								($drawer.search = false)}
							class="flex text-custom-error sm:hidden"
						>
							{@html $_('messages.rental.missing_location')}
						</a>
					{/if}
				</span>
				<span class="text-sm font-semibold text-slate-700">
					{#key $locale}
						{$rental.start_date
							.locale($locale)
							.format('ddd, MMM D, YYYY')} · {$rental
							.start_date_hour.label}
					{/key}
				</span>
			</div>

			<hr class="border-dashed border-slate-200" />

			<!-- Return -->
			<div class="flex flex-col gap-1">
				<span
					class="text-[11px] font-semibold uppercase tracking-wide text-slate-400"
				>
					{@html $_('global.header.travel.return')}
				</span>
				<span
					class="relative z-20 flex flex-col text-base font-bold text-slate-900"
				>
					{#if has_location($rental.trip_loc_return)}
						<span class="text-sm"
							>{$rental.trip_loc_return.Name}</span
						>
						{#if $rental.trip_loc_return?.Desc}
							{#if $rental.trip_loc_return?.hours}
								<Icon
									icon="mdi:hours-24"
									class="absolute right-4 top-1/2 -translate-y-1/2 text-2xl text-slate-400 duration-300 cursor-pointer hover:text-custom-main"
								/>
								<Tooltip class="min-w-max" type="light">
									{@html $_(
										'global.header.travel.combobox_24hours',
									)}
								</Tooltip>
							{/if}
							<span
								class="max-w-[85%] cursor-pointer text-xs font-normal text-slate-500 duration-300 hover:text-custom-main"
							>
								{$rental.trip_loc_return
									.Desc}{#if $rental.trip_loc_return.Loc}, {$rental
										.trip_loc_return.Loc}{/if}
							</span>
						{/if}
					{:else}
						<a
							href="/search"
							on:click|preventDefault={() => searchFocus(true)}
							class="hidden max-w-max border-b border-transparent text-custom-error duration-500 hover:border-b-custom-error sm:flex"
						>
							{@html $_('messages.rental.missing_location_drop')}
						</a>
						<a
							href="/search"
							on:click|preventDefault={() =>
								($drawer.search = false)}
							class="flex text-custom-error sm:hidden"
						>
							{@html $_('messages.rental.missing_location_drop')}
						</a>
					{/if}
				</span>
				<span class="text-sm font-semibold text-slate-700">
					{#key $locale}
						{$rental.end_date
							.locale($locale)
							.format('ddd, MMM D, YYYY')} · {$rental
							.end_date_hour.label}
					{/key}
				</span>
			</div>
		</div>
	</div>

	<div
		class="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs"
	>
		<span class="flex max-w-max items-center gap-1 capitalize">
			<Icon icon="mdi:information-outline" class="text-lg text-sky-500" />
			{@html $_('rental.details.binding')}
		</span>

		<Popover
			defaultClass="py-2 px-3 w-screen sm:w-[50rem] bg-white text-sm font-light rounded-lg border border-custom-main text-slate-800"
			class="overflow-hidden border-0 !bg-transparent"
			transition={fade}
		>
			{@html $_('rental.details.binding_text')}
		</Popover>

		<span class="flex items-center gap-1 text-slate-600">
			<span>{@html $_('rental.details.rental_lenght')}:</span>
			<strong class="text-sm text-slate-900">
				{$rental.trip_length}
				{@html $_('rental.listings.days_total')}
			</strong>
			{#if $rental.trip_overtime}
				<Popover
					defaultClass="py-2 px-3 bg-amber-50 text-xs font-light rounded-lg border border-amber-300 text-amber-700 flex items-center"
					class="!z-50 min-w-max overflow-hidden border-0 !bg-transparent"
					transition={fade}
					placement="top"
				>
					<Icon icon="mdi:alert" class="mr-1 text-lg" />
					{@html $_('steps.info.return_diff')}
				</Popover>
			{/if}
		</span>
	</div>
</div>

<!-- ─── Alternative localities (pickup points) ──────────────── -->
{#if $rental.trip_loc_departure.Loc && !car}
	<div
		class="relative flex flex-col rounded-xl border border-custom-main/30 bg-white p-4 text-sm shadow-sm"
	>
		<div
			class="absolute -top-2.5 right-4 bg-white px-2 text-xs font-semibold uppercase tracking-wide text-custom-main"
		>
			{$_('global.locations.others')}
		</div>

		<div class="py-2 focus-within:z-50">
			{#key $rental.trip_loc_departure}
				<LocalitySelect
					loc={$rental.trip_loc_departure}
					target="departure"
					id={$rental.data.supplier_id}
					placeholder={$_('global.locations.others')}
				/>
			{/key}
		</div>

		{#if !$rental.round}
			<div class="py-2 focus-within:z-50">
				{#key $rental.trip_loc_return}
					<LocalitySelect
						loc={$rental.trip_loc_return}
						target="return"
						id={$rental.data.supplier_id}
						placeholder={$_('global.locations.others')}
					/>
				{/key}
			</div>
		{/if}
	</div>
{/if}

<!-- ─── Pricing ─────────────────────────────────────────────── -->
<div
	class="relative flex flex-col gap-2 rounded-xl border border-custom-main/30 bg-white p-4 text-sm shadow-sm"
>
	<div
		class="absolute -top-2.5 right-4 bg-white px-2 text-xs font-semibold uppercase tracking-wide text-custom-main"
	>
		{@html $_('rental.listings.pricing')}
	</div>

	<!-- Base rate -->
	<div
		class="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-custom-main/5"
	>
		<span class="text-slate-700"
			>{@html $_('rental.modal.price.rental_car')}</span
		>
		<div class="flex flex-col items-end">
			<span class="font-bold text-custom-main">
				{@html $rental.data.rates.symbol}{calculate_price(
					Number($rental.data.rates.value * $rental.trip_length),
				)}
			</span>
			<span class="text-[10px] text-slate-400">
				{@html $rental.data.rates.symbol}{calculate_price(
					$rental.data.rates.value,
				)}
				{@html $_('rental.listings.per_day')}
			</span>
		</div>
	</div>

	<!-- Extras -->
	{#if ($rental.age_restriction && $rental.data.rates.extras.filter((obj) => obj.name === cfg.amenities.diff_age).length > 0) || active_extras($rental).length > 0}
		<div
			class="mt-1 rounded-lg border border-custom-main/20 bg-slate-50/50 p-2"
		>
			<div
				class="mb-1 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400"
			>
				<span>Extras</span>
			</div>

			{#if $rental.age_restriction}
				{@const restriction = $rental.data.rates.extras.filter(
					(obj) => obj.name === cfg.amenities.diff_age,
				)[0]?.value}
				{#if restriction}
					<div
						class="flex items-center justify-between rounded px-2 py-1 text-xs text-amber-700 duration-300 hover:bg-amber-50"
					>
						<span class="flex items-center gap-1">
							<Icon
								icon="mdi:account-alert-outline"
								class="text-base"
							/>
							{@html $_('rental.item.drivers_age')}
							<span class="text-[10px] text-slate-400">
								({$rental.trip_length}
								{@html $_('global.days')})
							</span>
						</span>
						<span class="font-bold">
							{@html $rental.data.rates.symbol}{calculate_price(
								restriction * $rental.trip_length,
							)}
						</span>
					</div>
					<Tooltip
						placement="left"
						type="light"
						class="max-w-[500px]"
					>
						{@html $_('global.header.travel.driver_tooltip')}
					</Tooltip>
				{/if}
			{/if}

			{#each active_extras($rental) as r}
				{@const end_cost = r.daily
					? r.cost * r.amount * $rental.trip_length
					: r.cost * r.amount}
				{@const warn = [
					cfg.amenities.airport_pickup.slice(0, 2),
					'Deposit in Warranty',
				].includes(r.code)}
				<div
					class="flex items-center justify-between rounded px-2 py-1 text-xs duration-300 hover:bg-white {warn
						? 'text-amber-700'
						: 'text-slate-700'}"
				>
					<span>
						+ {r.title}
						{#if r.amount > 1}<strong>×{r.amount}</strong>{/if}
						{#if r.daily}
							<span class="text-[10px] text-slate-400"
								>({$rental.trip_length}
								{@html $_('global.days')})</span
							>
						{/if}
					</span>
					<span
						class="font-bold {warn
							? 'text-amber-700'
							: 'text-custom-main'}"
					>
						{#if !r.cost || r.cost === 0}
							{@html $_('rental.item.free')}
						{:else}
							{@html $rental.data.rates.symbol}{calculate_price(
								end_cost,
							)}
						{/if}
					</span>
				</div>
				{#if r.description}
					<Tooltip
						type="light"
						placement="left"
						class="max-w-[500px]"
					>
						{r.description}
					</Tooltip>
				{/if}
			{/each}
		</div>
	{/if}

	<!-- Total -->
	<div class="mt-2 border-t border-slate-100 pt-2">
		<div
			class="flex items-center justify-between overflow-hidden rounded-lg bg-gradient-to-r from-custom-main to-custom-secondary px-3 py-2 text-white shadow"
		>
			<span class="flex items-center gap-1 text-sm">
				<Icon icon="mdi:information-outline" class="text-lg" />
				{@html $_('global.total_price')}:
			</span>
			<span
				class="rounded bg-white px-2 py-0.5 text-lg font-extrabold tracking-tight text-custom-main"
			>
				{@html $rental.data.rates.symbol}
				{#key $rental.extras_price}
					{calculate_price(
						Number(
							$rental.data.rates.value * $rental.trip_length +
								($rental.extras_price +
									$rental.extras_price_age +
									$rental.extras_price_airport),
						),
					)}
				{/key}
			</span>
		</div>

		{#if $rental.data.rates.extras.deposit}
			<div class="mt-2 text-xs text-slate-500">
				When you pick up the rental car, a deposit of <strong
					>aprox. {@html $rental.data.rates.symbol}{$rental.data.rates
						.extras.deposit}</strong
				> will be blocked on your credit card.
			</div>
		{/if}
	</div>

	<div class="mt-1 flex flex-col gap-1.5 text-[11px] text-slate-500">
		<div>{@html $_('rental.modal.price.rental_text')}</div>
		<div>
			<strong class="text-slate-700"
				>{@html $_('rental.modal.price.important')}:</strong
			>
			{@html $_('rental.modal.price.important_text')}
		</div>
	</div>
</div>

<!-- ─── Car details ─────────────────────────────────────────── -->
{#if car}
	{@const media =
		$rental.data.media?.url ||
		`${cloud}static/media/upload/_rentals/_rentals/${$rental.data.code}.webp`}
	<div
		class="relative flex flex-col rounded-xl border border-custom-main/30 bg-white text-sm shadow-sm"
	>
		<div
			class="flex items-center justify-center rounded-t-xl bg-custom-main py-2 text-base font-bold text-white"
		>
			{@html $_('global.sections.car_details')}
		</div>

		<div class="z-10 flex items-center justify-between px-4 pt-3">
			<span class="text-slate-700">{$rental.data.type}</span>
			<!-- <span class="flex flex-col items-center">
				<img
					src="{cloud}static/media/upload/_rentals/_brands/logo_{$rental.data.vendor
						.replaceAll(' ', '_')
						.toLowerCase()}.svg"
					alt="{$rental.data.vendor} Logo"
					class="h-6 saturate-0 transition duration-300 hover:saturate-100"
				/>
				<Tooltip type="light" class="min-w-max"
					>{$rental.data.vendor}</Tooltip
				>
			</span> -->
		</div>

		<div class="z-0 flex justify-center scale-75">
			<img
				on:error={(e) => {
					e.target.src = '/rentals/missing.webp';
					e.target.style.opacity = '0.3';
				}}
				src={media}
				alt="Vehicle class"
				class="sm:max-w-96"
			/>
		</div>

		<Amenities data={$rental.data} />

		<div class="flex flex-col px-4 pb-4">
			{#if $rental.data.notes?.OCM}
				<div class="flex items-center justify-between gap-2">
					<span class="line-clamp-1 text-sm font-bold"
						>{$rental.data.notes.OCM}</span
					>
					<Tooltip type="light" class="min-w-max"
						>{$rental.data.notes.OCM}</Tooltip
					>
					<span class="flex text-xs text-slate-400"
						>{@html $_('rental.listings.similar')}</span
					>
				</div>
			{/if}

			<div class="my-3 flex flex-col items-center">
				<span class="text-2xl font-bold text-custom-main">
					{@html $rental.data.rates.symbol}{calculate_price(
						$rental.data.rates.value * $rental.trip_length,
					) || 0}
				</span>
				<span class="text-xs text-slate-400">
					{@html $rental.data.rates.symbol}{$rental.data.rates
						.value || 0}
					{@html $_('rental.listings.per_day')}
				</span>
			</div>
		</div>
	</div>
{/if}
