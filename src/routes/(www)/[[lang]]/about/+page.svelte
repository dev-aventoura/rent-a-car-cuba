<script>
	import { site } from '$config/config';
	import { _, locale } from '$language/i18n';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import TinySlider from 'svelte-tiny-slider';
	import { fade } from 'svelte/transition';

	export let data;

	const generateUniqueRandomNumbers = (count, max) => {
		const numbers = [];
		while (numbers.length < count) {
			const randomNumber = Math.floor(Math.random() * (max + 1));
			if (!numbers.includes(randomNumber)) {
				numbers.push(randomNumber);
			}
		}
		return numbers;
	};

	let info = data.data._info,
		team_members = data.data._team,
		loading = true,
		select_random = generateUniqueRandomNumbers(5, team_members.length - 1);

	onMount(async () => {
		setTimeout(() => {
			loading = false;
		}, 1000);
	});
</script>

<!-- <h2 class="mx-32 mb-5 flex w-full text-2xl">About rent-a-car-cuba.com</h2> -->
<section
	class="mt-0 flex flex-col-reverse gap-4 p-5 text-sm sm:mx-10 sm:mt-0 sm:min-h-[35rem] sm:flex-row sm:items-center"
>
	<div class="mt-5 sm:mt-0 sm:w-2/3">
		{#if !loading}
			<span
				class="article"
				transition:fade={{
					duration: 500,
					y: 100,
					delay: 0,
				}}
			>
				{@html info.filter((obj) => obj.language == $locale)[0].content}
			</span>
		{/if}
	</div>

	<img
		class="rounded-xl border shadow-xl shadow-gray-600 duration-500 sm:w-1/3"
		alt="Aventoura Cuba"
		src="https://majilpyhyrnscfrqujnn.supabase.co/storage/v1/object/public/static/media/upload/Articles/aventoura_cuba.jpg"
	/>

	<!-- <div
		class="relative flex sm:w-1/3 [&>*:nth-child(1)]:z-20 [&>*]:bg-white [&>*]:top-1/2 [&>:nth-child(1)]:-translate-y-1/2 [&>*:nth-child(4)]:left-32 [&>*:nth-child(4)]:-translate-y-[80%] [&>*:nth-child(3)]:translate-y-[30%] [&>*:nth-child(3)]:left-32 [&>*:nth-child(2)]:left-60 [&>*:nth-child(5)]:left-60 [&>*:nth-child(5)]:-translate-y-[120%]"
	>
		{#each select_random as o, i}
			{#if !loading}
			

				<div
					transition:fade={{
						duration: 500,
						y: 100,
						delay: 200 + i * 100,
					}}
					class="group absolute flex aspect-[1/1.5] w-[150px] overflow-hidden rounded-lg border border-transparent duration-500 hover:z-50 hover:border-custom-main"
				>
					<img
						class="object-cover"
						src={`${site.cloud}static/media/upload/_team/${team_members[o].media}`}
						alt={team_members[o].name}
					/>
					<div
						class="absolute bottom-0 flex h-8 w-full min-w-max items-center justify-center bg-black bg-opacity-30 text-xs text-white opacity-0 backdrop-blur-sm duration-500 group-hover:opacity-100"
					>
						{team_members[o].name}
					</div>
				</div>
			{/if}
		{/each}
	</div> -->
</section>
<section class="mb-20 overflow-hidden bg-white py-8">
	<div class="flex flex-col gap-10 px-4 sm:mx-auto">
		<div class="relative -m-3 flex max-w-6xl flex-wrap sm:mx-auto">
			<span class="mb-1 text-xl font-bold"
				>{@html $_('static.about.office_freiburg')}</span
			>
			<TinySlider gap="1rem">
				{#each team_members.filter((obj) => obj.office == 'freiburg') as a, i}
					<div
						class="group relative flex aspect-[1/2] h-[400px] cursor-pointer overflow-hidden rounded rounded-t-xl duration-300"
					>
						{#if a.media}
							<img
								src={`${site.cloud}static/media/upload/_team/${a.media}`}
								class="object-cover object-center duration-1000 group-hover:rotate-2 group-hover:scale-[105%]"
								alt="{a.name}'s Portrait"
							/>
						{:else}
							<div
								class="flex h-full w-full items-center justify-center bg-slate-200 text-slate-300 duration-1000 group-hover:rotate-2 group-hover:scale-[105%]"
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
								>
									<path
										fill="currentColor"
										d="M12 4a4 4 0 0 1 4 4a4 4 0 0 1-4 4a4 4 0 0 1-4-4a4 4 0 0 1 4-4m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4"
									/>
								</svg>
							</div>
						{/if}

						<div
							class="bg-gradient-white absolute bottom-0 left-0 w-full bg-gradient-to-t from-white to-transparent p-2 px-4 pt-5"
						>
							<h3 class="text-lg font-semibold leading-snug">
								{a.name}
							</h3>
							<p class="text-sm font-medium text-gray-600">
								{a.position}
							</p>
						</div>
					</div>
				{/each}
				<svelte:fragment slot="controls" let:setIndex let:currentIndex>
					<button
						on:click={() => setIndex(currentIndex - 1)}
						class="absolute top-1/2 -translate-y-1/2 opacity-30 duration-300 hover:scale-125 hover:opacity-100 sm:-left-5"
					>
						<Icon icon="mdi:chevron-left-circle" class="text-5xl" />
					</button>
					<button
						on:click={() => setIndex(currentIndex + 1)}
						class="absolute right-0 top-1/2 -translate-y-1/2 opacity-30 duration-300 hover:scale-125 hover:opacity-100 sm:-right-5"
					>
						<Icon
							icon="mdi:chevron-right-circle"
							class="text-5xl"
						/>
					</button>
				</svelte:fragment>
			</TinySlider>
		</div>

		<div class="relative -m-3 flex max-w-6xl flex-wrap sm:mx-auto">
			<span class="mb-1 text-xl font-bold"
				>{@html $_('static.about.office_havana')}</span
			>
			<TinySlider gap="1rem">
				{#each team_members.filter((obj) => obj.office == 'habana') as a, i}
					<div
						class="group relative flex aspect-[1/2] h-[400px] cursor-pointer overflow-hidden rounded rounded-t-xl duration-300"
					>
						{#if a.media}
							<img
								src={`${site.cloud}static/media/upload/_team/${a.media}`}
								class="object-cover object-center duration-1000 group-hover:rotate-2 group-hover:scale-[105%]"
								alt="{a.name}'s Portrait"
							/>
						{:else}
							<div
								class="flex h-full w-full items-center justify-center bg-slate-200 text-slate-300 duration-1000 group-hover:rotate-2 group-hover:scale-[105%]"
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
								>
									<path
										fill="currentColor"
										d="M12 4a4 4 0 0 1 4 4a4 4 0 0 1-4 4a4 4 0 0 1-4-4a4 4 0 0 1 4-4m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4"
									/>
								</svg>
							</div>
						{/if}

						<div
							class="bg-gradient-white absolute bottom-0 left-0 w-full bg-gradient-to-t from-white to-transparent p-2 px-4 pt-5"
						>
							<h3 class="text-lg font-semibold leading-snug">
								{a.name}
							</h3>
							<p class="text-sm font-medium text-gray-600">
								{a.position}
							</p>
						</div>
					</div>
				{/each}
				<svelte:fragment slot="controls" let:setIndex let:currentIndex>
					<button
						on:click={() => setIndex(currentIndex - 1)}
						class="absolute top-1/2 -translate-y-1/2 opacity-30 duration-300 hover:scale-125 hover:opacity-100 sm:-left-5"
					>
						<Icon icon="mdi:chevron-left-circle" class="text-5xl" />
					</button>
					<button
						on:click={() => setIndex(currentIndex + 1)}
						class="absolute right-0 top-1/2 -translate-y-1/2 opacity-30 duration-300 hover:scale-125 hover:opacity-100 sm:-right-5"
					>
						<Icon
							icon="mdi:chevron-right-circle"
							class="text-5xl"
						/>
					</button>
				</svelte:fragment>
			</TinySlider>
		</div>
	</div>
</section>
