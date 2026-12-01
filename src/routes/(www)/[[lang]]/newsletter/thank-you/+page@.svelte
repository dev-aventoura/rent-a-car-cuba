<script>
	import { goto } from '$app/navigation';
	import { _ } from '$language/i18n';
	import { rental } from '$lib/store/rental';
	import '$root/app.css';

	export let data;
</script>

<svelte:head>
	<title>{$_('global.thank_you')} - {$_('global.site.title')}</title>
</svelte:head>

{#if data.unique}
	<div class="flex h-screen w-screen text-gray-600">
		<div class="flex flex-col items-center justify-center">
			<img
				alt="Rent-a-car-Cuba Logo"
				src="/logo_128.webp"
				class="mb-6 w-24"
			/>
			<h1 class="text-4xl font-extrabold text-black">
				{@html $_('newsletter.already_registered')}
			</h1>
			<p>{$rental.newsletter.email}</p>

			<button
				class="mt-5 rounded-lg bg-custom-main px-4 py-2 text-white duration-300 hover:bg-black"
				on:click={() => {
					goto('/');
				}}
			>
				{$_('rental.confirm.done_button')}
			</button>
		</div>
	</div>
{:else}
	<div class="text-gray-600">
		<div
			class="flex h-screen w-screen flex-col items-center justify-center"
		>
			<img
				alt="Rent-a-car-Cuba Logo"
				src="/logo_128.webp"
				class="mb-6 w-24"
			/>
			<h1 class="text-4xl font-extrabold text-black">
				{$_('newsletter.check_your_email')}
			</h1>
			<p>{$rental.newsletter.email}</p>
			<p class="mt-5 max-w-2xl text-center">
				{@html $_('newsletter.confirmation')}
			</p>
			<button
				class="mt-5 rounded-lg bg-custom-main px-4 py-2 text-white duration-300 hover:bg-black"
				on:click={() => {
					goto('/');
				}}
			>
				{$_('rental.confirm.done_button')}
			</button>
		</div>

		<div class="absolute bottom-5 flex w-full justify-center gap-5">
			<svg width="32" height="32" fill="none" class="flex-none"
				><path
					d="M8.75 3.5H22V2H8.75v1.5zM3.5 23.25V8.75H2v14.5h1.5zM23 28.5h-2V30h2v-1.5zm-12 0H8.75V30H11v-1.5zm10 0h-5V30h5v-1.5zm-5 0h-5V30h5v-1.5zM2 23.25A6.75 6.75 0 008.75 30v-1.5a5.25 5.25 0 01-5.25-5.25H2zM23 30a5 5 0 005-5h-1.5a3.5 3.5 0 01-3.5 3.5V30zM22 3.5A4.5 4.5 0 0126.5 8H28a6 6 0 00-6-6v1.5zM8.75 2A6.75 6.75 0 002 8.75h1.5c0-2.9 2.35-5.25 5.25-5.25V2z"
					class="fill-gray-400"
				></path><path
					d="M14.75 12.75a2 2 0 012-2h10.5a2 2 0 012 2v7.5a2 2 0 01-2 2h-10.5a2 2 0 01-2-2v-7.5z"
					class="stroke-gray-600"
					stroke-width="1.5"
				></path><path
					d="M15.5 11.5l4.512 3.992a3 3 0 003.976 0L28.5 11.5"
					class="stroke-gray-600"
					stroke-width="1.5"
				></path><path
					d="M9 11v4M9 19v.01"
					class="stroke-gray-600"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				></path></svg
			>
			<div class="max-w-lg text-sm">
				{@html $_('newsletter.spam')}
			</div>
		</div>
	</div>
{/if}
