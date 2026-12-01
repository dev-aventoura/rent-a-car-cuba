<script>
	import { site } from '$config/config';
	import { locale } from '$language/i18n';
	import cookie from '$lib/cookies';
	import { Dropdown, DropdownItem } from 'flowbite-svelte';
	let lang = { menu: false };
</script>

<div class="flex items-center gap-2 text-sm">
	<div class="font-bold cursor-pointer text-slate-500 hover:text-black">
		<span
			class="flex items-center gap-1 px-2 py-1 text-xs text-white uppercase rounded-lg me-1 min-w-16 hover:bg-white hover:text-black"
		>
			<!-- <Icon icon="mdi:earth" class="text-2xl" /> -->
			<svg
				class="w-6"
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				><path
					fill="currentColor"
					d="M17.9 17.39c-.26-.8-1.01-1.39-1.9-1.39h-1v-3a1 1 0 0 0-1-1H8v-2h2a1 1 0 0 0 1-1V7h2a2 2 0 0 0 2-2v-.41a7.984 7.984 0 0 1 2.9 12.8M11 19.93c-3.95-.49-7-3.85-7-7.93c0-.62.08-1.22.21-1.79L9 15v1a2 2 0 0 0 2 2m1-16A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2"
				/></svg
			>
			{$locale}
		</span>
		<!-- {sort_mode} -->
	</div>
	<Dropdown
		bind:open={lang.menu}
		class="w-[200px] overflow-hidden py-0"
		classContainer="dark:bg-white dark:text-black dark:border dark:border-slate-200 overflow-hidden"
		placement="bottom-end"
	>
		{#each site.languages as l}
			<DropdownItem
				defaultClass="font-medium py-2 text-sm {$locale === l.id
					? 'bg-custom-main text-white'
					: 'hover:bg-slate-100 focus:bg-slate-200'}"
				on:click={() => {
					$locale = l.id;
					// $locale = l.id;
					lang.menu = false;

					$cookie.create('site_lang', l.id);
				}}
			>
				<div
					class="flex w-full items-center justify-between px-3 [&>img]:aspect-[1.3/1] [&>img]:w-6 [&>img]:rounded"
				>
					{l.name}
					{#if l.id === 'es'}
						<img alt="German Flag" src="/images/flags/es.svg" />
					{:else if l.id === 'en'}
						<img alt="German Flag" src="/images/flags/gb.svg" />
					{:else if l.id === 'de'}
						<img alt="German Flag" src="/images/flags/de.svg" />
					{/if}
				</div>
			</DropdownItem>
		{/each}
	</Dropdown>
</div>
