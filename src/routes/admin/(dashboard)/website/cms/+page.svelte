<script>
	import { goto } from '$app/navigation';
	import Icon from '@iconify/svelte';
	import { admin_menu } from './../../../config/menu.js';
</script>

<div class="flex w-full justify-center p-10">
	<div class="flex h-full flex-wrap gap-5">
		{#each admin_menu[2].submenu[0].submenu as e}
			<button
				on:click={() => {
					if (!e.active) return false;
					goto(e.url);
				}}
				disabled={!e.active}
				class="group flex h-[200px] w-[200px] flex-col items-center justify-between overflow-hidden rounded-lg border shadow duration-300 hover:bg-slate-100 disabled:saturate-0 disabled:hover:blur-[2px]"
			>
				<div
					class="flex h-full w-full items-center justify-center text-slate-500 duration-500 group-hover:scale-110"
				>
					<Icon icon={e.icon} class="text-7xl" />
				</div>
				<hr />
				<div class="flex w-full justify-center bg-white py-2 text-sm">
					{e.label}
				</div>
			</button>
		{/each}
	</div>
</div>
