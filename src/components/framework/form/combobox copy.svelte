<script>
	import { _ } from '$language/i18n';
	import { checkArray } from '$lib';
	import { rental } from '$lib/store/rental';
	import { suppliers } from '$lib/store/suppliers';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';
	import { fly } from 'svelte/transition';
	export let results = [];
	export let query = '';
	export let placeholder = '';
	export let icon = '';
	export let name = 'location';
	export let icon_left = 'mdi:map-marker-outline';
	export let left = '';
	export let items = [];
	export let filter = () => {
		return [];
	};

	export let clear = () => {
		return [];
	};

	let focused = false,
		active_loc = null;

	export let sel = () => {};

	const extract_label = (name) => {
		//let tmp = name.split('(')[0];
		// let tmp = name.split('>');

		return name;
		//if (tmp[1]) return tmp[1];
		//return tmp;
	};

	let temp_list = [];
	let input;

	const check = (code) => {
		let supplier =
			$suppliers[$rental.data.supplier_id]?.SupplierLocations
				?.SupplierLocation;
		let match = supplier.filter((obj) => obj.LocationCode === code);

		if (checkArray(match)) return true;
		return false;
	};
</script>

<div class="!z-50 w-full">
	<div class="relative w-full">
		{#if icon_left}
			<Icon
				icon={icon_left}
				class="absolute left-2 top-1/2 -translate-y-1/2 text-2xl text-slate-500"
			/>
		{/if}
		<label for={name} class="hidden"></label>
		<input
			id={name}
			value={query?.Name ? query.Name : ''}
			{placeholder}
			class="h-10 w-full rounded-lg border bg-gray-100 px-2 {icon_left
				? 'ps-8'
				: ''} {icon
				? 'pe-14'
				: ''} text-sm text-slate-800 placeholder:text-slate-800"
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
				// setTimeout(() => {
				// 	focused = false;
				// }, 200);
			}}
			bind:this={input}
		/>
		{#if icon}
			<Icon
				{icon}
				class="absolute right-2 top-1/2 -translate-y-1/2 text-2xl text-slate-500"
			/>
		{/if}
		{#if query}
			<button
				class="absolute right-9 top-1/2 -translate-y-1/2"
				on:click={() => {
					query = '';
					results = [];
					clear();
				}}
			>
				<Icon icon="mdi:close" class="text-lg text-rose-500" />
			</button>
		{/if}
	</div>

	{#if focused}
		<div
			in:fly={{
				y: -20,

				duration: 300,
			}}
			out:fly={{
				y: -20,

				duration: 300,
			}}
			class="absolute flex gap {left} -left-12 z-50 mt-2 h-80 w-[80rem] divide-y rounded-lg border overflow-hidden bg-white text-black shadow-2xl shadow-black"
		>
			<div
				class="flex w-1/3 flex-col items-start justify-start gap-1 overflow-y-auto border-r-2 p-1 shadow-xl"
			>
				{#each items.filter((obj) => obj.type == 'P') as l, i}
					<button
						type="button"
						class="flex w-full items-center justify-between duration-300 px-1 rounded hover:bg-custom-accent hover:text-white {active_loc ==
						l.Code
							? 'bg-custom-accent text-white'
							: ''}"
						on:click={() => {
							query = '';
							results = [];

							active_loc = l.Code;
							clear();
						}}
					>
						{l.Name}
						<span class="text-xs text-slate-400">
							{l.Code}
						</span>
					</button>
				{/each}
			</div>
			<div
				class="flex w-2/3 flex-col items-start justify-start gap-1 overflow-y-auto p-1"
			>
				{#if active_loc && results.length == 0}
					{#each items.filter((obj) => obj.Type == 'L' && obj.Code == active_loc) as l, i}
						{@const label = extract_label(l.Name)}
						{@const icon = () => {
							if (!l.Desc) return 'mdi:world';

							let name = l.Name.toLowerCase();
							if (name.includes('hotel')) return 'mdi:building';
							if (name.includes('aero')) return 'mdi:airplane';

							return 'mdi:map-marker-outline';
						}}

						<button
							bind:this={temp_list[i]}
							on:click={() => {
								query = l;
								sel(query);
								results = [];
								focused = false;
							}}
							type="button"
							class="group flex w-full items-center justify-between rounded px-1 duration-300 hover:bg-custom-accent hover:text-white"
						>
							<div
								class="flex w-full items-center justify-between px-1"
							>
								<div class="flex min-w-max items-center gap-1">
									<Icon
										icon={icon()}
										class="min-w-6 text-xl text-slate-500 duration-300 group-hover:text-white"
									/>
									{label.trim()}
								</div>
								<div class="w-full">
									{#if l.Desc}
										<span
											class="ml-4 line-clamp-1 flex h-4 justify-start text-clip text-xs text-gray-400"
										>
											{l.Desc.trim()}
										</span>
									{/if}
								</div>
								{#if l.hours}
									<span>
										<Icon
											icon="mdi:hours-24"
											class="min-w-6 text-xl text-slate-500"
										/>
									</span>
									<Tooltip type="light">
										{@html $_(
											'global.header.travel.combobox_24hours'
										)}
									</Tooltip>
								{/if}
								{#if l.Loc}
									<span
										class="min-w-max text-xs text-gray-400"
									>
										{l.Loc}
									</span>
								{/if}
							</div>
						</button>
					{/each}
				{:else}
					{#each results.filter((obj) => obj.Type == 'L') as l, i}
						{@const label = extract_label(l.Name)}
						<!-- {@const valid = $page?.params?.code ? check(r.Code) : true} -->
						{@const icon = () => {
							if (!l.Desc) return 'mdi:world';

							let name = l.Name.toLowerCase();
							if (name.includes('hotel')) return 'mdi:building';
							if (name.includes('aero')) return 'mdi:airplane';

							return 'mdi:map-marker-outline';
						}}

						<button
							bind:this={temp_list[i]}
							on:click={() => {
								query = l;
								sel(query);
								results = [];
								focused = false;
							}}
							type="button"
							class="group flex w-full items-center justify-between rounded px-1 duration-300 hover:bg-custom-accent hover:text-white"
						>
							<div
								class="flex w-full items-center justify-between px-1"
							>
								<div class="flex min-w-max items-center gap-1">
									<Icon
										icon={icon()}
										class="min-w-6 text-xl text-slate-500 duration-300 group-hover:text-white"
									/>
									{label.trim()}
								</div>
								<div class="w-full">
									{#if l.Desc}
										<span
											class="ml-4 line-clamp-1 flex h-4 justify-start text-clip text-xs text-gray-400"
										>
											{l.Desc.trim()}
										</span>
									{/if}
								</div>
								{#if l.hours}
									<span>
										<Icon
											icon="mdi:hours-24"
											class="min-w-6 text-xl text-slate-500"
										/>
									</span>
									<Tooltip type="light">
										{@html $_(
											'global.header.travel.combobox_24hours'
										)}
									</Tooltip>
								{/if}
								{#if l.Loc}
									<span
										class="min-w-max text-xs text-gray-400"
									>
										{l.Loc}
									</span>
								{/if}
							</div>
						</button>
					{/each}
				{/if}
			</div>
			<!-- {#each results as r, i}
				<a href={r.link} class="flex h-10 p-2 hover:bg-slate-100"
					>{r.name}</a
				>
			{/each} -->
			<!-- {#each results as r, i}
				{@const label = extract_label(r.Name)}
				{@const valid = $page?.params?.code ? check(r.Code) : true}
				{@const icon = () => {
					if (!r.Desc) return 'mdi:world';

					let name = r.Name.toLowerCase();
					if (name.includes('hotel')) return 'mdi:building';
					if (name.includes('aero')) return 'mdi:airplane';

					return 'mdi:map-marker-outline';
				}}
				{#if valid}
					<button
						class="line-clamp-1 flex min-h-10 w-full items-center text-clip p-2 py-3 hover:bg-slate-100 focus:border-0 focus:bg-slate-100 focus:outline-none"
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
							query = r;
							sel(query);
							results = [];
						}}
					>
						<Icon
							icon={icon()}
							class="min-w-6 text-xl text-slate-500"
						/>
						<div
							class="flex w-full items-center justify-between px-1"
						>
							<div class="w-[80%]">
								<div
									class="ml-2 flex justify-start text-left text-sm {!r.Desc
										? 'font-bold'
										: ''}"
								>
									{#if !r.Desc}All stations in{/if}
									{label.trim()}
								</div>

								{#if r.Desc}
									<span
										class="-mt-1 ml-4 line-clamp-1 flex h-4 justify-start text-clip text-xs text-gray-400"
									>
										{r.Desc.trim()}
									</span>
								{/if}
							</div>
							{#if r.hours}
								<span>
									<Icon
										icon="mdi:hours-24"
										class="min-w-6 text-xl text-slate-500"
									/>
								</span>
								<Tooltip type="light">
									{@html $_(
										'global.header.travel.combobox_24hours'
									)}
								</Tooltip>
							{/if}
							{#if r.Loc}
								<span class="text-xs text-gray-400">
									{r.Loc}
								</span>
							{/if}
						</div>
					</button>
				{/if}
			{/each} -->
		</div>
	{/if}
</div>
