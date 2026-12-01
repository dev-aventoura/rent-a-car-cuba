<script>
	import * as cfg from '$config/config';
	import { _ } from '$language/i18n';
	import { calculate_price } from '$lib';
	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';
	import Amenities from '../../amenities.svelte';

	let cloud = cfg.site.cloud;
</script>

{#if $rental.steps[1] == 'complete'}
	<div
		class="relative mx-2 mt-5 flex items-center justify-between gap-2 rounded rounded-b-none border border-b-0 border-custom-main p-3 text-xs shadow"
	>
		<div
			class="absolute right-10 top-0 -translate-y-1/2 bg-white px-1 text-base capitalize text-custom-main"
		>
			{@html $_('global.header.menu.rental')}
		</div>
		<div class="flex">
			<div class="flex">
				<div class="flex h-full justify-center">
					<!-- <img
                            src="https://asuaire.com/wp-content/uploads/2018/01/toyota-prado.png"
                            alt="Vehicle type"
                            class="max-w-96"
                        /> -->
					<img
						on:error={(e) => {
							e.target.src = '/rentals/missing.webp';
							// 'https://asuaire.com/wp-content/uploads/2018/01/toyota-prado.png';
							e.target.style.opacity = '0.3';
						}}
						src="{cloud}static/media/upload/_rentals/_rentals/{$rental
							.data.code}.webp"
						alt="Vehicle class"
						class="max-w-24"
					/>
				</div>

				<div class="ml-3 flex w-full flex-col items-center gap-2 py-1">
					{#if $rental.data.notes?.OCM}
						<div class="items-left mt-2 flex flex-col gap-2">
							<span
								class="line-clamp-1 max-w-80 text-clip text-base font-bold"
							>
								{$rental.data.notes.OCM}
								<span
									class="border-l px-1 font-normal text-gray-400"
									>{$rental.data.type}</span
								>
							</span>
							<Tooltip type="light" class="min-w-max">
								{$rental.data.notes.OCM}
							</Tooltip>
							<span class="-mt-2 pl-5 text-xs"
								>{@html $_('rental.listings.similar')}</span
							>
						</div>
					{/if}
				</div>
			</div>
		</div>
		<div class="flex h-full items-center gap-1">
			<strong class="text-base">{$rental.trip_length}</strong>
			{@html $_('rental.listings.days_total')}
		</div>
	</div>
	<div class="mx-2 justify-center border border-t-0 border-custom-main">
		<Amenities data={$rental.data} />
	</div>
	<hr class="my-3" />
	<div
		class="relative mx-2 flex gap-2 rounded border border-custom-main p-3 text-xs shadow"
	>
		<div
			class="absolute right-10 top-0 -translate-y-1/2 bg-white px-1 text-base capitalize text-custom-main"
		>
			{@html $_('global.location')}
		</div>
		<div
			class="relative flex flex-col justify-around text-2xl text-custom-main"
		>
			<div
				class="absolute left-1/2 z-0 h-1/2 w-1 -translate-x-[1px] border-l-2 border-dashed border-gray-300"
			></div>
			<Icon
				icon="mdi:map-marker-outline"
				class="z-10 h-8 w-8 bg-white p-1"
			/>
			<Icon
				icon="mdi:map-marker-outline"
				class="z-10 h-8 w-8 bg-white p-1"
			/>
		</div>

		<div class="flex w-full flex-col gap-3 py-1 text-gray-500">
			<div class="flex flex-col gap-1">
				<span>{@html $_('global.header.travel.departure')}</span>
				<span
					class="relative z-20 flex flex-col text-base font-bold text-black"
				>
					{#if $rental.trip_loc_departure != ''}
						<span>{$rental.trip_loc_departure.Name}, Cuba</span>
						{#if $rental.trip_loc_departure?.Desc}
							{#if $rental.trip_loc_departure?.hours}
								<Icon
									icon="mdi:hours-24"
									class="absolute right-5 top-1/2 cursor-pointer text-2xl text-gray-500 duration-300 hover:text-custom-main"
								/>
								<Tooltip type="light" class="min-w-max">
									24 Hours Service
								</Tooltip>
							{/if}
							<span
								class="line-clamp-1 max-w-[90%] cursor-pointer text-xs font-normal text-gray-500 duration-300 hover:text-custom-main"
							>
								{$rental.trip_loc_departure.Desc}
							</span>
							<Tooltip type="light"
								>{$rental.trip_loc_departure.Desc}</Tooltip
							>
						{/if}
					{:else}
						<span class="text-custom-error">
							{@html $_('messages.rental.missing_location')}
						</span>
					{/if}
				</span>
				<span class="text-gray-800">
					{$rental.start_date.format('dddd, MMM D, YYYY')} | {$rental
						.start_date_hour.label}
				</span>
			</div>
			<hr class="border-dashed border-gray-300" />
			<div class="flex flex-col gap-1">
				<span>{@html $_('global.header.travel.return')}</span>
				<span
					class="relative z-20 flex flex-col text-base font-bold text-black"
				>
					{#if $rental.trip_loc_return != ''}
						<span>{$rental.trip_loc_return.Name}, Cuba</span>
						{#if $rental.trip_loc_return?.Desc}
							{#if $rental.trip_loc_return?.hours}
								<Icon
									icon="mdi:hours-24"
									class="absolute right-5 top-1/2 cursor-pointer text-2xl text-gray-500 duration-300 hover:text-custom-main"
								/>
								<Tooltip type="light" class="min-w-max">
									24 Hours Service
								</Tooltip>
							{/if}
							<span
								class="line-clamp-1 max-w-[90%] cursor-pointer text-xs font-normal text-gray-500 duration-300 hover:text-custom-main"
							>
								{$rental.trip_loc_return.Desc}
							</span>
							<Tooltip type="light"
								>{$rental.trip_loc_return.Desc}</Tooltip
							>
						{/if}
					{:else}
						<span class="text-custom-error">
							{@html $_('messages.rental.missing_location_drop')}
						</span>
					{/if}
				</span>
				<span class="text-gray-800">
					{$rental.end_date.format('dddd, MMM D, YYYY')} | {$rental
						.end_date_hour.label}
				</span>
			</div>
		</div>
	</div>
	<hr class="my-3" />
	<div
		class="relative mx-2 flex flex-col gap-2 rounded border border-custom-main px-3 pb-3 pt-2 shadow"
	>
		<div
			class="absolute right-10 top-0 -translate-y-1/2 rounded-lg bg-gradient-to-t from-transparent to-white to-70% px-1 text-base text-custom-main"
		>
			{@html $_('rental.listings.pricing')}
		</div>
		<div class="flex w-full flex-col justify-between gap-1 text-sm">
			<div
				class="mt-2 flex w-full cursor-pointer items-center justify-between border-b px-2 py-1 hover:rounded-lg hover:bg-custom-main hover:bg-opacity-20"
			>
				<span>{@html $_('rental.modal.price.rental_car')}</span>
				<div class="flex flex-col items-end font-bold text-custom-main">
					{@html $rental.data.rates.symbol}{calculate_price(
						$rental.data.rates.value * $rental.trip_length
					)}
					<span class="text-[10px] font-normal text-gray-500">
						{@html $rental.data.rates.symbol}{calculate_price(
							$rental.data.rates.value
						)}
						{@html $_('rental.listings.per_day')}
					</span>
				</div>
			</div>
			<div class="flex flex-col gap-1 divide-y">
				{#if $rental.age_restriction}
					{@const restriction = $rental.data.rates.extras.filter(
						(obj) => obj.name === cfg.amenities.diff_age
					)[0]?.value}
					<div
						class="flex w-full cursor-pointer justify-between px-2 py-0.5 text-xs text-amber-700 hover:rounded hover:bg-custom-main hover:bg-opacity-20"
					>
						<span class=""
							>+ Drivers age restriction
							<span class="text-[10px] text-gray-500"
								>({$rental.trip_length} days)</span
							>
						</span>

						{#if restriction}
							<span class="font-bold">
								{@html $rental.data.rates.symbol}{restriction *
									$rental.trip_length}
							</span>
						{:else}
							<span class="font-bold"> Free </span>
						{/if}
					</div>
					<Tooltip type="light" class="max-w-[500px]">
						Additional charges may apply for drivers under 25 or
						over 75 years old.
					</Tooltip>
				{/if}
				{#each $rental.extras as r, i}
					{@const cost = r.daily
						? r.cost * r.amount * $rental.trip_length
						: r.cost * r.amount}
					{#if r.active}
						<div
							class="flex w-full cursor-pointer justify-between px-2 py-0.5 text-xs hover:rounded hover:bg-custom-main hover:bg-opacity-20"
						>
							<span>
								+ {r.title}
								{#if r.amount > 1}<span class="font-bold"
										>x{r.amount}</span
									>{/if}
								{#if r.daily}
									<span class="text-[10px] text-gray-500"
										>({$rental.trip_length} days)</span
									>
								{/if}
							</span>
							<span class="font-bold text-custom-main">
								{#if !r.cost || r.cost === 0}
									Free
								{:else}
									{@html $rental.data.rates
										.symbol}{calculate_price(cost)}
								{/if}
							</span>
						</div>
						{#if r.description}
							<Tooltip type="light" class="max-w-[500px]"
								>{r.description}</Tooltip
							>
						{/if}
					{/if}
				{/each}
			</div>
		</div>
		<div class="border-t py-2">
			<div class="flex items-center justify-between">
				<span class="flex items-center gap-1 text-sm text-custom-main">
					<Icon
						icon="mdi:information-outline"
						class="text-2xl font-normal text-custom-main"
					/>
					{@html $_('global.total_price')}:
				</span>
				<span class="text-xl font-bold text-custom-main">
					{@html $rental.data.rates.symbol}
					{#key $rental.extras_price}
						{calculate_price(
							$rental.data.rates.value * $rental.trip_length +
								($rental.extras_price +
									$rental.extras_price_age +
									$rental.extras_price_airport)
						)}
					{/key}
				</span>
			</div>

			{#if $rental.data.rates.extras.deposit}
				<div class="mt-2 text-xs">
					When u pick up the rental car, a deposit of <strong
						>aprox. {@html $rental.data.rates.symbol}{$rental.data
							.rates.extras.deposit}</strong
					> will be blocked on your credir card.
				</div>
			{/if}
		</div>
	</div>
{/if}
<!-- <pre class="w-full px-10">{JSON.stringify($rental.data, null, 2)}</pre> -->
