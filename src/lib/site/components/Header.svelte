<script>
	/** Cabecera del sitio: navegación, idioma y llamada a la acción. */
	import Icon from '@iconify/svelte';
	import { page } from '$app/stores';
	import { t } from '$lib/site/i18n/index.js';
	import { localePath, swapLangPath } from '$lib/site/paths.js';
	import { LANGS } from '$lib/site/format.js';

	export let lang = 'es';

	let open = false;
	let scrolled = false;

	$: tr = (key) => t(lang, key);
	$: pathname = $page.url?.pathname ?? '';

	const links = [
		{ key: 'nav.cars', path: '/rental' },
		{ key: 'nav.blog', path: '/info' },
		{ key: 'nav.help', path: '/help' },
		{ key: 'nav.about', path: '/about' },
		{ key: 'nav.contact', path: '/contact' }
	];

	const langNames = { es: 'ES', en: 'EN', de: 'DE' };

	/** Marca el enlace activo comparando el prefijo de la ruta. */
	function isActive(path) {
		if (!pathname) return false;
		const target = localePath(lang, path);
		if (path === '/rental') return pathname.startsWith(target);
		return pathname === target || pathname.startsWith(`${target}/`);
	}

	$: activePath = links.find((link) => isActive(link.path))?.path ?? '';

	$: langLinks = LANGS.map((code) => ({
		code,
		href: swapLangPath(pathname, $page.url.search, code)
	}));

	function onScroll() {
		scrolled = window.scrollY > 8;
	}
</script>

<svelte:window on:scroll={onScroll} on:resize={() => (open = false)} />

<header
	class={`sticky top-0 z-50 transition-colors duration-300 ${
		scrolled ? 'border-b border-[var(--site-line)] bg-white/95 backdrop-blur' : 'bg-white'
	}`}
>
	<div class="site-container flex h-16 items-center justify-between gap-4 sm:h-20">
		<a href={localePath(lang)} class="flex shrink-0 items-center gap-2.5" aria-label={t(lang, 'nav.home')}>
			<img src="/logo_128.webp" alt="Rent a Car Cuba" class="h-9 w-9 sm:h-10 sm:w-10" />
			<span class="hidden flex-col leading-none sm:flex">
				<span class="text-base font-extrabold tracking-tight">Rent a Car Cuba</span>
				<span class="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--site-ink-soft)]">
					{tr('brand.tagline')}
				</span>
			</span>
		</a>

		<nav class="hidden items-center gap-1 lg:flex" aria-label="Principal">
			{#each links as link}
				<a
					href={localePath(lang, link.path)}
					class={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
						activePath === link.path
							? 'bg-[var(--site-sand)] text-[var(--site-primary)]'
							: 'text-[var(--site-ink)] hover:bg-[var(--site-sand)]'
					}`}
				>
					{tr(link.key)}
				</a>
			{/each}
		</nav>

		<div class="flex items-center gap-2">
			<div class="hidden items-center rounded-full border border-[var(--site-line)] p-0.5 sm:flex">
				{#each langLinks as item}
					<a
						href={item.href}
						class={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
							item.code === lang
								? 'bg-[var(--site-primary)] text-white'
								: 'text-[var(--site-ink-soft)] hover:text-[var(--site-primary)]'
						}`}
						hreflang={item.code}
					>
						{langNames[item.code]}
					</a>
				{/each}
			</div>

			<a href={localePath(lang, '/rental')} class="site-btn-primary site-btn-sm hidden sm:inline-flex">
				{tr('nav.book')}
			</a>

			<button
				type="button"
				class="site-btn-ghost site-btn-sm lg:hidden"
				aria-label="Menú"
				aria-expanded={open}
				on:click={() => (open = !open)}
			>
				<Icon icon={open ? 'mdi:close' : 'mdi:menu'} class="text-2xl" />
			</button>
		</div>
	</div>

	{#if open}
		<div class="border-t border-[var(--site-line)] bg-white lg:hidden">
			<nav class="site-container flex flex-col py-3" aria-label="Móvil">
				{#each links as link}
					<a
						href={localePath(lang, link.path)}
						class="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[var(--site-sand)]"
						on:click={() => (open = false)}
					>
						{tr(link.key)}
					</a>
				{/each}
				<a href={localePath(lang, '/rental')} class="site-btn-primary mt-2 w-full">
					{tr('nav.book')}
				</a>
				<div class="mt-3 flex items-center gap-2 border-t border-[var(--site-line)] pt-3">
					{#each langLinks as item}
						<a
							href={item.href}
							class={`site-chip ${item.code === lang ? '!border-[var(--site-primary)] !text-[var(--site-primary)]' : ''}`}
						>
							{langNames[item.code]}
						</a>
					{/each}
				</div>
			</nav>
		</div>
	{/if}
</header>
