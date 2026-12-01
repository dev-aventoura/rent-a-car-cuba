<script>
	import { browser } from '$app/environment';
	import Icon from '@iconify/svelte';
	import { fade } from 'svelte/transition';
	export let modal = false;

	const hideBar = (v) => {
		if (!browser) return null;
		if (modal === undefined) return null;

		// if (v) document.body.style.overflowY = 'hidden';
		// else document.body.style.overflowY = 'auto';
	};

	export let close = () => {};

	$: hideBar(modal);
</script>

{#if modal}
	<div
		out:fade={{ duration: 100 }}
		class="fixed left-0 top-0 !z-[99999] flex h-screen w-screen items-center justify-center overflow-hidden"
	>
		<button
			class="absolute z-50 flex w-screen h-screen bg-black bg-opacity-40 backdrop-blur-sm"
			on:click={() => {
				modal = false;
				close();
			}}
		></button>
		<div
			transition:fade={{ duration: 100 }}
			class="z-50 w-screen text-black bg-white border rounded-lg shadow-xl cursor-default sm:w-auto"
		>
			<div
				class="flex justify-between w-full px-3 py-3 text-xl tracking-tighter border-b font-bolder"
			>
				<slot name="title"></slot>
				<button
					class="flex items-center justify-center w-6 text-gray-500 duration-200 rounded aspect-square hover:bg-gray-200 hover:text-black active:bg-gray-300"
					on:click={() => {
						modal = false;
						close();
					}}><Icon icon="mdi:close" class="text-2xl" /></button
				>
			</div>
			<div class="flex w-full h-full"><slot></slot></div>
		</div>
	</div>
{/if}
