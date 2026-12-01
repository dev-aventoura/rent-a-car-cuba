<script>
	/**
	 * Aviso legal: datos del titular, índice lateral y texto legal en
	 * `site-prose`. El contenido vive en el diccionario de la página para no
	 * depender de la base de datos en una página puramente estática.
	 */
	import Icon from '@iconify/svelte';
	import Button from '$lib/site/components/Button.svelte';
	import { localePath } from '$lib/site/paths.js';
	import { BRAND } from '$lib/site/site.js';
	import dict from '$lib/site/i18n/pages/legal.js';

	/** @type {{ lang: string }} */
	export let data;

	const CONTACT_EMAIL = 'info@rent-a-car-cuba.com';

	$: lang = data.lang ?? 'es';
	$: page = dict[lang] ?? dict.es;
	$: tr = (key) => page[key] ?? dict.es[key] ?? key;
	$: sections = tr('sections');
	$: freiburg = BRAND.offices.find((office) => office.city === 'Freiburg');
	$: habana = BRAND.offices.find((office) => office.city === 'La Habana');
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
				<Icon icon="mdi:calendar-check-outline" class="text-base" />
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
			</div>
		</aside>

		<div>
			<!-- Datos del titular -->
			<div class="site-card p-6 sm:p-8">
				<h2 class="site-h3 flex items-center gap-2">
					<Icon icon="mdi:domain" class="text-xl text-[var(--site-primary)]" />
					{tr('company.title')}
				</h2>

				<dl class="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
					<div class="sm:col-span-2">
						<dt class="site-label">{tr('company.headquarters')}</dt>
						<dd class="text-sm leading-relaxed text-[var(--site-ink)]">
							<strong>{BRAND.legal}</strong><br />
							{#each freiburg?.lines ?? [] as line, index}{line}{#if index < (freiburg?.lines.length ?? 0) - 1}<br />{/if}{/each}
						</dd>
					</div>
					<div>
						<dt class="site-label">{tr('company.represented')}</dt>
						<dd class="text-sm text-[var(--site-ink)]">Gerd Deininger</dd>
					</div>
					<div>
						<dt class="site-label">{tr('company.register')}</dt>
						<dd class="text-sm text-[var(--site-ink)]">Amtsgericht Freiburg, HRB 7226</dd>
					</div>
					<div>
						<dt class="site-label">{tr('company.vat')}</dt>
						<dd class="text-sm text-[var(--site-ink)]">DE232891992</dd>
					</div>
					<div>
						<dt class="site-label">{tr('company.phone')}</dt>
						<dd class="text-sm">
							<a href={BRAND.phoneHref} class="font-semibold text-[var(--site-primary)]">{BRAND.phone}</a>
						</dd>
					</div>
					<div class="sm:col-span-2">
						<dt class="site-label">{tr('company.email')}</dt>
						<dd class="text-sm">
							<a href={`mailto:${CONTACT_EMAIL}`} class="font-semibold text-[var(--site-primary)]">{CONTACT_EMAIL}</a>
						</dd>
					</div>
					<div class="sm:col-span-2">
						<dt class="site-label">{tr('company.office_havana')}</dt>
						<dd class="text-sm leading-relaxed text-[var(--site-ink)]">
							{#each habana?.lines ?? [] as line, index}{line}{#if index < (habana?.lines.length ?? 0) - 1}<br />{/if}{/each}
						</dd>
					</div>
				</dl>

				<p class="mt-5 flex items-center gap-2 border-t border-[var(--site-line)] pt-4 text-xs text-[var(--site-ink-soft)]">
					<Icon icon="mdi:clock-outline" class="text-base" />
					{tr('company.hours')}
				</p>
			</div>

			<!-- Texto legal -->
			<div class="site-prose mt-10 max-w-none">
				{#each sections as section}
					<section id={section.id}>
						<h2>{section.title}</h2>
						{#each section.paragraphs as paragraph}
							<p>{paragraph}</p>
						{/each}
					</section>
				{/each}
			</div>

			<!-- Contacto -->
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
