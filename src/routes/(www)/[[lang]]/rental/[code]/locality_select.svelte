<script>
	import { _, locale } from '$language/i18n';
	import { get_localities } from '$lib/hooks/supabase/index.js';
	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import Select from 'svelte-select';

	export let loc;
	export let id;
	export let target; // 'departure' | 'return'
	export let placeholder = '';

	let items = [];
	let visible = true;
	let loading = true;

	const parse_jsonb = (v) => {
		if (!v) return {};
		if (typeof v === 'string') {
			try {
				return JSON.parse(v);
			} catch {
				return {};
			}
		}
		return v;
	};

	const localize_name = (row) => {
		const alt = parse_jsonb(row.alt_name);
		return alt[$locale] || row.name || '';
	};

	const icon_for = (type) => {
		if (type === 'H') return 'mdi:building';
		if (type === 'A') return 'mdi:airplane';
		return 'mdi:map-marker-outline';
	};

	onMount(async () => {
		visible = true;

		if (!loc || !id || !target) {
			loading = false;
			return;
		}

		const location_code = loc.location || loc.Loc || loc.Code || '';
		if (!location_code) {
			loading = false;
			return;
		}

		const filters = {
			location: location_code,
			can_pick_up: target === 'departure',
			can_drop_off: target === 'return',
		};

		try {
			let rows = [];

			// Primero intentamos filtrar por supplier (id = agency.id del rental).
			// Si no hay coincidencias (IDs distintos entre TourPlan y Supabase),
			// caemos a filtrar sólo por location.
			if (id) {
				try {
					rows = await get_localities(id, filters);
				} catch (e) {
					console.warn('LocalitySelect supplier filter failed', e);
				}
			}

			if (!rows.length) {
				rows = await get_localities(null, filters);
			}

			items = rows
				.filter((r) => String(r.id) !== String(loc.id))
				.map((r) => ({
					...r,
					Code: r.location || String(r.id),
					Loc: r.location || '',
					Name: localize_name(r),
					Desc: r.address || '',
					type: r.type || 'L',
					hours: !!r.isFullHours,
					airport: r.type === 'A',
				}));

			if (!items.length) visible = false;
		} catch (err) {
			console.error('LocalitySelect error:', err);
			visible = false;
		} finally {
			loading = false;
		}
	});

	const on_change = (e) => {
		const picked = e.detail;
		if (!picked) return;

		if ($rental.round) {
			$rental.trip_loc_departure = picked;
			$rental.trip_loc_return = picked;
			return;
		}

		if (target === 'return') $rental.trip_loc_return = picked;
		else $rental.trip_loc_departure = picked;
	};
</script>

<div class="relative">
	<div
		class="absolute right-5 top-0 z-10 -translate-y-1/2 bg-white px-2 text-xs font-semibold uppercase tracking-wide"
		class:text-custom-main={visible}
		class:text-slate-400={!visible}
	>
		{#if target === 'return'}
			{@html $_('global.header.travel.return')}
		{:else}
			{@html $_('global.header.travel.departure')}
		{/if}
	</div>

	<Select
		class="!border-slate-200 text-sm hover:!border-slate-300 focus:!border-custom-main"
		{items}
		listAutoWidth={true}
		disabled={!visible}
		label={loc.Loc}
		bind:loading
		placeholder={placeholder || loc.Loc}
		on:change={on_change}
	>
		<div slot="selection" let:selection class="flex items-center gap-2">
			<Icon
				icon={icon_for(selection.type)}
				class="text-lg text-custom-main"
			/>
			<span class="font-medium">{selection.Name}</span>
		</div>

		<div slot="item" let:item>
			<div
				class="flex w-full items-center justify-between gap-3 py-1 text-xs hover:cursor-pointer"
			>
				<div class="flex items-center gap-2">
					<Icon
						icon={icon_for(item.type)}
						class="text-xl text-slate-500"
					/>
					<div class="flex flex-col">
						<span class="ml-1 text-sm font-medium">{item.Name}</span
						>
						{#if item.Desc}
							<span
								class="ml-1 max-w-min overflow-clip text-ellipsis text-[11px] text-slate-400"
							>
								{item.Desc}
							</span>
						{/if}
					</div>
				</div>
				{#if item.hours}
					<span title="24h">
						<Icon
							icon="mdi:hours-24"
							class="text-lg text-slate-400"
						/>
					</span>
				{/if}
			</div>
		</div>
	</Select>
</div>
