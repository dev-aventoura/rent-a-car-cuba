<script>
	import { rental } from '$lib/store/rental';
	import { Dropdown, DropdownItem } from 'flowbite-svelte';
	let currency = { menu: false };
	// console.log($rental.locale);
</script>

<div class="flex items-center gap-2 text-sm">
	{#if $rental.locale.currency}
		<div class="font-bold cursor-pointer text-slate-500 hover:text-black">
			<span
				class="flex items-center gap-1 px-2 py-1 text-xs text-white uppercase rounded-lg me-1 min-w-16 hover:bg-white hover:text-black"
			>
				<!-- <Icon icon="mdi:earth" class="text-2xl" /> -->
				<div class="text-xl font-bold">
					{@html $rental.locale.currency_symbol_text}
				</div>
				{$rental.locale.currency}
			</span>
			<!-- {sort_mode} -->
		</div>
		<Dropdown
			bind:open={currency.menu}
			class="w-[200px] overflow-hidden py-0"
			classContainer="dark:bg-white dark:text-black dark:border dark:border-slate-200 overflow-hidden"
			placement="bottom-end"
		>
			<DropdownItem
				defaultClass="font-medium py-2 text-sm  {$rental.locale
					.currency == 'EUR'
					? 'bg-custom-main text-white'
					: 'hover:bg-slate-100 focus:bg-slate-200'}"
				on:click={() => {
					$rental.locale.currency = 'EUR';
					$rental.locale.currency_symbol = '€';
					$rental.locale.currency_symbol_text = '&euro;';
					$rental.locale.rateYoN = 'Y';

					currency.menu = false;

					// goto('/');
				}}
			>
				<div
					class="flex w-full items-center justify-between px-3 [&>img]:aspect-[1.3/1] [&>img]:w-6 [&>img]:rounded"
				>
					<div class="text-xl font-bold">&euro;</div>
					EURO
				</div>
			</DropdownItem>
			<DropdownItem
				defaultClass="font-medium py-2 text-sm {$rental.locale
					.currency == 'USD'
					? 'bg-custom-main text-white'
					: 'hover:bg-slate-100 focus:bg-slate-200'}"
				on:click={() => {
					$rental.locale.currency = 'USD';
					$rental.locale.currency_symbol = '$';
					$rental.locale.currency_symbol_text = '&dollar;';
					$rental.locale.rateYoN = 'n';

					currency.menu = false;

					// goto('/');
				}}
			>
				<div
					class="flex w-full items-center justify-between px-3 [&>img]:aspect-[1.3/1] [&>img]:w-6 [&>img]:rounded"
				>
					<div class="text-xl font-bold">&dollar;</div>
					USD
				</div>
			</DropdownItem>
		</Dropdown>
	{:else}
		<svg
			xmlns="http://www.w3.org/2000/svg"
			class="w-6 h-6 text-white"
			viewBox="0 0 24 24"
			><path
				fill="none"
				stroke="currentColor"
				stroke-dasharray="16"
				stroke-dashoffset="16"
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M12 3c4.97 0 9 4.03 9 9"
				><animate
					fill="freeze"
					attributeName="stroke-dashoffset"
					dur="0.2s"
					values="16;0"
				/><animateTransform
					attributeName="transform"
					dur="1.5s"
					repeatCount="indefinite"
					type="rotate"
					values="0 12 12;360 12 12"
				/></path
			></svg
		>
	{/if}
</div>
