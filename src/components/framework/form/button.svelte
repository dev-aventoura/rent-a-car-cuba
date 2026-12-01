<script>
	import Icon from '@iconify/svelte';

	export let icon = null;
	export let size = 'normal';
	export let disabled = false;
	export let dropdown = [];
	export let over_class = '';

	let menu = false;

	export let onClick = () => {};
</script>

<div class="flex h-8 {size === 'sm' ? 'h-7 text-sm' : 'h-9'} relative">
	<button
		{disabled}
		on:click={() => {
			onClick();
		}}
		class="{over_class} flex items-center justify-center gap-2 rounded-lg border {dropdown.length !==
		0
			? 'rounded-r-none'
			: ''} bg-indigo-500 px-2 py-1 text-white opacity-100 hover:opacity-80 active:opacity-100 active:ring disabled:ring-transparent disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-400"
	>
		<slot />
		{#if icon}
			<Icon {icon} class="text-xl" />
		{/if}
	</button>

	{#if dropdown.length !== 0}
		<button
			on:click={() => {
				menu ^= true;
			}}
			on:blur={() => {
				setTimeout(() => {
					menu = false;
				}, 50);
			}}
			class="{over_class} my-[1px] flex items-center rounded-r bg-indigo-500 px-1 text-white opacity-100 hover:opacity-80 active:ring"
		>
			<Icon icon="mdi:chevron-down" class="text-2xl" />
		</button>

		<ul
			class="absolute z-50 top-full w-full flex-col rounded mt-1 bg-white text-sm text-slate-400 min-w-min border {menu
				? 'flex'
				: 'hidden'}"
		>
			{#each dropdown as d}
				{#if d === 'separator'}
					<hr class="my-1" />
				{:else}
					<button
						on:mousedown={() => {
							menu = false;
							d.action();
						}}
						class="flex min-w-max items-center justify-between gap-2 px-2 py-2 hover:bg-indigo-100 hover:text-black active:bg-indigo-500 active:text-white"
					>
						{d.label}
						<Icon icon={d.icon} class="text-xl" />
					</button>
				{/if}
			{/each}
		</ul>
	{/if}
</div>
