<script>
	import { countryAPI } from '$lib';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';

	// Test
	// export let data;

	export let value = null;
	export let type = 'input';
	export let placeholder = null;
	export let name = null;
	export let label = null;
	export let icon = null;
	export let tooltip = null;
	export let tooltip_button = null;
	export let required = false;
	export let autocomplete = 'on';
	export let disabled = false;
	export let button = null;
	export let i18n = null;
	export let i18n_flags = false;
	export let height = 'h-10';
	export let def_class = '';
	export let min = null;
	export let max = null;
	export let pattern = null;
	export let action = () => {};
	export let change = () => {};

	let languages = null;
	if (i18n)
		languages = {
			active: i18n[0],
			list: i18n,
			menu: false,
			flags: Promise,
		};

	if (i18n && i18n_flags) {
		languages.flags = fetch(
			`${countryAPI}name.alpha?codes=${languages.list.join()}&fields=name,flags,cca2`,
		).then((x) => x.json());
	}
</script>

<div class="relative flex flex-col w-full group">
	<div class="relative flex w-full peer">
		<input
			id={name}
			{name}
			{type}
			{required}
			{placeholder}
			{value}
			{min}
			{disabled}
			{max}
			{autocomplete}
			{pattern}
			on:input={(e) => {
				change(e);
			}}
			class="{def_class} h-12 peer {type === 'number'
				? 'w-32 pl-7'
				: type === 'date'
					? 'pl-4 w-full pe-3'
					: 'w-full pe-10'} {height} focus:ring-[1px] focus:ring-offset-1 focus:ring-custom-main text-sm border rounded-lg pl-5 placeholder:font-normal focus:ring-offset-transparent focus:outline-none {button
				? 'rounded-r-none'
				: ''} {required
				? 'invalid:border-rose-100  invalid:hover:border-rose-500'
				: ''} duration-500 hover:border-custom-main"
		/>
		{#if label}
			<label
				for={name}
				class="absolute px-1 ml-3 text-xs -translate-y-1/2 bg-white rounded-lg text-custom-main peer-invalid:text-custom-error"
			>
				{label}
			</label>
		{/if}
		{#if tooltip}
			<Tooltip class="min-w-max" type="light" arrow={true}>
				{tooltip}
			</Tooltip>
		{/if}
		{#if icon && type != 'date'}
			<Icon
				{icon}
				class="absolute {type === 'number'
					? 'left-1'
					: button
						? 'right-12'
						: 'right-3'} top-1/2 -translate-y-1/2 text-2xl text-slate-500 opacity-50 group-hover:opacity-100 peer-focus:opacity-100 duration-500"
			/>
		{/if}
		{#if button}
			<button
				class="flex items-center justify-center h-10 bg-indigo-500 rounded-r-lg group aspect-square hover:bg-indigo-700"
				on:click={() => {
					action();
				}}
			>
				<Icon
					icon={button}
					class="text-2xl text-white duration-200 group-hover:scale-110"
				/>
			</button>
			{#if tooltip_button}
				<Tooltip class="min-w-max" type="light" arrow={true}>
					{tooltip_button}
				</Tooltip>
			{/if}
		{/if}

		{#if i18n}
			{#await languages.flags}
				<!-- promise is pending -->
			{:then value}
				<div
					class="absolute flex items-center gap-1 -translate-y-1/2 right-2 top-1/2"
				>
					<div
						class="me-2 flex gap-2 bg-white duration-300 transition-all {languages.menu
							? 'flex opacity-100'
							: 'hidden opacity-0'}"
					>
						{#each languages.list as l}
							<button
								on:click={() => {
									languages.active = l;
									languages.menu = false;
								}}
								class="relative flex items-center justify-center w-6 overflow-hidden text-xs font-bold uppercase duration-200 border rounded-lg aspect-square hover:bg-indigo-500 hover:text-white"
							>
								{#if i18n_flags}
									{@const flag = value.filter(
										(obj) => obj.cca2.toLowerCase() === l,
									)[0]}
									<img
										src={flag.flags.svg}
										alt={flag.name.common}
										class="absolute object-cover h-6 aspect-video"
									/>
								{:else}
									{l}
								{/if}
							</button>
						{/each}
					</div>
					<div class="flex w-1 h-5 border-l border-l-slate-200" />
					<button
						on:click={() => {
							languages.menu ^= true;
						}}
						class="relative flex items-center justify-center w-6 overflow-hidden text-xs font-bold uppercase duration-200 border rounded-lg aspect-square hover:bg-indigo-500 hover:text-white"
					>
						{#if i18n_flags}
							{@const flag = value.filter(
								(obj) =>
									obj.cca2.toLowerCase() === languages.active,
							)[0]}

							<img
								src={flag.flags.svg}
								alt={flag.name.common}
								class="absolute object-cover h-6 aspect-video"
							/>
						{:else}
							{languages.active}
						{/if}
					</button>
				</div>
			{/await}
		{/if}
	</div>
</div>
