<script>
	import RatingsBadge from '$components/framework/design/ratings_badge.svelte';
	import * as cfg from '$config/config';
	import { _ } from '$language/i18n';
	import Icon from '@iconify/svelte';

	export let data;
	export let border = false;
	export let code = false;

	$: extras = Array.isArray(data?.rates?.extras) ? data.rates.extras : [];

	$: age_extra =
		extras.find((x) => x.name === cfg.amenities.diff_age) ?? null;
	$: driver_extra =
		extras.find((x) =>
			x.name?.toLowerCase().includes(cfg.amenities.extra_driver),
		) ?? null;
	$: deposit_extra =
		extras.find((x) => x.name === cfg.amenities.deposit_amount) ?? null;
	$: insurance_extra =
		extras.find((x) => x.name === cfg.amenities.insurance) ?? null;

	$: symbol = data?.rates?.symbol || '';
	$: currency = data?.rates?.currency || '';
</script>

<div class="relative">
	{#if !code && data.rating != null}
		<div class="absolute -top-2 right-0">
			<RatingsBadge rating={data.rating} />
		</div>
	{/if}

	<ul class="grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2 p-3">
		<!-- Edad del conductor -->
		<li
			class="flex items-center justify-between gap-2 border-b border-slate-100 pb-2"
		>
			<div class="flex items-center gap-2 text-slate-600">
				<Icon
					icon="mdi:drivers-license"
					class="text-lg {age_extra
						? 'text-amber-500'
						: 'text-emerald-500'}"
				/>
				<span>{@html $_('rental.item.drivers_age')}</span>
			</div>
			<strong
				class="text-right {age_extra
					? 'text-slate-900'
					: 'text-emerald-600'}"
			>
				{#if age_extra}
					{@html symbol}{Math.ceil(age_extra.value)}
					{#if age_extra.daily}
						<span class="text-[10px] font-normal text-slate-500">
							{$_('rental.listings.per_day_simple')}
						</span>
					{/if}
				{:else}
					{@html $_('rental.item.does_not_apply')}
				{/if}
			</strong>
		</li>

		<!-- Conductor adicional -->
		<li
			class="flex items-center justify-between gap-2 border-b border-slate-100 pb-2"
		>
			<div class="flex items-center gap-2 text-slate-600">
				<Icon
					icon="mdi:account-plus"
					class="text-lg {driver_extra
						? 'text-amber-500'
						: 'text-emerald-500'}"
				/>
				<span>{@html $_('rental.item.extra_driver')}</span>
			</div>
			<strong
				class="text-right {driver_extra
					? 'text-slate-900'
					: 'text-emerald-600'}"
			>
				{#if driver_extra}
					{@html symbol}{Math.ceil(driver_extra.value)}
					{#if driver_extra.daily}
						<span class="text-[10px] font-normal text-slate-500">
							{$_('rental.listings.per_day_simple')}
						</span>
					{/if}
				{:else}
					{@html $_('rental.item.does_not_apply')}
				{/if}
			</strong>
		</li>

		<!-- Depósito -->
		<li
			class="flex items-center justify-between gap-2 border-b border-slate-100 pb-2"
		>
			<div class="flex items-center gap-2 text-slate-600">
				<Icon
					icon="mdi:dollar"
					class="text-lg {deposit_extra
						? 'text-amber-500'
						: 'text-emerald-500'}"
				/>
				<span>{@html $_('rental.item.deposit_amount')}</span>
			</div>
			<strong
				class="text-right {deposit_extra
					? 'text-slate-900'
					: 'text-emerald-600'}"
			>
				{#if deposit_extra}
					{@html symbol}{deposit_extra.value}
					<span class="text-[10px] font-normal text-slate-500">
						{currency}
					</span>
				{:else}
					{@html $_('rental.item.does_not_apply')}
				{/if}
			</strong>
		</li>

		<!-- Kilometraje -->
		<li
			class="flex items-center justify-between gap-2 border-b border-slate-100 pb-2"
		>
			<div class="flex items-center gap-2 text-slate-600">
				<Icon icon="mdi:odometer" class="text-lg text-emerald-500" />
				<span>{@html $_('rental.item.km_unlimited')}</span>
			</div>
			<strong class="text-right text-emerald-600">Included</strong>
		</li>

		<!-- Seguro -->
		<li
			class="flex items-center justify-between gap-2 border-b border-slate-100 pb-2"
		>
			<div class="flex items-center gap-2 text-slate-600">
				<Icon
					icon="mdi:shield-car"
					class="text-lg {insurance_extra
						? 'text-amber-500'
						: 'text-emerald-500'}"
				/>
				<span>{@html $_('rental.item.insurance')}</span>
			</div>
			<strong
				class="text-right {insurance_extra
					? 'text-slate-900'
					: 'text-emerald-600'}"
			>
				{#if insurance_extra}
					{insurance_extra.value}
					{currency}
				{:else}
					Included
				{/if}
			</strong>
		</li>

		<!-- Cancelación / Bajo petición -->
		<li
			class="flex items-center justify-between gap-2 border-b border-slate-100 pb-2"
		>
			<div class="flex items-center gap-2 text-slate-600">
				{#if data.notes?.OCT === 'Y'}
					<Icon
						icon="mdi:thumb-up"
						class="text-lg text-emerald-500"
					/>
					<span>{@html $_('rental.item.cancel_free')}</span>
				{:else}
					<Icon
						icon="mdi:calendar-week"
						class="text-lg text-amber-500"
					/>
					<span>{@html $_('rental.item.on_request')}</span>
				{/if}
			</div>
			<strong class="text-right text-emerald-600">
				{#if data.notes?.OCT === 'Y'}Included{:else}Available{/if}
			</strong>
		</li>
	</ul>
</div>
