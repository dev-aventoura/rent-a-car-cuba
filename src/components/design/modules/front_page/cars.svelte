<script>
	import { site } from '$config/config';
	import { _ } from '$language/i18n';
	import { calculate_price } from '$lib';
	import extract_data_rentals, { get_rentals } from '$lib/hooks/supabase';

	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';
	import dayjs from 'dayjs';
	import { Tooltip } from 'flowbite-svelte';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';

	const SKELETON_COUNT = 3;

	let car_list = [];
	let loading = true;
	let error = null;

	onMount(async () => {
		try {
			const pickup_date = dayjs().add(7, 'd').format('YYYY-MM-DD');

			car_list = await get_rentals(
				$rental.trip_length,
				$rental.locale.rateYoN,
				null,
				null,
				pickup_date,
			);
		} catch (e) {
			console.error('[featured rentals]', e);
			error = e;
		} finally {
			loading = false;
		}
	});
</script>

<div class="px-5 mt-5 sm:mt-0 sm:px-10">
	<div
		class="flex justify-center text-lg font-bold text-gray-800 sm:text-3xl"
	>
		{$_('static.vehicles_top.title')}
	</div>
</div>

{#if error}
	<div class="w-full py-6 text-center text-sm text-red-600">
		No se pudieron cargar los vehículos destacados.
	</div>
{:else}
	<div
		class="w-full flex flex-col sm:flex-row sm:flex-wrap sm:px-5 py-2 gap-5 [&>*]:shadow-xl justify-center"
	>
		{#if loading}
			{#each Array(SKELETON_COUNT) as _, i (i)}
				<div
					class="group relative flex aspect-[1/1.1] animate-pulse flex-col items-center justify-center rounded-lg border shadow sm:w-[29%]"
				>
					<div class="w-20">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 24 24"
						>
							<g
								fill="none"
								stroke="currentColor"
								stroke-linecap="round"
								stroke-width="2"
							>
								<path
									stroke-dasharray="60"
									stroke-dashoffset="60"
									stroke-opacity="0.3"
									d="M12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3Z"
								>
									<animate
										fill="freeze"
										attributeName="stroke-dashoffset"
										dur="1.3s"
										values="60;0"
									/>
								</path>
								<path
									stroke-dasharray="15"
									stroke-dashoffset="15"
									d="M12 3C16.9706 3 21 7.02944 21 12"
								>
									<animate
										fill="freeze"
										attributeName="stroke-dashoffset"
										dur="0.3s"
										values="15;0"
									/>
									<animateTransform
										attributeName="transform"
										dur="1.5s"
										repeatCount="indefinite"
										type="rotate"
										values="0 12 12;360 12 12"
									/>
								</path>
							</g>
						</svg>
					</div>
				</div>
			{/each}
		{:else}
			{#each car_list as e, i (e.id)}
				{@const info = extract_data_rentals(e)}
				{@const media =
					info.media?.url ||
					`${site.cloud}static/media/upload/_rentals/_rentals/${info.code}.webp?width=380&height=280`}

				<a
					href={'/rental/' + info.identifier}
					in:fly={{ duration: 500, y: -50, delay: i * 150 }}
					class="group flex aspect-[1/1.1] flex-col justify-between rounded-lg border shadow shadow-slate-500 duration-500 hover:shadow-custom-main sm:w-[29%]"
				>
					<div class="h-[60%] overflow-hidden">
						<img
							alt={info.name}
							width="380"
							height="280"
							class="top-0 left-0 object-contain p-5 duration-500 group-hover:scale-110"
							src={media}
							loading="lazy"
						/>
					</div>

					<div
						class="top-0 left-0 px-2 py-1 m-5 text-sm font-bold border rounded-lg bg-slate-200"
					>
						{info.type}
					</div>

					<div
						class="flex flex-col w-full px-5 mb-3 text-base font-bold"
					>
						{info.notes?.OCM || info.name}
						<span class="text-xs font-normal">
							{@html $_('static.vehicles_top.equivalent')}
						</span>
					</div>

					<div class="flex flex-col px-5 pb-2">
						<div class="flex flex-col w-full gap-2 mb-2">
							<div class="flex gap-6 select-none">
								<span
									class="flex items-center gap-1 text-sm capitalize"
								>
									<Icon
										icon="mdi:car-manual-transmission"
										class="text-2xl"
									/>
									{#if info.transmission}
										{#if info.transmission
											.trim()
											.toLowerCase() === 'manual'}
											{$_('rental.amenities.manual')}
										{:else}
											{$_('rental.amenities.auto')}
										{/if}
									{:else}
										—
									{/if}
								</span>
								<Tooltip type="light">
									{@html $_(
										'rental.amenities.transmission_type',
									)}
								</Tooltip>

								{#if info.amenities?.pax}
									<span
										class="flex items-center gap-1 text-sm"
									>
										<Icon
											icon="mdi:person-outline"
											class="text-2xl"
										/>
										{info.amenities.pax}
									</span>
									<Tooltip type="light">
										{@html $_(
											'rental.category.capacity.adult',
										)}
									</Tooltip>
								{/if}

								{#if info.amenities?.bags}
									<span
										class="flex items-center gap-1 text-sm"
									>
										<Icon
											icon="mdi:bag-suitcase-outline"
											class="text-2xl"
										/>
										{info.amenities.bags}
									</span>
									<Tooltip type="light">
										<span class="capitalize">
											{@html $_('rental.amenities.bags')}
										</span>
									</Tooltip>
								{/if}
							</div>
						</div>

						<hr />

						<div class="mt-1 text-xs">
							<span>{@html $_('rental.price.start_from')}</span>
							<div class="flex items-center gap-1">
								{#if info.rates?.value != null}
									<span
										class="text-2xl font-bold tracking-tight text-custom-accent"
									>
										{@html info.rates
											.symbol}{calculate_price(
											info.rates.value,
										)}
									</span>
									<span
										>/ {@html $_(
											'rental.listings.per_day',
										)}</span
									>
								{:else}
									<span
										class="text-sm font-bold text-custom-accent"
									>
										{@html $_('rental.price.on_request') ??
											'—'}
									</span>
								{/if}
							</div>
						</div>
					</div>
				</a>
			{/each}
		{/if}
	</div>

	<div class="flex justify-center w-full mt-5">
		<a
			href="/rental"
			class="p-1 px-2 text-sm font-bold duration-300 bg-transparent border border-transparent rounded hover:bg-custom-main hover:text-white"
		>
			{@html $_('static.vehicles_top.more')}
		</a>
	</div>
{/if}
