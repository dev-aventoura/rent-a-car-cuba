<script>
	import { _ } from '$language/i18n';
	import Icon from '@iconify/svelte';

	export let data;

	$: amenities = data?.amenities || {};

	$: items = [
		amenities.pax != null && {
			icon: 'mdi:account-group-outline',
			value: amenities.pax,
			tip: `${amenities.pax} ${$_('rental.amenities.pax')}`,
		},
		amenities.bags != null && {
			icon: 'mdi:bag-suitcase-outline',
			value: amenities.bags,
			tip: `${amenities.bags} ${$_('rental.amenities.bags')}`,
		},
		amenities.doors != null && {
			icon: 'mdi:car-door',
			value: amenities.doors,
			tip: `${amenities.doors} ${$_('rental.amenities.doors')}`,
		},
		amenities.man && {
			icon: 'mdi:car-shift-pattern',
			label: $_('rental.amenities.manual'),
			tip: $_('rental.amenities.transmission_type'),
		},
		amenities.aut && {
			icon: 'mdi:car',
			label: $_('rental.amenities.auto'),
			tip: $_('rental.amenities.transmission_type'),
		},
		amenities.ac && {
			icon: 'mdi:snowflake',
			label: $_('rental.amenities.ac'),
			tip: $_('rental.amenities.ac_included'),
		},
		amenities.gas && {
			icon: 'mdi:gas-cylinder',
			label: $_('rental.amenities.gas'),
			tip: $_('rental.amenities.gas_type'),
		},
		amenities.ptr && {
			icon: 'mdi:gas-station',
			label: $_('rental.amenities.petrol'),
			tip: $_('rental.amenities.gas_type'),
		},
	].filter(Boolean);
</script>

{#if items.length > 0}
	<ul
		class="flex flex-wrap items-center gap-2"
		aria-label="Vehicle amenities"
	>
		{#each items as item}
			<li
				class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
				title={item.tip}
			>
				<Icon
					icon={item.icon}
					class="text-base text-slate-500"
					aria-hidden="true"
				/>
				{#if item.value != null}
					<span class="font-semibold tabular-nums text-slate-900">
						{item.value}
					</span>
				{:else}
					<span>{item.label}</span>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
