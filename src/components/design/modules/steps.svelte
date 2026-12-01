<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { rental } from '$lib/store/rental';

	import { _, locale } from '$language/i18n';
	import { calculate_price } from '$lib';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';
	import { fly } from 'svelte/transition';

	export let code;
	export let bottom = false;

	const load_steps = () => {
		return [
			{
				id: 0,
				title: $_('steps.1.title'),
				subtitle: code,
				link: '',
				complete: false,
			},
			{
				id: 1,
				title: $_('steps.2.title'),
				subtitle: $_('steps.2.sub_title'),
				link: 'personal',
				complete: false,
			},
			{
				id: 2,
				title: $_('steps.3.title'),
				subtitle: $_('steps.3.sub_title'),
				link: 'verify',
				complete: false,
			},
			{
				id: 3,
				title: $_('steps.4.title'),
				subtitle: $_('steps.4.sub_title'),
				link: 'confirm',
				complete: false,
			},
		];
	};

	let step = 0,
		scroll_element,
		steps_data = load_steps();

	rental.subscribe((v) => {
		if (v.trip_loc_departure && v.trip_loc_return) {
			v.steps[0] = 'complete';
		} else {
			v.steps[0] = 'pending';
		}
	});

	page.subscribe((v) => {
		let route_link = v.route.id.split('[code]/')[1];
		step = 0;
		if (route_link)
			step = steps_data.filter((obj) => obj.link === route_link)[0].id;
	});

	$: if ($locale) steps_data = load_steps();

	// const scroll_to_steps = (nav) => {
	// 	if (!browser || !scroll_element?.offsetTop) return false;
	// 	setTimeout(() => {
	// 		window.scrollTo({
	// 			left: 0,
	// 			top: 360 - 40,
	// 			behavior: 'smooth',
	// 		});
	// 	}, 200);
	// };

	// $: scroll_to_steps($navigating);
</script>

{#if !bottom}
	<!-- Steps -->
	<div class="text-black" bind:this={scroll_element}>
		<div
			class="relative z-0 flex flex-row justify-evenly sm:h-12 sm:w-full sm:items-center"
		>
			<div
				class="absolute top-1/2 z-0 h-1 w-[80%] border-b-2 border-dotted border-b-custom-main border-opacity-30 sm:flex"
			></div>

			{#each steps_data as s, i}
				<div
					class="z-10 flex cursor-pointer items-center rounded-lg border {$page
						.route?.id ==
					'/(www)/[[lang]]/rental/[code]/' + s.link
						? 'border-b-4 border-b-custom-main'
						: i === 0 &&
							  $page.route?.id == '/(www)/[[lang]]/rental/[code]'
							? 'border-b-4 border-b-custom-main'
							: ''} bg-white duration-300 hover:border-custom-main sm:px-2"
				>
					<!-- <Icon
            icon="mdi:check"
            class="text-3xl text-white border-2 rounded-full border-emerald-600 bg-emerald-500"
        /> -->
					<a
						href="/rental/{code}/{s.link}"
						on:click|preventDefault={(e) => {
							if ($rental.steps[i - 1] != 'complete' && i != 0) {
								e.preventDefault();
								return false;
							}

							goto(`/rental/${code}/${s.link}`);
						}}
						class="flex gap-2 rounded-lg bg-white p-2 duration-500 {$rental
							.steps[i - 1] != 'complete' && i != 0
							? 'opacity-50'
							: ''}"
					>
						{#if $rental.steps[i] === 'complete'}
							<Icon
								icon="mdi:check"
								class="w-10 h-10 p-2 text-2xl text-white border-2 rounded-full bg-emerald-500"
							/>
						{:else}
							<span
								class="flex aspect-square w-10 items-center justify-center rounded-full border-2 {$rental
									.steps[i] === 'active' ||
								$rental.steps[i] === 'complete'
									? 'bg-custom-main'
									: 'bg-custom-main'}  text-xl text-white"
							>
								{i + 1}
							</span>
						{/if}
						<div
							class="flex-col hidden text-xs text-gray-500 sm:flex"
						>
							<span class="text-base font-bold">{s.title}</span>
							<span class="line-clamp-1 w-[200px] text-clip"
								>{s.subtitle}</span
							>
						</div>
					</a>
				</div>
				<Tooltip type="light" placement="top">{s.subtitle}</Tooltip>
			{/each}
		</div>
	</div>
{/if}

{#if !bottom && $rental.age_restriction && $rental.age_restriction_enforced && $rental.data.adult_from && $rental.data.adult_to}
	<div
		transition:fly={{
			duration: 300,
			y: -50,
			opacity: 0.2,
		}}
		class="flex items-center justify-center w-full mt-5 text-xs"
	>
		<span
			class="flex items-center justify-between w-full gap-1 px-2 py-2 mx-2 border border-l-8 rounded-r-lg border-rose-400 bg-rose-100 text-rose-700 sm:mx-10"
		>
			<!-- <Icon
				icon="mdi:warning-circle-outline"
				class="text-2xl font-normal min-w-10"
			/> -->
			<div class="flex gap-1">
				<svg
					class="w-10"
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					><path
						fill="currentColor"
						d="M13 13h-2V7h2m0 10h-2v-2h2M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2"
					/></svg
				>
				<div class="flex flex-col ml-3">
					<span class="text-base font-bold"
						>{@html $_('steps.info.error')}</span
					>
					<span
						>{@html $_('rental.agency.age_restriction')
							.replace('{min_age}', $rental.data.adult_from)
							.replace('{max_age}', $rental.data.adult_to)}
						<!-- <a
							class="font-bold duration-300 hover:text-black"
							href={'/next'}
							on:click|preventDefault={() => {
								// $rental.end_date_hour = $rental.start_date_hour;
								// $rental.trip_overtime = false;
							}}>{@html $_('steps.info.click')}</a
						>{@html $_('steps.info.resolve')} -->
					</span>
				</div>
			</div>
			<button
				on:click={() => {
					goto('/rental');
				}}
				class="px-3 text-sm font-bold text-white rounded-lg min-h-8 min-w-max bg-custom-main sm:min-w-16"
			>
				{$_('navigation.go_back')}
			</button>
		</span>
	</div>
{/if}

{#if !bottom && $rental.trip_overtime}
	<div
		transition:fly={{
			duration: 300,
			y: -50,
			opacity: 0.2,
		}}
		class="flex items-center justify-center w-full mt-5 text-xs"
	>
		<span
			class="flex items-center justify-between w-full gap-1 px-2 py-2 mx-2 border border-l-8 rounded-r-lg border-amber-400 bg-amber-100 text-amber-700 sm:mx-10"
		>
			<!-- <Icon
				icon="mdi:warning-circle-outline"
				class="text-2xl font-normal min-w-10"
			/> -->
			<div class="flex gap-1">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					class="w-10"
					><path
						fill="currentColor"
						d="m21.171 15.398l-5.912-9.854C14.483 4.251 13.296 3.511 12 3.511s-2.483.74-3.259 2.031l-5.912 9.856c-.786 1.309-.872 2.705-.235 3.83C3.23 20.354 4.472 21 6 21h12c1.528 0 2.77-.646 3.406-1.771c.637-1.125.551-2.521-.235-3.831M12 17.549c-.854 0-1.55-.695-1.55-1.549c0-.855.695-1.551 1.55-1.551s1.55.696 1.55 1.551c0 .854-.696 1.549-1.55 1.549m1.633-7.424c-.011.031-1.401 3.468-1.401 3.468c-.038.094-.13.156-.231.156s-.193-.062-.231-.156l-1.391-3.438a1.776 1.776 0 0 1-.129-.655c0-.965.785-1.75 1.75-1.75a1.752 1.752 0 0 1 1.633 2.375"
					/></svg
				>
				<div class="flex flex-col ml-3">
					<span class="text-base font-bold"
						>{@html $_('steps.info.warning')}</span
					>
					<span
						>{@html $_('steps.info.return_diff')}
						<!-- <a
						class="font-bold duration-300 hover:text-black"
						href={'/next'}
						on:click|preventDefault={() => {
							$rental.end_date_hour = $rental.start_date_hour;
							$rental.trip_overtime = false;
						}}>{@html $_('steps.info.click')}</a
					>{@html $_('steps.info.resolve')}
				</span> -->
					</span>
				</div>
			</div>
			<button
				on:click|preventDefault={() => {
					$rental.end_date_hour = $rental.start_date_hour;
					$rental.trip_overtime = false;
				}}
				class="px-3 text-sm font-bold text-white rounded-lg min-h-8 min-w-max bg-custom-main sm:min-w-16"
			>
				{$_('steps.resolve_button')}
			</button>
			<Tooltip type="light">
				{@html $_('steps.info.click')}{@html $_('steps.info.resolve')}
			</Tooltip>
		</span>
	</div>
{/if}

<div
	class="sm:-mb-5 flex sm:mt-5 {bottom
		? 'hidden sm:flex'
		: 'fixed sm:static bottom-0 bg-white z-40 sm:z-0 border-t-custom-main sm:border-t-slate-200'} w-full items-center justify-center border-b border-t sm:bg-custom-main sm:bg-opacity-5 px-2 py-2 text-xs"
>
	<div class="flex items-center justify-between w-full mx-10 text-sm">
		<div class="items-center hidden gap-2 sm:flex">
			{#if step > 0}
				<a
					href={'/rental/' +
						$page.params.code +
						'/' +
						steps_data[step - 1].link}
					class="flex items-center gap-2 duration-300 hover:text-custom-main hover:underline"
					><Icon
						icon="mdi:chevron-left"
						class="text-3xl font-bold min-w-8"
					/></a
				>
			{:else}
				<div class="min-w-8"></div>
			{/if}

			<div class="text-2xl">{steps_data[step].title}</div>
		</div>
		<div class="flex items-center w-full select-none sm:w-auto">
			{#if $rental.data}
				<div class="flex flex-col items-end text-sm text-gray-500">
					<span class="flex text-sm min-w-max sm:text-base"
						>{@html $_('global.total_price')}:</span
					>

					<!-- Calculate rental price -->
					<div class="flex items-end h-full -mt-2 text-custom-main">
						<span>{@html $rental.data?.rates?.symbol} </span>

						<span
							class="-mb-0.5 ms-0.5 flex h-full items-end text-xl font-bold"
						>
							{#key $rental.extras_price}
								{calculate_price(
									Number(
										$rental.data?.rates.value *
											$rental.trip_length +
											($rental.extras_price +
												$rental.extras_price_age +
												$rental.extras_price_airport)
									)
								)}
							{/key}
						</span>
					</div>
				</div>
			{/if}
			<button
				disabled={$rental.steps[step] !== 'complete'}
				on:click={goto(
					'/rental/' +
						$page.params.code +
						'/' +
						steps_data[step + 1].link
				)}
				class="flex flex-col items-center w-full px-10 pt-2 pb-1 ml-2 text-xl text-white rounded-lg min-w-52 {step ==
				2
					? 'bg-custom-accent'
					: 'bg-custom-main'} disabled:animate-pulse disabled:bg-gray-300 sm:w-auto"
			>
				<span class="-mb-3 -mt-2 text-[12px] text-white text-opacity-80"
					>{@html $_('steps.continue')}</span
				>
				<span class="min-w-max sm:text-base"
					>{steps_data[step + 1].title}</span
				>
			</button>

			{#if $rental.steps[step] !== 'complete'}
				{#if step !== 2}
					<Tooltip type="light">
						{@html $_('steps.error_tooltip')}
					</Tooltip>
				{:else}
					<Tooltip type="light"
						>{@html $_('steps.error_tooltip_verify')}</Tooltip
					>
				{/if}
			{/if}
		</div>
	</div>
</div>
