<script>
	import { page } from '$app/stores';
	import { _, locale } from '$language/i18n';
	import { checkArray } from '$lib';
	import cookie from '$lib/cookies';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';

	export let results = [];
	export let query = '';
	export let placeholder = '';
	export let icon = '';
	export let name = 'location';
	export let icon_left = 'mdi:map-marker-outline';
	export let left = '';
	export let disabled = false;
	export let filter = () => {
		return [];
	};

	export let clear = () => {
		return [];
	};

	let focused = false,
		searchHistory = [];

	export let sel = () => {};

	const extract_loc = (loc) => {
		let _ret = loc;
		if ($locale == 'en') _ret = _ret.replace('La Habana', 'Havana');
		if ($locale == 'de') _ret = _ret.replace('La Habana', 'Havanna');

		return _ret;
	};

	const extract_label = (name) => {
		let _name = name.split('|');

		if ($locale === 'en' && _name.length >= 2) return _name[1];
		if ($locale === 'de' && _name.length >= 3) return _name[2];

		return _name[0];
	};

	let temp_list = [];
	let input;

	// Las localidades ya se filtran por supplier en la query a Supabase
	// (ver `load_locations` en header.svelte). Todas las que llegan son válidas.
	const check = (_code) => true;

	const addToHistory = (e) => {
		let _exists = searchHistory.filter((obj) => obj.Name == e.Name);

		if (_exists.length > 0) return null;

		if (searchHistory.length >= 5) searchHistory.pop();
		searchHistory = [query, ...searchHistory];

		$cookie.create('search_history', JSON.stringify(searchHistory));
	};

	onMount(async () => {
		let _sHistory = await $cookie.read('search_history');

		if (await _sHistory) searchHistory = JSON.parse(_sHistory);
	});
</script>

<div class="!z-[50] w-full">
	<div class="relative w-full">
		{#key icon_left}
			{#if icon_left}
				<Icon
					icon={icon_left}
					class="absolute text-2xl -translate-y-1/2 left-2 top-1/2 text-slate-500"
				/>
			{/if}
		{/key}
		<label for={name} class="hidden"></label>
		<input
			id={name}
			value={query?.Name ? query.Name : ''}
			{disabled}
			autocomplete="off"
			{placeholder}
			class="h-10 w-full rounded-lg border bg-gray-100 px-2 {icon_left
				? 'ps-10'
				: ''} {icon
				? 'pe-14'
				: ''} text-sm text-slate-800 placeholder:text-slate-800 disabled:opacity-70 disabled:cursor-not-allowed"
			on:input={(e) => {
				temp_list = [];
				results = filter(e.target.value);
			}}
			on:keydown={(e) => {
				try {
					if (e.code === 'ArrowDown' && checkArray(results)) {
						temp_list[0].focus();
						e.preventDefault();
					}
				} catch (error) {}
			}}
			on:focusin={(e) => {
				focused = true;
			}}
			on:focusout={(e) => {
				setTimeout(() => {
					focused = false;
				}, 200);
			}}
			bind:this={input}
		/>
		{#if icon}
			<Icon
				{icon}
				class="absolute text-2xl -translate-y-1/2 right-2 top-1/2 text-slate-500"
			/>
		{/if}
		{#if query}
			<button
				class="absolute -translate-y-1/2 right-9 top-1/2"
				on:click={() => {
					query = '';
					results = [];
					clear();
					icon_left = 'mdi:map-marker-outline';
				}}
			>
				<Icon icon="mdi:close" class="text-lg text-custom-error" />
			</button>
		{/if}
	</div>

	{#if focused}
		<search
			transition:fly={{ y: -20, duration: 500 }}
			class="absolute {left} left-0 z-50 mt-1 sm:max-h-[30rem] w-full sm:w-[74rem] divide-y overflow-y-auto rounded-0 sm:rounded-lg bg-white text-black shadow-lg shadow-slate-500"
		>
			{#if results.length == 0}
				<div
					class="!z-50 line-clamp-1 flex min-h-12 w-full items-center text-clip bg-custom-main p-2 py-3 text-sm text-white sm:min-h-10"
				>
					<span class="w-5 text-white me-2">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 24 24"
							><path
								fill="currentColor"
								d="M13.5 8H12v5l4.28 2.54l.72-1.21l-3.5-2.08zM13 3a9 9 0 0 0-9 9H1l3.96 4.03L9 12H6a7 7 0 0 1 7-7a7 7 0 0 1 7 7a7 7 0 0 1-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.9 8.9 0 0 0 13 21a9 9 0 0 0 9-9a9 9 0 0 0-9-9"
							/>
						</svg></span
					>
					{$_('global.search.search_history')}
				</div>
				{#if searchHistory.length == 0}
					<div
						class="flex items-center justify-center w-full text-sm bg-white min-h-48 text-slate-500"
					>
						{$_('global.search.search_no_history')}
					</div>
				{/if}
				{#each searchHistory as r, i}
					{@const icon = () => {
						if (!r.Desc) return 'mdi:world';

						if (r.type == 'H') return 'mdi:building';
						if (r.type == 'A') return 'mdi:airplane';

						return 'mdi:map-marker-outline';
					}}
					<button
						class="flex items-center w-full p-2 py-3 line-clamp-1 min-h-16 text-clip odd:bg-slate-50 hover:bg-slate-100 focus:border-0 focus:bg-slate-100 focus:outline-none sm:min-h-10"
						bind:this={temp_list[i]}
						on:click={() => {
							icon_left = icon();
							query = structuredClone(r);
							sel(query);

							addToHistory(query);
							results = [];
						}}
					>
						<span class="w-5 me-2 text-slate-500">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								viewBox="0 0 24 24"
								><path
									fill="currentColor"
									d="M13.5 8H12v5l4.28 2.54l.72-1.21l-3.5-2.08zM13 3a9 9 0 0 0-9 9H1l3.96 4.03L9 12H6a7 7 0 0 1 7-7a7 7 0 0 1 7 7a7 7 0 0 1-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.9 8.9 0 0 0 13 21a9 9 0 0 0 9-9a9 9 0 0 0-9-9"
								/>
							</svg>
						</span>
						<div
							class="flex items-center justify-between w-full px-1"
						>
							<div class="w-[80%]">
								<div
									class="ml-2 flex justify-start text-left text-sm {!r.Desc
										? 'font-bold'
										: ''}"
								>
									{#if !r.Desc}
										{@html $_('global.search.station')}
										{extract_loc(r.Name.trim())}
									{:else}
										{r.Name.trim()}
									{/if}
								</div>

								{#if r.Desc}
									<span
										class="flex justify-start h-4 ml-4 -mt-1 text-xs text-gray-400 line-clamp-1 text-clip"
									>
										{r.Desc.trim()}
									</span>
								{/if}
							</div>
							{#if r.hours}
								<span>
									<Icon
										icon="mdi:hours-24"
										class="text-xl min-w-6 text-slate-500"
									/>
								</span>
								<Tooltip type="light">
									{@html $_(
										`global.header.travel.combobox_24hours`,
									)}
								</Tooltip>
							{/if}
							{#if r.Loc}
								<span class="text-xs text-gray-400">
									{extract_loc(r.Loc)}
								</span>
							{/if}
						</div>
					</button>
				{/each}
			{/if}
			{#each results as r, i}
				{@const label = extract_label(r.Name)}
				{@const valid = $page?.params?.code ? check(r.Code) : true}
				{@const icon = () => {
					if (!r.Desc) return 'mdi:world';

					if (r.type == 'H') return 'mdi:building';
					if (r.type == 'A') return 'mdi:airplane';

					return 'mdi:map-marker-outline';
				}}

				{#if valid}
					<button
						class="flex items-center w-full p-2 py-3 line-clamp-1 min-h-16 text-clip odd:bg-slate-50 hover:bg-slate-100 focus:border-0 focus:bg-slate-100 focus:outline-none sm:min-h-10"
						bind:this={temp_list[i]}
						on:keydown={(e) => {
							if (
								e.code === 'ArrowDown' &&
								results.length > i + 1
							) {
								temp_list[i + 1].focus();
								e.preventDefault();
							}

							if (e.code === 'ArrowUp' && i > 0) {
								temp_list[i - 1].focus();
								e.preventDefault();
							} else if (e.code === 'ArrowUp' && i === 0) {
								input.focus();
								e.preventDefault();
							}
						}}
						on:click={() => {
							icon_left = icon();
							query = structuredClone(r);
							query.Name = label;
							sel(query);

							addToHistory(query);
						}}
					>
						<Icon
							icon={icon()}
							class="text-xl min-w-6 text-slate-500"
						/>
						<div
							class="flex items-center justify-between w-full px-1"
						>
							<div class="w-[80%]">
								<div
									class="ml-2 flex justify-start text-left text-sm {!r.Desc
										? 'font-bold'
										: ''}"
								>
									{#if !r.Desc}
										{@html $_('global.search.station')}
										{extract_loc(label.trim())}
									{:else}
										{label.trim()}
									{/if}
								</div>

								{#if r.Desc}
									<span
										class="flex justify-start h-4 ml-4 -mt-1 text-xs text-gray-400 line-clamp-1 text-clip"
									>
										{r.Desc.trim()}
									</span>
								{/if}
							</div>
							{#if r.hours}
								<span>
									<Icon
										icon="mdi:hours-24"
										class="text-xl min-w-6 text-slate-500"
									/>
								</span>
								<Tooltip type="light">
									{@html $_(
										`global.header.travel.combobox_24hours`,
									)}
								</Tooltip>
							{/if}
							{#if r.Loc}
								<span
									class="flex justify-end text-xs text-gray-400 min-w-32"
								>
									{extract_loc(r.Loc)}
								</span>
							{/if}
						</div>
					</button>
				{/if}
			{/each}
		</search>
	{/if}
</div>
