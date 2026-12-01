<script>
	/**
	 * Términos y condiciones: índice lateral y texto legal en `site-prose`.
	 */
	import Icon from '@iconify/svelte';
	import Button from '$lib/site/components/Button.svelte';
	import { localePath } from '$lib/site/paths.js';
	import { BRAND } from '$lib/site/site.js';
	import dict from '$lib/site/i18n/pages/terms-of-use.js';

	/** @type {{ lang: string }} */
	export let data;

	const CONTACT_EMAIL = 'info@rent-a-car-cuba.com';

	$: lang = data.lang ?? 'es';
	$: page = dict[lang] ?? dict.es;
	$: tr = (key) => page[key] ?? dict.es[key] ?? key;
	$: sections = tr('sections');
</script>

<svelte:head>
	<title>{tr('seo.title')}</title>
	<meta name="description" content={tr('seo.description')} />
</svelte:head>

<section class="border-b border-[var(--site-line)] bg-[var(--site-sand)] py-12 sm:py-16">
	<div class="site-container">
		<div class="max-w-3xl">
			<p class="site-eyebrow">{tr('hero.eyebrow')}</p>
			<h1 class="site-h1 mt-2">{tr('hero.title')}</h1>
			<p class="site-lead mt-3">{tr('hero.lead')}</p>
			<p class="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[var(--site-ink-soft)]">
				<Icon icon="mdi:file-document-check-outline" class="text-base" />
				{tr('updated')}: {tr('updated_date')}
			</p>
		</div>
	</div>
</section>

<section class="site-container py-12 sm:py-16">
	<div class="grid gap-10 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start">
		<!-- Índice -->
		<aside class="lg:sticky lg:top-24">
			<div class="site-card p-5">
				<p class="site-eyebrow">{tr('toc')}</p>
				<nav class="mt-3 flex flex-col gap-1.5" aria-label={tr('toc')}>
					{#each sections as section}
						<a
							href={`#${section.id}`}
							class="rounded-lg px-2 py-1.5 text-sm text-[var(--site-ink-soft)] transition hover:bg-[var(--site-sand)] hover:text-[var(--site-primary)]"
						>
							{section.title}
						</a>
					{/each}
				</nav>
				<div class="mt-5 border-t border-[var(--site-line)] pt-4">
					<p class="text-xs leading-relaxed text-[var(--site-ink-soft)]">
						<a href={`mailto:${CONTACT_EMAIL}`} class="font-semibold text-[var(--site-primary)]">{CONTACT_EMAIL}</a>
					</p>
					<a href={BRAND.phoneHref} class="mt-1 block text-xs font-semibold text-[var(--site-primary)]">
						{BRAND.phone}
					</a>
				</div>
			</div>
		</aside>

		<div>
			<div class="site-panel">
				<div class="flex items-start gap-3">
					<Icon icon="mdi:handshake-outline" class="mt-0.5 shrink-0 text-xl text-[var(--site-primary)]" />
					<p class="text-sm leading-relaxed text-[var(--site-ink)]">{tr('hero.lead')}</p>
				</div>
			</div>

			<div class="site-prose mt-8 max-w-none">
				{#each sections as section}
					<section id={section.id}>
						<h2>{section.title}</h2>
						{#each section.paragraphs as paragraph}
							<p>{paragraph}</p>
						{/each}
					</section>
				{/each}
			</div>

			<div
				class="mt-12 flex flex-col items-start justify-between gap-5 rounded-3xl bg-[var(--site-primary)] px-6 py-8 text-white sm:flex-row sm:items-center"
			>
				<div>
					<h2 class="site-h3 text-white">{tr('contact.title')}</h2>
					<p class="mt-1.5 text-sm text-white/85">{tr('contact.text')}</p>
				</div>
				<div class="flex shrink-0 flex-wrap gap-3">
					<Button href={localePath(lang, '/contact')} variant="outline" className="!border-white/30 !bg-transparent !text-white hover:!bg-white/10">
						{tr('contact.button')}
					</Button>
					<a href={BRAND.phoneHref} class="site-btn bg-white text-[var(--site-primary)] hover:bg-white/90">
						<Icon icon="mdi:phone-outline" class="text-lg" />
						{BRAND.phone}
					</a>
				</div>
			</div>
		</div>
	</div>
</section>
