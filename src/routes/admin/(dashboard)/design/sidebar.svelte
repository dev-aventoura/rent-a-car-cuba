<script>
	import { page } from '$app/stores';
	import Icon from '@iconify/svelte';
	import { admin_menu } from './../../config/menu.js';

	let menu_openned = [];

	admin_menu.forEach((a) => {
		let label = a.label.toLowerCase();

		if ($page.route.id.includes(label)) a.open = true;
	});
</script>

<div
	class="group fixed left-0 top-0 z-50 flex h-screen w-16 flex-col items-start justify-between overflow-hidden overflow-y-auto border-r-2 border-r-gray-500 bg-gray-900 text-gray-200 duration-300 hover:w-52"
>
	<section
		class="mt-2 flex h-12 w-full select-none flex-col items-center justify-center px-2 py-2 text-2xl font-bold duration-300"
	>
		<img
			src="/favicon.png"
			alt="Admin Logo"
			class="absolute w-6 rounded opacity-100 duration-300 group-hover:opacity-0"
		/>

		<div
			class="flex flex-col items-center justify-center opacity-0 duration-300 group-hover:opacity-100"
		>
			<div class="min-w-max">Rent-a-car-Cuba</div>
			<div class="-mt-4 flex text-[10px] font-normal uppercase">
				admin
			</div>
		</div>
	</section>

	<section
		class="mt-2 flex h-full w-full flex-col items-start gap-2 px-2 text-sm"
	>
		{#each admin_menu as m, i}
			<section
				class="ml-2 flex flex-col gap-1 transition-all duration-500"
			>
				<span
					class="relative items-center select-none mt-3 mb-3 {i === 0
						? 'hidden'
						: 'flex'}"
				>
					<hr class="flex w-full border-t border-gray-700" />
					<span
						class="absolute left-1/2 -translate-x-1/2 bg-gray-900 px-2 text-xs text-slate-500 opacity-0 group-hover:opacity-100"
						>{m.label}</span
					>
					<button
						on:click={() => {
							admin_menu[i].open = !admin_menu[i].open;
						}}
						class="absolute -right-4 bg-gray-900 px-2 text-lg text-slate-500 opacity-0 duration-300 hover:text-slate-200 group-hover:opacity-100"
						><Icon
							icon={admin_menu[i].open == true
								? 'mdi:chevron-up-circle'
								: 'mdi:chevron-down-circle'}
						/></button
					>
				</span>
				<div class="{admin_menu[i].open ? '' : 'h-0'} overflow-hidden">
					{#each m.submenu as s}
						{@const is_active = $page.url.pathname === s.url}
						<!-- {#if is_active}{void (menu_openned[m.label] = true) ||
							''}{/if}
					{#if s.active} -->
						<a
							href={s.active ? s.url : '#'}
							class:active={is_active}
							class="relative bg-transparent p-1 text-gray-400 rounded hover:bg-gray-700 {s.active
								? 'hover:text-white'
								: 'hover:text-slate-600'} flex items-center gap-2 duration-300"
						>
							<Icon icon={s.icon} class="text-2xl" />
							<span class="hidden w-32 px-2 group-hover:flex">
								{s.label}
							</span>
						</a>
						<!-- {/if} -->
					{/each}
				</div>
			</section>
		{/each}
	</section>
	<section
		class="mb-2 ml-2 mt-2 flex h-full w-full flex-col items-start justify-end gap-2 px-2 text-sm"
	>
		<a
			href="/"
			target="_blank"
			class="relative flex items-center gap-2 rounded bg-transparent p-1 text-gray-400 duration-300 hover:bg-gray-700 hover:text-white"
		>
			<Icon icon="mdi:web" class="text-2xl" />
			<span
				class="hidden w-32 items-center justify-between gap-5 px-2 group-hover:flex"
			>
				Website <Icon icon="mdi:external-link" class="text-sm" />
			</span>
		</a>
		<a
			href="/admin/settings/users"
			class:active={$page.url.pathname === '/admin/settings/users'}
			class="relative flex items-center gap-2 rounded bg-transparent p-1 text-gray-400 duration-300 hover:bg-gray-700 hover:text-white"
		>
			<Icon icon="mdi:person-multiple" class="text-2xl" />
			<span class="hidden w-32 px-2 group-hover:flex"> Users </span>
		</a>
		<a
			href="/admin/website/logs"
			class:active={$page.url.pathname === '/admin/website/logs'}
			class="relative flex items-center gap-2 rounded bg-transparent p-1 text-gray-400 duration-300 hover:bg-gray-700 hover:text-white"
		>
			<Icon icon="mdi:view-list" class="text-2xl" />
			<span class="hidden w-32 px-2 group-hover:flex"> Logs </span>
		</a>
		<a
			href="/admin/settings"
			class:active={$page.url.pathname === '/admin/settings'}
			class="relative flex items-center gap-2 rounded bg-transparent p-1 text-gray-400 duration-300 hover:bg-gray-700 hover:text-white"
		>
			<Icon icon="mdi:cog" class="text-2xl" />
			<span class="hidden w-32 px-2 group-hover:flex"> Settings </span>
		</a>
		<hr class="-ml-2 flex w-full border-t border-gray-700" />
		<a
			href="/admin/logout"
			class="relative flex items-center gap-2 rounded bg-transparent p-1 text-rose-400 duration-300 hover:bg-rose-400 hover:text-white"
		>
			<Icon icon="mdi:logout" class="text-2xl" />
			<span class="hidden w-32 px-2 group-hover:flex"> Logout </span>
		</a>
	</section>
</div>

<style type="postcss">
	.active {
		@apply bg-gray-100 text-gray-800;
	}
</style>
