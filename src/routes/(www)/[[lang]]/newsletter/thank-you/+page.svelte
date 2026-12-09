<script>
	/**
	 * Página de gracias del newsletter.
	 *
	 * Muestra la confirmación normal o, con `?status=exists`, avisa de que el
	 * correo ya estaba suscrito (la tabla tiene índice único por email).
	 */
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import Icon from '@iconify/svelte';
	import Button from '$lib/site/components/Button.svelte';
	import { trackGenerateLead } from '$lib/site/analytics.js';
	import { localePath } from '$lib/site/paths.js';
	import dict from '$lib/site/i18n/pages/newsletter-thank-you.js';

	export let data;

	$: tr = (key) => dict[data.lang]?.[key] ?? dict.es[key] ?? key;
	$: exists = $page.url.searchParams.get('status') === 'exists';

	// GA4: alta nueva del newsletter (una por sesión; `exists` no cuenta).
	onMount(() => {
		if (exists) return;
		try {
			if (sessionStorage.getItem('rac_ga_lead_newsletter')) return;
			sessionStorage.setItem('rac_ga_lead_newsletter', '1');
		} catch {
			// sessionStorage bloqueado: se envía igual.
		}
		trackGenerateLead({ leadType: 'newsletter', lang: data.lang });
	});
</script>

<svelte:head>
	<title>{tr('seo.title')}</title>
	<meta name="description" content={tr('seo.description')} />
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="site-container py-16 sm:py-24">
	<div class="mx-auto max-w-2xl text-center">
		<div
			class={`mx-auto flex h-16 w-16 items-center justify-center rounded-3xl ${
				exists ? 'bg-sky-50 text-sky-600' : 'bg-emerald-50 text-emerald-600'
			}`}
		>
			<Icon icon={exists ? 'mdi:email-check-outline' : 'mdi:check-circle-outline'} class="text-3xl" />
		</div>

		<p class="site-eyebrow mt-6">{tr('eyebrow')}</p>
		<h1 class="site-h1 mt-2">{exists ? tr('exists.title') : tr('title')}</h1>
		<p class="site-lead mx-auto mt-3 max-w-xl">{exists ? tr('exists.text') : tr('text')}</p>

		<p class="mx-auto mt-6 max-w-lg rounded-2xl bg-[var(--site-sand)] px-4 py-3 text-xs leading-relaxed text-[var(--site-ink-soft)]">
			{tr('spam')}
		</p>

		<div class="mt-8 flex flex-wrap justify-center gap-3">
			<Button href={localePath(data.lang)} icon="mdi:home-outline">{tr('back')}</Button>
			<Button href={localePath(data.lang, '/contact')} variant="outline" icon="mdi:email-outline">
				{tr('back_contact')}
			</Button>
		</div>
	</div>
</section>
