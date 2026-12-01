<script>
	import { _ } from '$language/i18n';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';
	export let rating;
</script>

<div
	class="aspect-[1.1/1] w-[125px] z-0 scale-75 select-none {!rating
		? 'saturate-0 opacity-30'
		: ''} duration-500 hover:scale-90 cursor-pointer"
>
	<div class="h-full w-full p-3">
		<div
			class="flex h-full w-full rounded-lg border bg-gradient-to-b from-sky-500 to-sky-600 px-2 text-white shadow-xl"
		>
			{#if rating}
				<div
					class="mt-[5px] flex justify-center text-5xl tracking-tighter"
				>
					{rating}
				</div>
				<span
					class="font-condensed ml-[4px] mt-[9px] flex w-full !justify-center !text-justify text-sm font-bold uppercase leading-tight"
				>
					stars rating
				</span>
			{:else}
				<div
					class="mt-3 flex max-h-10 w-full items-center justify-center text-center text-sm tracking-tighter"
				>
					{$_('ratings.unrated')}
				</div>
			{/if}
		</div>
	</div>
	<div
		class="absolute left-0 top-[57%] flex h-6 w-full items-center justify-evenly rounded-lg bg-gradient-to-b from-sky-700 to-sky-800 text-white shadow-xl"
	>
		{#each Array(5) as a, i}
			<Icon
				icon="mdi:star"
				class="text-xl {i < rating
					? 'text-amber-500'
					: 'text-gray-400'}"
			/>
		{/each}
	</div>
</div>
{#if !rating}
	<Tooltip type="light" class="z-50 min-w-max text-sm">
		{$_('ratings.unrated_tooltip')}
	</Tooltip>
{/if}
