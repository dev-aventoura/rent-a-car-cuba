<script>
	import RangeSlider from 'svelte-range-slider-pips';

	import { page } from '$app/stores';
	import { _ } from '$language/i18n';
	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	export let filters_types;
	export let filters_seats;
	export let filters_luggage;
	export let filters;
	export let isDrawer = false;

	let sections = { capacity: true, options: false };

	/* ───────── helpers reactivos ───────── */

	const range_key = (item) => `${item.min}-${item.max}`;

	$: has_price_filter =
		filters.price_enforced.min !== filters.price.min ||
		filters.price_enforced.max !== filters.price.max;

	$: active_count =
		filters.types_enforced.length +
		filters.seats_enforced.length +
		filters.luggage_enforced.length +
		(filters.transmission ? 1 : 0) +
		(filters.gas_type ? 1 : 0) +
		(filters.ac ? 1 : 0) +
		(has_price_filter ? 1 : 0);

	$: visible_types = filters_types.filter((t) => t.active);
	$: visible_seats = filters_seats.filter((s) => s.active);
	$: visible_luggage = filters_luggage.filter((l) => l.active);

	/* ───────── mutaciones ───────── */

	const toggle_type = (title) => {
		const key = title.toLowerCase();
		const current = filters.types_enforced;
		const next = current.includes(key)
			? current.filter((x) => x !== key)
			: [...current, key];
		filters = { ...filters, types_enforced: next };
	};

	const toggle_range = (field, item) => {
		const prop = `${field}_enforced`;
		const key = range_key(item);
		const current = filters[prop];
		const exists = current.some((x) => x.key === key);
		const next = exists
			? current.filter((x) => x.key !== key)
			: [...current, { key, min: item.min, max: item.max }];
		filters = { ...filters, [prop]: next };
	};

	const is_range_active = (field, item) =>
		filters[`${field}_enforced`].some((x) => x.key === range_key(item));

	const set_transmission = (value) =>
		(filters = {
			...filters,
			transmission: filters.transmission === value ? false : value,
		});

	const set_gas = (value) =>
		(filters = {
			...filters,
			gas_type: filters.gas_type === value ? false : value,
		});

	const toggle_ac = () => (filters = { ...filters, ac: !filters.ac });

	const set_price_range = (min, max) =>
		(filters = {
			...filters,
			price_enforced: {
				min: Math.round(min),
				max: Math.round(max),
			},
		});

	const reset_all = () => {
		filters = {
			...filters,
			types_enforced: [],
			seats_enforced: [],
			luggage_enforced: [],
			transmission: false,
			gas_type: false,
			ac: false,
			price_enforced: { min: filters.price.min, max: filters.price.max },
		};
	};

	/* ───────── URL params ───────── */

	const apply_url_filter = () => {
		const param = $page.url.searchParams.get('filter');
		if (!param) return;
		const type = param.toLowerCase();

		const match = filters_types.find((t) => t.title.toLowerCase() === type);
		if (!match) return;

		if (!filters.types_enforced.includes(type)) {
			filters = {
				...filters,
				types_enforced: [...filters.types_enforced, type],
			};
		}
		match.active = true;
	};

	onMount(() => {
		apply_url_filter();
		const unsub = page.subscribe(() => apply_url_filter());
		return unsub;
	});
</script>

<div
	class="{isDrawer
		? ''
		: 'hidden'} w-full rounded-2xl border border-slate-200 bg-white text-xs sm:flex sm:flex-col sm:overflow-hidden"
>
	<!-- Header + reset -->
	<div
		class="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-4 py-3"
	>
		<div class="flex items-center gap-2">
			<span class="text-sm font-bold text-slate-800">Filters</span>
			{#if active_count > 0}
				<span
					class="rounded-full bg-custom-main px-2 py-0.5 text-[10px] font-bold text-white"
				>
					{active_count}
				</span>
			{/if}
		</div>
		{#if active_count > 0}
			<button
				type="button"
				on:click={reset_all}
				class="text-xs font-semibold text-custom-main hover:underline"
			>
				Clear all
			</button>
		{/if}
	</div>

	<div class="space-y-6 p-4">
		<!-- Vehicle Type -->
		{#if visible_types.length > 0}
			<div>
				<h3 class="mb-3 text-sm font-bold text-slate-800">
					{@html $_('rental.category.vehicle_type')}
				</h3>
				<div class="grid grid-cols-3 gap-2">
					{#each visible_types as a}
						{@const checked = filters.types_enforced.includes(
							a.title.toLowerCase(),
						)}
						<button
							type="button"
							on:click={() => toggle_type(a.title)}
							aria-pressed={checked}
							class="flex flex-col items-center justify-center gap-2 rounded-xl border p-3 transition-all duration-200 {checked
								? 'border-custom-main bg-custom-main/5 ring-1 ring-custom-main'
								: 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}"
						>
							<Icon
								icon={a.icon}
								class="text-2xl {checked
									? 'text-custom-main'
									: 'text-slate-500'}"
							/>
							<span
								class="text-[11px] font-medium capitalize {checked
									? 'text-custom-main'
									: 'text-slate-600'}"
							>
								{a.title.toLowerCase()}
							</span>
						</button>
					{/each}
				</div>
			</div>
		{/if}

		<hr class="border-slate-100" />

		<!-- Price Range -->
		<div>
			<h3 class="mb-3 text-sm font-bold text-slate-800">
				{@html $_('rental.category.price_range')}
			</h3>
			<RangeSlider
				min={filters.price.min ?? 0}
				max={filters.price.max ?? 150}
				range
				values={[
					filters.price_enforced.min,
					filters.price_enforced.max,
				]}
				float
				pushy
				pipstep={Math.max(
					1,
					(filters.price.max - filters.price.min) / 4,
				)}
				prefix={$rental.locale?.currency_symbol ?? ''}
				first="label"
				last="label"
				all="label"
				pips
				hoverable
				on:stop={(e) =>
					set_price_range(e.detail.values[0], e.detail.values[1])}
			/>
		</div>

		<hr class="border-slate-100" />

		<!-- Capacity accordion -->
		<div>
			<button
				type="button"
				on:click={() => (sections.capacity = !sections.capacity)}
				class="flex w-full items-center justify-between text-sm font-bold text-slate-800"
			>
				{@html $_('rental.category.capacity')}
				<Icon
					icon="mdi:chevron-down"
					class="text-xl transition-transform duration-300 {sections.capacity
						? ''
						: '-rotate-90'}"
				/>
			</button>

			<div
				class="grid transition-all duration-300 {sections.capacity
					? 'mt-4 grid-rows-[1fr]'
					: 'grid-rows-[0fr]'}"
			>
				<div class="space-y-4 overflow-hidden">
					{#if visible_seats.length > 0}
						<div>
							<span
								class="mb-2 block text-xs font-semibold text-slate-500"
							>
								{@html $_('rental.category.capacity.adult')}
							</span>
							<div class="flex flex-wrap gap-2">
								{#each visible_seats as a}
									{@const checked = is_range_active(
										'seats',
										a,
									)}
									<button
										type="button"
										on:click={() =>
											toggle_range('seats', a)}
										aria-pressed={checked}
										class="rounded-lg border px-4 py-2 text-xs font-medium transition-all {checked
											? 'border-custom-main bg-custom-main/5 text-custom-main'
											: 'border-slate-200 text-slate-600 hover:border-slate-300'}"
									>
										{a.title}
									</button>
								{/each}
							</div>
						</div>
					{/if}

					{#if visible_luggage.length > 0}
						<div>
							<span
								class="mb-2 block text-xs font-semibold text-slate-500"
							>
								{@html $_('rental.category.capacity.luggage')}
							</span>
							<div class="flex flex-wrap gap-2">
								{#each visible_luggage as a}
									{@const checked = is_range_active(
										'luggage',
										a,
									)}
									<button
										type="button"
										on:click={() =>
											toggle_range('luggage', a)}
										aria-pressed={checked}
										class="rounded-lg border px-4 py-2 text-xs font-medium transition-all {checked
											? 'border-custom-main bg-custom-main/5 text-custom-main'
											: 'border-slate-200 text-slate-600 hover:border-slate-300'}"
									>
										{a.title}
									</button>
								{/each}
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>

		<hr class="border-slate-100" />

		<!-- Options accordion -->
		<div>
			<button
				type="button"
				on:click={() => (sections.options = !sections.options)}
				class="flex w-full items-center justify-between text-sm font-bold text-slate-800"
			>
				{@html $_('rental.category.car_options')}
				<Icon
					icon="mdi:chevron-down"
					class="text-xl transition-transform duration-300 {sections.options
						? ''
						: '-rotate-90'}"
				/>
			</button>

			<div
				class="grid transition-all duration-300 {sections.options
					? 'mt-4 grid-rows-[1fr]'
					: 'grid-rows-[0fr]'}"
			>
				<div class="space-y-4 overflow-hidden">
					<!-- Transmission -->
					<div class="grid grid-cols-2 gap-2">
						<button
							type="button"
							on:click={() => set_transmission('manual')}
							aria-pressed={filters.transmission === 'manual'}
							class="flex items-center justify-center gap-2 rounded-lg border py-2.5 text-xs font-medium transition-all {filters.transmission ===
							'manual'
								? 'border-custom-main bg-custom-main/5 text-custom-main'
								: 'border-slate-200 text-slate-600 hover:border-slate-300'}"
						>
							<Icon
								icon="mdi:car-shift-pattern"
								class="text-lg"
							/>
							Manual
						</button>
						<button
							type="button"
							on:click={() => set_transmission('automatic')}
							aria-pressed={filters.transmission === 'automatic'}
							class="flex items-center justify-center gap-2 rounded-lg border py-2.5 text-xs font-medium transition-all {filters.transmission ===
							'automatic'
								? 'border-custom-main bg-custom-main/5 text-custom-main'
								: 'border-slate-200 text-slate-600 hover:border-slate-300'}"
						>
							<Icon icon="mdi:car" class="text-lg" />
							Auto
						</button>
					</div>

					<!-- A/C -->
					<button
						type="button"
						on:click={toggle_ac}
						aria-pressed={filters.ac}
						class="flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-xs font-medium transition-all {filters.ac
							? 'border-custom-main bg-custom-main/5 text-custom-main'
							: 'border-slate-200 text-slate-600 hover:border-slate-300'}"
					>
						<Icon icon="mdi:snowflake" class="text-lg" />
						Air Conditioning
					</button>

					<!-- Fuel -->
					<div class="grid grid-cols-2 gap-2">
						<button
							type="button"
							on:click={() => set_gas('gas')}
							aria-pressed={filters.gas_type === 'gas'}
							class="flex items-center justify-center gap-2 rounded-lg border py-2.5 text-xs font-medium transition-all {filters.gas_type ===
							'gas'
								? 'border-custom-main bg-custom-main/5 text-custom-main'
								: 'border-slate-200 text-slate-600 hover:border-slate-300'}"
						>
							<Icon icon="mdi:gas-cylinder" class="text-lg" />
							Gas
						</button>
						<button
							type="button"
							on:click={() => set_gas('petrol')}
							aria-pressed={filters.gas_type === 'petrol'}
							class="flex items-center justify-center gap-2 rounded-lg border py-2.5 text-xs font-medium transition-all {filters.gas_type ===
							'petrol'
								? 'border-custom-main bg-custom-main/5 text-custom-main'
								: 'border-slate-200 text-slate-600 hover:border-slate-300'}"
						>
							<Icon icon="mdi:gas-station" class="text-lg" />
							Petrol
						</button>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
