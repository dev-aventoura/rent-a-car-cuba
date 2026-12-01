<script>
	/** Página de error del sitio público. */
	import { page } from '$app/stores';
	import Icon from '@iconify/svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { localePath } from '$lib/site/paths.js';

	$: lang = $page.params.lang ?? 'es';
	$: tr = (key) => t(lang, key);
	$: notFound = $page.status === 404;
	$: message = $page.error?.message ?? '';
	$: isCar = message === 'CAR_NOT_FOUND';
	$: title = notFound ? (isCar ? tr('errors.car.title') : tr('errors.404.title')) : tr('errors.500.title');
	$: text = notFound ? (isCar ? tr('errors.car.text') : tr('errors.404.text')) : tr('errors.500.text');
</script>

<svelte:head>
	<title>{title} — Rent a Car Cuba</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="site-container flex min-h-[60vh] items-center py-16">
	<div class="mx-auto max-w-xl text-center">
		<p class="text-7xl font-black tracking-tight text-[var(--site-primary)]/15">{$page.status}</p>
		<h1 class="site-h1 mt-2">{title}</h1>
		<p class="mt-3 text-sm text-[var(--site-ink-soft)] sm:text-base">{text}</p>

		<div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
			<a href={localePath(lang)} class="site-btn-primary">
				<Icon icon="mdi:home-outline" class="text-lg" />
				{tr('errors.back')}
			</a>
			<a href={localePath(lang, '/rental')} class="site-btn-outline">
				{tr('nav.cars')}
			</a>
		</div>
	</div>
</div>
