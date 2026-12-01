<script>
	import Icon from '@iconify/svelte';
	export let data;
	// console.log(data);
	const get_data = async (table, where = null) => {
		const _info = await data.supabase
			.from(table)
			.select('*', { count: 'exact', head: true });

		// if (_error) console.log(_error);
		return _info.count;
	};

	let main_info = [
		{
			title: 'Unique clients',
			value: get_data('site_clients'),
			icon: 'mdi:user-group-outline',
		},
		{
			title: 'Unique reservations',
			value: get_data('site_rental'),
			icon: 'mdi:receipt-text-clock-outline',
		},
		{ title: '', value: '' },
		{ title: '', value: '' },
		{ title: '', value: '' },
	];
</script>

<div class="flex w-full flex-col gap-10 px-10">
	<div class="flex w-full justify-evenly">
		{#each main_info as a, i}
			<div
				class="flex aspect-video w-[18%] cursor-pointer select-none rounded-b-md rounded-t-lg border border-b-4 border-b-indigo-500 text-sm shadow-xl duration-500 hover:scale-105"
			>
				{#await a.value}
					<div class="m-auto w-10">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 24 24"
							class="text-indigo-500"
							><path
								fill="currentColor"
								d="M12 2A10 10 0 1 0 22 12A10 10 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8A8 8 0 0 1 12 20Z"
								opacity="0.5"
							/><path
								fill="currentColor"
								d="M20 12h2A10 10 0 0 0 12 2V4A8 8 0 0 1 20 12Z"
								><animateTransform
									attributeName="transform"
									dur="1s"
									from="0 12 12"
									repeatCount="indefinite"
									to="360 12 12"
									type="rotate"
								/></path
							></svg
						>
					</div>
				{:then val}
					<div
						class="flex h-full w-full items-center justify-between p-5"
					>
						<div class="flex flex-col">
							<div class="">
								{a.title}
							</div>
							<div class="text-3xl">{val}</div>
						</div>
						{#if a.icon}
							<div class="me-5 rounded-xl bg-indigo-50 p-1">
								<Icon
									icon={a.icon}
									class="text-3xl text-indigo-500"
								/>
							</div>
						{/if}
					</div>
				{/await}
			</div>
		{/each}
	</div>
	<div class="mx-7 flex min-h-[50vh] gap-5">
		<div
			class="flex h-full w-3/4 cursor-pointer select-none rounded-lg border text-sm shadow-xl"
		></div>
		<div
			class="flex h-full w-1/4 cursor-pointer select-none rounded-lg border text-sm shadow-xl"
		></div>
	</div>
</div>
