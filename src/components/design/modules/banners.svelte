<script>
	import { page } from '$app/stores';
	import { _, locale } from '$language/i18n';
	import cookie from '$lib/cookies.js';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';

	let banner_content = $_('global.banner', null, true);
	let cookie_banner,
		isVisible = false;

	onMount(() => {
		cookie_banner = $cookie.read('top_banner');
		isVisible = cookie_banner ? false : true;
	});

	const hide_banner = () => {
		isVisible = false;
		$cookie.create('top_banner', true);
	};

	$: if ($locale) banner_content = $_('global.banner', null, true);
</script>

{#if isVisible && banner_content && $page.url.pathname == '/'}
	<div
		in:fly={{ y: 50, duration: 500, delay: 0 }}
		out:fly={{ y: 50, duration: 500, delay: 0 }}
		class="group fixed bottom-4 left-4 z-50 flex flex-col gap-5 rounded-xl border bg-white px-5 py-3 !text-base !font-normal text-slate-700 shadow-2xl duration-500 hover:border-custom-main hover:border-opacity-50"
	>
		<div class="flex flex-col items-center justify-center w-full gap-2">
			<span class="">{banner_content}</span>
			<div class="flex items-center justify-end w-full gap-2">
				<a
					href="/rental"
					class="flex items-center justify-center gap-1 px-2 text-xs font-bold duration-300 rounded-lg hover:bg-custom-accent-dark active:bg-custom-accent-light min-h-10 min-w-32 bg-custom-main text-slate-100 hover:bg-black"
					on:click={hide_banner}
				>
					{$_('rental.more')}
					<!-- <Icon icon="mdi:arrow-right-thin" class="text-xl" /> -->
				</a>
			</div>
		</div>
		<button
			class="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border bg-white px-0.5 text-xs text-black opacity-0 duration-500 hover:scale-125 active:scale-90 group-hover:opacity-100"
			on:click={hide_banner}
		>
			<Icon icon="mdi:close" class="text-xl" />
		</button>
	</div>
{/if}
