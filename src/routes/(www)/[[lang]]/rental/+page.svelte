<script>
	import { dev } from '$app/environment';
	import { page } from '$app/stores';
	import SigninBanner from '$components/design/modules/signin_banner.svelte';

	import extract_data_rentals, {
		get_rentals,
	} from '$lib/hooks/supabase/index.js';

	import cfg from '$config/config';
	import { _ } from '$language/i18n';
	import { calculate_price } from '$lib';
	import { rental } from '$lib/store/rental';

	import Icon from '@iconify/svelte';
	import dayjs from 'dayjs';
	import CustomParseFormat from 'dayjs/plugin/customParseFormat';
	import {
		Drawer,
		Dropdown,
		DropdownDivider,
		DropdownItem,
	} from 'flowbite-svelte';
	import { beforeUpdate, onMount } from 'svelte';
	import { sineIn } from 'svelte/easing';

	import Amenities from './amenities.svelte';
	import EmptyState from './empty_state.svelte';
	import Filters from './filters.svelte';
	import RentalInfo from './rental_info.svelte';

	dayjs.extend(CustomParseFormat);

	/* ─────────── estado ─────────── */

	let loading = true;
	let loading_empty = false;
	let loading_error = false;
	let filter_loading = false;
	let filtersDrawer = true;
	let first_load = true;

	const LIST_AMOUNT_INITIAL = 10;
	const LIST_AMOUNT_INCREMENT = 10;
	let list_amount = LIST_AMOUNT_INITIAL;

	let rentals = [];
	let sort_mode = 'best';
	let sort_open = false;

	let bufferRental = {
		trip_length: null,
		trip_loc_departure: structuredClone($rental.trip_loc_departure),
		trip_loc_return: structuredClone($rental.trip_loc_return),
		start_date: structuredClone($rental.start_date),
	};

	let filters = {
		price: { min: 0, max: 150 },
		price_enforced: { min: 0, max: 0 },
		types_enforced: [],
		seats_enforced: [],
		luggage_enforced: [],

		transmission: false,
		ac: false,
		gas_type: false,
	};

	let filters_types = cfg.filter.filters_types;
	let filters_seats = cfg.filter.filters_seats;
	let filters_luggage = cfg.filter.filters_luggage;

	const cloud = cfg.site.cloud;

	const menuTransitionParams = {
		y: 320,
		duration: 200,
		easing: sineIn,
	};

	/* ─────────── helpers ─────────── */

	const track_event = (name, params = {}) => {
		if (typeof window === 'undefined') return;
		if (typeof window.gtag === 'function')
			window.gtag('event', name, params);
		else if (dev) console.log(`[gtag:${name}]`, params);
	};

	const pickup_date = () => {
		const sd = $rental.start_date;
		if (!sd) return dayjs().add(1, 'day').format('YYYY-MM-DD');
		return dayjs.isDayjs(sd)
			? sd.format('YYYY-MM-DD')
			: dayjs(sd).format('YYYY-MM-DD');
	};

	const vendor_logo = (vendor) =>
		vendor
			? `${cloud}static/media/upload/_rentals/_brands/logo_${vendor
					.replaceAll(' ', '_')
					.toLowerCase()}.svg`
			: '';

	/* ─────────── load ─────────── */

	const load_rentals = async () => {
		loading = true;
		loading_empty = false;
		loading_error = false;

		track_event('view_item_list', {
			item_list_id: 'rental_list',
			item_list_name: 'Rental Listing',
		});

		rentals = [];

		const started = performance.now();
		try {
			const result = await get_rentals(
				$rental.trip_length,
				$rental.locale.rateYoN,
				null,
				null,
				pickup_date(),
			);

			if (dev) console.log('[rental/load]', result, $rental);

			rentals = Array.isArray(result) ? result : [];
		} catch (err) {
			console.error('[rental/load]', err);
			loading_error = true;
			loading = false;
			return;
		}

		const elapsed = (performance.now() - started) / 1000;
		console.log('[rental] database access completed in', elapsed, 's');

		if (rentals.length === 0) {
			loading_empty = true;
			loading = false;
			return;
		}

		process_filters();
		sort_rentals(sort_mode);

		loading = false;
	};

	/* ─────────── filtros dinámicos ─────────── */

	const process_filters = () => {
		let min = Infinity;
		let max = 0;

		const temp_types = structuredClone(filters_types);
		const temp_seats = structuredClone(filters_seats);
		const temp_luggage = structuredClone(filters_luggage);

		const tl = Number($rental.trip_length) || 1;

		for (const e of rentals) {
			const data = extract_data_rentals(e);
			if (!data) continue;

			const price = data.rates?.value;
			if (price != null) {
				const ppd = Number(price) * tl;
				if (ppd < min) min = ppd;
				if (ppd > max) max = ppd;
			}

			const type = (data.type || '').toLowerCase();
			if (type) {
				temp_types.forEach((r) => {
					if (!r.active && r.title.toLowerCase() === type)
						r.active = true;
				});
			}

			if (data.amenities?.pax) {
				temp_seats.forEach((r) => {
					if (
						data.amenities.pax >= r.min &&
						data.amenities.pax <= r.max
					)
						r.active = true;
				});
			}

			if (data.amenities?.bags) {
				temp_luggage.forEach((r) => {
					if (
						data.amenities.bags >= r.min &&
						data.amenities.bags <= r.max
					)
						r.active = true;
				});
			}
		}

		if (!isFinite(min)) min = 0;
		if (max === 0) max = min;

		filters = {
			...filters,
			price: { min: Math.floor(min), max: Math.ceil(max) },
			price_enforced: { min: Math.floor(min), max: Math.ceil(max) },
		};
		filters_types = temp_types;
		filters_seats = temp_seats;
		filters_luggage = temp_luggage;
	};

	/* ─────────── filtrado (puro) ─────────── */

	function filtering(data, f, trip_length) {
		if (!data) return false;

		if (data.rates?.value != null) {
			const total = Number(data.rates.value) * Number(trip_length || 1);
			if (total < f.price_enforced.min || total > f.price_enforced.max)
				return false;
		}

		if (f.transmission === 'manual' && !data.amenities?.man) return false;
		if (f.transmission === 'automatic' && !data.amenities?.aut)
			return false;

		if (f.gas_type === 'gas' && !data.amenities?.gas) return false;
		if (f.gas_type === 'petrol' && !data.amenities?.ptr) return false;

		if (f.ac && !data.amenities?.ac) return false;

		if (f.types_enforced.length > 0) {
			const t = (data.type || '').toLowerCase();
			const wanted = f.types_enforced.map((x) => String(x).toLowerCase());
			if (!wanted.includes(t)) return false;
		}

		if (f.seats_enforced.length > 0) {
			const pax = data.amenities?.pax;
			if (!pax) return false;
			if (!f.seats_enforced.some((r) => pax >= r.min && pax <= r.max))
				return false;
		}

		if (f.luggage_enforced.length > 0) {
			const bags = data.amenities?.bags;
			if (!bags) return false;
			if (!f.luggage_enforced.some((r) => bags >= r.min && bags <= r.max))
				return false;
		}

		return true;
	}

	function compute_filtered(items, f, trip_length) {
		return items.filter((row) =>
			filtering(extract_data_rentals(row), f, trip_length),
		);
	}

	$: filtered_rentals = compute_filtered(
		rentals,
		filters,
		$rental.trip_length,
	);
	$: filtered_amount = filtered_rentals.length;
	$: visible_rentals = filtered_rentals.slice(0, list_amount);

	/* ─────────── ordenación ─────────── */

	function class_rank(data) {
		const m = (data.category || '').match(/(\d+(?:\.\d+)?)/);
		return m ? parseFloat(m[1]) : 0;
	}

	const sort_rentals = (type = 'best') => {
		const temp = [...rentals];

		temp.sort((a, b) => {
			const da = extract_data_rentals(a);
			const db = extract_data_rentals(b);

			if (type === 'best') {
				const ca = class_rank(da);
				const cb = class_rank(db);
				if (cb !== ca) return cb - ca;

				const ra = da.rating ?? 0;
				const rb = db.rating ?? 0;
				if (rb !== ra) return rb - ra;

				const pa = da.rates.value ?? Infinity;
				const pb = db.rates.value ?? Infinity;
				return pa - pb;
			}

			if (type === 'price_low') {
				return (
					(da.rates.value ?? Infinity) - (db.rates.value ?? Infinity)
				);
			}

			if (type === 'price_high') {
				return (
					(db.rates.value ?? Infinity) - (da.rates.value ?? Infinity)
				);
			}

			return 0;
		});

		rentals = temp;
		sort_mode = type;
		sort_open = false;
		if (dev) console.log('[rental] sort:', type);
	};

	/* ─────────── lifecycle ─────────── */

	beforeUpdate(() => {
		$rental.data = null;
	});

	onMount(() => {
		$rental.disabled = false;

		const unsub = rental.subscribe((_var) => {
			let mutate = false;

			if (_var.trip_length !== bufferRental.trip_length) {
				bufferRental.trip_length = _var.trip_length;
				mutate = true;
			}
			if (_var.trip_loc_departure !== bufferRental.trip_loc_departure) {
				bufferRental.trip_loc_departure = _var.trip_loc_departure;
				mutate = true;
			}
			if (_var.trip_loc_return !== bufferRental.trip_loc_return) {
				bufferRental.trip_loc_return = _var.trip_loc_return;
				mutate = true;
			}
			if (_var.start_date !== bufferRental.start_date) {
				bufferRental.start_date = _var.start_date;
				mutate = true;
			}

			if (
				!first_load &&
				mutate &&
				!loading &&
				$page.route.id === '/(www)/[[lang]]/rental'
			) {
				load_rentals();
			}
		});

		first_load = false;
		load_rentals();

		return unsub;
	});

	$: if (filters) {
		filter_loading = true;
		list_amount = LIST_AMOUNT_INITIAL;
		const rand = Math.floor(Math.random() * 3) + 1;
		setTimeout(() => {
			filter_loading = false;
		}, rand * 1000);
	}
</script>

<!-- ═══════════════════ HEADER ═══════════════════ -->

<header
	class="sticky top-0 -mt-5 z-30 -mx-2 flex flex-col gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md sm:mx-0 sm:flex-row sm:items-center sm:justify-between sm:rounded-t-xl"
>
	<div class="flex items-center gap-3">
		<span
			class="text-custom-main transition-opacity duration-200 {filter_loading
				? 'opacity-100'
				: 'opacity-0'}"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="1.5em"
				height="1.5em"
				viewBox="0 0 24 24"
				><g
					fill="none"
					stroke="currentColor"
					stroke-linecap="round"
					stroke-width="2"
					><path
						stroke-dasharray="60"
						stroke-dashoffset="60"
						stroke-opacity="0.3"
						d="M12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3Z"
						><animate
							fill="freeze"
							attributeName="stroke-dashoffset"
							dur="1.3s"
							values="60;0"
						/></path
					><path
						stroke-dasharray="15"
						stroke-dashoffset="15"
						d="M12 3C16.9706 3 21 7.02944 21 12"
						><animate
							fill="freeze"
							attributeName="stroke-dashoffset"
							dur="0.3s"
							values="15;0"
						/><animateTransform
							attributeName="transform"
							dur="1.5s"
							repeatCount="indefinite"
							type="rotate"
							values="0 12 12;360 12 12"
						/></path
					></g
				></svg
			>
		</span>

		{#if !loading}
			<div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
				<strong class="text-xl font-bold leading-none text-custom-main">
					{filtered_amount}
				</strong>
				<span class="text-sm text-slate-500">
					{@html $_('rental.rentals_found')}
				</span>
				{#if $rental.trip_loc_departure?.Name}
					<span class="text-sm text-slate-400">·</span>
					<span class="text-sm font-medium text-slate-700">
						{$rental.trip_loc_departure.Name}
					</span>
				{/if}
			</div>
		{:else}
			<div class="h-5 w-40 animate-pulse rounded bg-slate-200"></div>
		{/if}
	</div>

	<div class="flex items-center justify-between gap-3 sm:justify-end">
		<button
			type="button"
			on:click={() => (filtersDrawer = false)}
			class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-custom-main hover:text-custom-main sm:hidden"
		>
			<Icon icon="mdi:filter-cog-outline" class="text-lg" />
			Filters
		</button>

		<div class="flex items-center gap-2">
			<span class="hidden text-xs text-slate-500 md:inline">
				{@html $_('rental.order.message')}
			</span>
			<button
				type="button"
				on:click={() => (sort_open = !sort_open)}
				class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-custom-main hover:text-custom-main"
			>
				<span class="capitalize">{sort_mode.replace('_', ' ')}</span>
				<Icon
					icon="mdi:chevron-down"
					class="text-base transition-transform duration-200 {sort_open
						? 'rotate-180'
						: ''}"
				/>
			</button>
			<Dropdown
				bind:open={sort_open}
				class="w-[200px] overflow-hidden py-0"
				placement="bottom-end"
				classContainer="dark:bg-white dark:text-black dark:border dark:border-slate-200 overflow-hidden"
			>
				<DropdownItem
					defaultClass="font-medium py-2 px-4 text-sm {sort_mode ===
					'best'
						? 'dark:bg-slate-200 dark:font-bold'
						: 'dark:hover:bg-slate-200'}"
					on:click={() =>
						sort_mode !== 'best' && sort_rentals('best')}
				>
					{@html $_('rental.order.best')}
				</DropdownItem>
				<DropdownDivider
					divClass="my-1 h-px bg-gray-100 dark:bg-gray-200"
				/>
				<DropdownItem
					defaultClass="font-medium py-2 px-4 text-sm {sort_mode ===
					'price_low'
						? 'dark:bg-slate-200 dark:font-bold'
						: 'dark:hover:bg-slate-200'}"
					on:click={() =>
						sort_mode !== 'price_low' && sort_rentals('price_low')}
				>
					{@html $_('rental.order.price_low')}
				</DropdownItem>
				<DropdownItem
					defaultClass="font-medium py-2 px-4 text-sm {sort_mode ===
					'price_high'
						? 'dark:bg-slate-200 dark:font-bold'
						: 'dark:hover:bg-slate-200'}"
					on:click={() =>
						sort_mode !== 'price_high' &&
						sort_rentals('price_high')}
				>
					{@html $_('rental.order.price_high')}
				</DropdownItem>
			</Dropdown>
		</div>
	</div>
</header>

<!-- ═══════════════════ ERROR ═══════════════════ -->

{#if loading_error}
	<div
		class="mx-2 mt-4 flex items-center gap-3 rounded-xl border border-rose-200 border-l-4 border-l-rose-500 bg-rose-50 px-4 py-3 text-rose-600 sm:mx-0"
	>
		<Icon icon="mdi:alert-circle-outline" class="text-2xl" />
		<div class="flex flex-col">
			<span class="text-sm font-bold">
				{@html $_('error.503.title')}
			</span>
			<span class="text-xs">{@html $_('error.503.message')}</span>
		</div>
	</div>
{/if}

<!-- ═══════════════════ BODY ═══════════════════ -->

<div class="flex flex-col gap-6 py-4 sm:flex-row sm:gap-6 sm:py-6">
	<aside class="hidden shrink-0 sm:block sm:w-72 lg:w-80">
		<div class="sticky top-24">
			<Filters
				bind:filters
				bind:filters_types
				bind:filters_seats
				bind:filters_luggage
			/>
		</div>
	</aside>

	<main class="flex min-w-0 flex-1 flex-col gap-5">
		{#if loading_empty}
			<EmptyState />
		{:else if loading}
			<div class="flex flex-col gap-5">
				{#each Array(3) as _}
					<div
						class="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"
					>
						<div
							class="flex flex-col gap-4 p-5 sm:flex-row sm:items-start"
						>
							<div
								class="h-40 w-full rounded-xl bg-slate-100 sm:h-40 sm:w-60"
							></div>
							<div class="flex flex-1 flex-col gap-3">
								<div
									class="h-3 w-20 rounded bg-slate-100"
								></div>
								<div
									class="h-5 w-2/3 rounded bg-slate-100"
								></div>
								<div
									class="h-3 w-full rounded bg-slate-100"
								></div>
								<div
									class="h-3 w-5/6 rounded bg-slate-100"
								></div>
								<div
									class="mt-4 flex items-center justify-between"
								>
									<div
										class="h-8 w-24 rounded bg-slate-100"
									></div>
									<div
										class="h-9 w-32 rounded bg-slate-100"
									></div>
								</div>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<!-- Chips de filtros activos -->
			{#if filters.price.min < filters.price_enforced.min || filters.price.max > filters.price_enforced.max || filters.transmission || filters.gas_type || filters.ac}
				<div class="flex flex-wrap items-center gap-2">
					{#if filters.price.min < filters.price_enforced.min || filters.price.max > filters.price_enforced.max}
						<button
							type="button"
							on:click={() => {
								filters.price_enforced.min = filters.price.min;
								filters.price_enforced.max = filters.price.max;
							}}
							class="inline-flex items-center gap-1.5 rounded-full border border-custom-main/40 bg-custom-main/5 px-3 py-1.5 text-xs font-medium text-custom-main transition hover:bg-custom-main/10"
						>
							<Icon icon="mdi:currency-eur" class="text-sm" />
							<span>
								{$rental.locale.currency_symbol}{filters
									.price_enforced.min}
								— {$rental.locale.currency_symbol}{filters
									.price_enforced.max}
							</span>
							<Icon icon="mdi:close" class="text-sm opacity-60" />
						</button>
					{/if}

					{#if filters.transmission}
						<button
							type="button"
							on:click={() => (filters.transmission = null)}
							class="inline-flex items-center gap-1.5 rounded-full border border-custom-main/40 bg-custom-main/5 px-3 py-1.5 text-xs font-medium capitalize text-custom-main transition hover:bg-custom-main/10"
						>
							<Icon
								icon="mdi:car-shift-pattern"
								class="text-sm"
							/>
							{filters.transmission}
							<Icon icon="mdi:close" class="text-sm opacity-60" />
						</button>
					{/if}

					{#if filters.gas_type}
						<button
							type="button"
							on:click={() => (filters.gas_type = null)}
							class="inline-flex items-center gap-1.5 rounded-full border border-custom-main/40 bg-custom-main/5 px-3 py-1.5 text-xs font-medium capitalize text-custom-main transition hover:bg-custom-main/10"
						>
							<Icon icon="mdi:gas-station" class="text-sm" />
							{filters.gas_type}
							<Icon icon="mdi:close" class="text-sm opacity-60" />
						</button>
					{/if}

					{#if filters.ac}
						<button
							type="button"
							on:click={() => (filters.ac = null)}
							class="inline-flex items-center gap-1.5 rounded-full border border-custom-main/40 bg-custom-main/5 px-3 py-1.5 text-xs font-medium text-custom-main transition hover:bg-custom-main/10"
						>
							<Icon icon="mdi:air-conditioner" class="text-sm" />
							A/C
							<Icon icon="mdi:close" class="text-sm opacity-60" />
						</button>
					{/if}
				</div>
			{/if}

			<!-- Cards -->
			{#each visible_rentals as r, i (r.id)}
				{@const data = extract_data_rentals(r)}
				{@const media =
					data.media?.url ||
					`${cloud}static/media/upload/_rentals/_rentals/${data.code}.webp`}
				{@const age_blocked =
					$rental.age_restriction &&
					data.adult_from &&
					data.adult_to &&
					($rental.age > data.adult_to ||
						$rental.age < data.adult_from)}
				{@const has_price = data.rates.value != null}

				{#if i === 2}
					<SigninBanner />
				{/if}

				<article
					class="group relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:shadow-lg {age_blocked
						? 'border-rose-300 ring-1 ring-rose-200'
						: 'border-slate-200 hover:border-custom-main/40'} sm:flex-row"
				>
					<!-- ═══ COLUMNA IMAGEN ═══ -->
					<div
						class="relative flex shrink-0 items-center justify-center border-b border-slate-100 bg-slate-50/50 p-6 sm:w-64 sm:border-b-0 sm:border-r lg:w-72"
					>
						<a
							href={`/rental/${data.code}/`}
							class="flex h-full w-full items-center justify-center"
						>
							<img
								src={media}
								alt={data.name}
								class="h-32 w-auto object-contain transition-transform duration-500 group-hover:scale-105 sm:h-36"
							/>
						</a>

						{#if data.featured}
							<span
								class="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700"
							>
								<Icon icon="mdi:star" class="text-xs" />
								Featured
							</span>
						{/if}
					</div>

					<!-- ═══ COLUMNA CONTENIDO ═══ -->
					<div class="flex min-w-0 flex-1 flex-col p-5">
						<!-- Header card -->
						<div class="flex items-start justify-between gap-4">
							<div class="min-w-0">
								<div
									class="mb-2 flex flex-wrap items-center gap-2"
								>
									<span
										class="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-600"
									>
										{data.type || '—'}
									</span>
									{#if data.category}
										<span
											class="inline-flex items-center rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-500"
										>
											{data.category}
										</span>
									{/if}
									{#if data.rating != null}
										<span
											class="inline-flex items-center gap-1 rounded-md border border-amber-100 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700"
										>
											<Icon
												icon="mdi:star"
												class="text-xs"
											/>
											{data.rating.toFixed(1)}
										</span>
									{/if}
								</div>
								<a
									href={`/rental/${data.code}/`}
									class="block truncate text-lg font-bold text-slate-800 transition-colors hover:text-custom-main"
								>
									{data.notes?.OCM || data.name}
								</a>
								<span class="text-xs text-slate-500">
									{@html $_('rental.listings.similar')}
								</span>
							</div>

							<!-- {#if data.vendor}
								<Tooltip type="light" class="min-w-max">
									<img
										src={vendor_logo(data.vendor)}
										alt="{data.vendor} logo"
										class="h-7 object-contain opacity-60 transition-opacity hover:opacity-100"
									/>
								</Tooltip>
							{/if} -->
						</div>

						<!-- Amenities -->
						<div class="mt-4">
							<Amenities {data} />
						</div>

						<!-- Features grid -->
						<div class="mt-4 flex-1">
							<RentalInfo {data} border={false} code={true} />
						</div>

						<!-- Footer: precio + CTA -->
						<div
							class="mt-5 flex items-end justify-between gap-4 border-t border-slate-100 pt-4"
						>
							<div class="min-w-0">
								{#if age_blocked}
									<div
										class="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600"
									>
										<Icon
											icon="mdi:alert-circle-outline"
											class="text-base"
										/>
										{@html $_(
											'rental.agency.age_restriction',
										)
											.replace(
												'{min_age}',
												data.adult_from,
											)
											.replace(
												'{max_age}',
												data.adult_to,
											)}
									</div>
								{:else if has_price}
									<div
										class="text-2xl font-bold leading-none text-slate-900"
									>
										{@html data.rates
											.symbol}{calculate_price(
											data.rates.value *
												$rental.trip_length,
										)}
									</div>
									<div
										class="mt-1 text-xs font-medium text-slate-500"
									>
										{@html data.rates.symbol}{Math.ceil(
											data.rates.value,
										)}
										{@html $_(`rental.listings.per_day`)}
									</div>
								{:else}
									<div
										class="rounded-lg bg-custom-main/5 px-3 py-1.5 text-sm font-bold text-custom-main"
									>
										{@html $_(`rental.price.on_request`)}
									</div>
								{/if}
							</div>

							<a
								href={`/rental/${data.code}/`}
								class="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
							>
								Book now
								<Icon icon="mdi:arrow-right" class="text-lg" />
							</a>
						</div>
					</div>
				</article>
			{/each}

			<!-- Load more -->
			{#if filtered_amount > list_amount}
				<div class="flex justify-center pt-2">
					<button
						type="button"
						on:click={() => (list_amount += LIST_AMOUNT_INCREMENT)}
						class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-8 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800 hover:shadow-xl"
					>
						{@html $_('rental.more')}
						<span class="text-xs opacity-70">
							({filtered_amount - list_amount})
						</span>
					</button>
				</div>
			{/if}

			{#if filtered_amount === 0 && !loading && !loading_error}
				<EmptyState />
			{/if}
		{/if}
	</main>
</div>

<!-- ═══════════════════ DRAWER (mobile) ═══════════════════ -->

<Drawer
	placement="bottom"
	transitionType="fly"
	bind:hidden={filtersDrawer}
	transitionParams={menuTransitionParams}
	activateClickOutside={true}
	id="menuDrawer"
	bgColor="backdrop-blur-sm bg-gray-900/60 !h-[200%] !z-[60]"
	class="!z-[70] !h-[85%] !w-full !rounded-t-2xl !bg-white !px-0 !pt-0"
>
	<div class="flex flex-col">
		<div
			class="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4"
		>
			<span
				class="text-base font-bold uppercase tracking-wide text-custom-main"
			>
				Filters
			</span>
			<button
				type="button"
				on:click={() => (filtersDrawer = true)}
				class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
				aria-label="Close filters"
			>
				<Icon icon="mdi:close" class="text-xl" />
			</button>
		</div>
		<div class="overflow-y-auto px-2 pb-6">
			<Filters
				bind:filters
				bind:filters_types
				bind:filters_seats
				bind:filters_luggage
				isDrawer={true}
			/>
		</div>
	</div>
</Drawer>
