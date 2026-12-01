<script>
	import Icon from '@iconify/svelte';
	import Select from 'svelte-select/Select.svelte';

	export let name;
	export let value;
	export let placeholder = 'Please select';
	export let label = '';
	export let chevron = false;
	export let required = false;
	export let clearable = true;
	export let items;
	export let multiple = false;
	export let showItemsIcon = false;
	export let showItemsImg = false;
	export let def_class = '';
	export let inputAttributes = {};

	export let change = () => {};
</script>

<div class="relative flex flex-col w-full">
	<Select
		{name}
		bind:value
		{placeholder}
		{clearable}
		groupBy={(item) => item.group}
		showChevron={chevron}
		{items}
		{multiple}
		{inputAttributes}
		on:change={(e) => {
			change(e);
		}}
		class="  {required && !value
			? ' !border-rose-300 hover:!border-rose-500'
			: ' !border-custom-main hover:!border-custom-main-dark'} min-h-12 duration-500 {def_class}"
	>
		<div slot="item" let:item let:index>
			{#if showItemsIcon}
				<div
					class="flex items-center justify-between gap-2 cursor-pointer"
				>
					{item.label}
					<Icon icon={item.icon} class="text-xl text-slate-700" />
				</div>
			{:else if showItemsImg}
				<div
					class="flex items-center justify-between gap-2 cursor-pointer"
				>
					{item.label}
					{#if item.img}
						<img
							alt={item.label}
							src={item.img}
							class="h-5 rounded aspect-video"
						/>
					{/if}
				</div>
			{:else}
				{item.label}
			{/if}
		</div>
	</Select>
	{#if label}
		<label
			for={name}
			class="absolute ml-3 -translate-y-[40%] bg-white px-1 text-xs {required &&
			!value
				? 'text-custom-error'
				: 'text-custom-main'} "
		>
			{label}
		</label>
	{/if}
</div>
