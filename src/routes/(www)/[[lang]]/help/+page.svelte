<script>
	/**
	 * Preguntas frecuentes agrupadas por sección, con buscador y acordeón
	 * accesible basado en `<details>` / `<summary>`.
	 */
	import Icon from '@iconify/svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import Button from '$lib/site/components/Button.svelte';
	import { localePath } from '$lib/site/paths.js';
	import { BRAND } from '$lib/site/site.js';
	import dict from '$lib/site/i18n/pages/help.js';

	/** @type {{ lang: string, faq: any[], faqLang: string }} */
	export let data;

	const SECTION_ORDER = ['before', 'after'];

	/** @type {string} */
	let query = '';

	$: lang = data.lang ?? 'es';
	$: page = dict[lang] ?? dict.es;
	$: tr = (key) => page[key] ?? dict.es[key] ?? key;

	/** Entidades HTML habituales en el contenido antiguo de la base de datos. */
	const NAMED_ENTITIES = {
		amp: '&',
		lt: '<',
		gt: '>',
		nbsp: ' ',
		aacute: 'á',
		eacute: 'é',
		iacute: 'í',
		oacute: 'ó',
		uacute: 'ú',
		uuml: 'ü',
		auml: 'ä',
		ouml: 'ö',
		szlig: 'ß',
		ntilde: 'ñ',
		ldquo: '“',
		rdquo: '”',
		laquo: '«',
		raquo: '»',
		ndash: '–',
		mdash: '—',
		hellip: '…',
		deg: '°',
		euro: '€'
	};

	function decodeEntities(text) {
		return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, code) => {
			if (code[0] === '#') {
				const hex = code[1]?.toLowerCase() === 'x';
				const value = parseInt(hex ? code.slice(2) : code.slice(1), hex ? 16 : 10);
				return Number.isFinite(value) ? String.fromCodePoint(value) : match;
			}
			return NAMED_ENTITIES[code] ?? match;
		});
	}

	/** Quita las etiquetas HTML y resuelve entidades para buscar en el texto. */
	const plain = (html) =>
		decodeEntities(String(html ?? '').replace(/<[^>]*>/g, ' '))
			.replace(/\s+/g, ' ')
			.trim();

	function sectionLabel(key) {
		if (key === 'before' || key === 'after') return tr(`sections.${key}`);
		return key === 'other' ? tr('sections.other') : key;
	}

	function sectionRank(key) {
		const index = SECTION_ORDER.indexOf(key);
		if (index !== -1) return index;
		return key === 'other' ? SECTION_ORDER.length : SECTION_ORDER.length + 1;
	}

	function buildGroups(items, rawQuery) {
		const needle = rawQuery.trim().toLowerCase();
		const filtered = needle
			? items.filter((item) =>
					`${item.title ?? ''} ${plain(item.content)}`.toLowerCase().includes(needle)
				)
			: items;

		/** @type {Map<string, any[]>} */
		const map = new Map();
		for (const item of filtered) {
			const key = item.section || 'other';
			if (!map.has(key)) map.set(key, []);
			map.get(key).push(item);
		}

		return Array.from(map, ([key, groupItems]) => ({
			key,
			label: sectionLabel(key),
			items: groupItems
		})).sort((a, b) => sectionRank(a.key) - sectionRank(b.key));
	}

	$: groups = buildGroups(data.faq, query);
	$: filteredCount = groups.reduce((total, group) => total + group.items.length, 0);
	$: totalText = tr('search.count').replaceAll('{count}', String(data.faq.length));
	$: resultText = tr('search.count').replaceAll('{count}', String(filteredCount));
</script>

<svelte:head>
	<title>{tr('seo.title')}</title>
	<meta name="description" content={tr('seo.description')} />
</svelte:head>

<!-- Cabecera y buscador -->
<section class="border-b border-[var(--site-line)] bg-[var(--site-sand)] py-12 sm:py-16">
	<div class="site-container">
		<div class="max-w-3xl">
			<p class="site-eyebrow">{tr('hero.eyebrow')}</p>
			<h1 class="site-h1 mt-2">{tr('hero.title')}</h1>
			<p class="site-lead mt-3">{tr('hero.lead')}</p>
		</div>

		<div class="mt-8 max-w-xl">
			<label for="faq-search" class="sr-only">{tr('search.placeholder')}</label>
			<div class="relative">
				<Icon
					icon="mdi:magnify"
					class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[var(--site-ink-soft)]"
				/>
				<input
					id="faq-search"
					type="search"
					bind:value={query}
					placeholder={tr('search.placeholder')}
					autocomplete="off"
					class="site-input !py-3 !pl-11 !pr-11"
				/>
				{#if query}
					<button
						type="button"
						on:click={() => (query = '')}
						aria-label={tr('search.clear')}
						class="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[var(--site-ink-soft)] transition hover:bg-black/5 hover:text-[var(--site-ink)]"
					>
						<Icon icon="mdi:close" class="text-lg" />
					</button>
				{/if}
			</div>
			<p class="mt-2 text-xs font-medium text-[var(--site-ink-soft)]" aria-live="polite">
				{query.trim() ? resultText : totalText}
			</p>
		</div>
	</div>
</section>

<!-- Listado -->
<section class="site-container py-12 sm:py-16">
	{#if data.faq.length === 0}
		<div class="max-w-3xl space-y-4">
			<Alert tone="warning">
				<p class="font-semibold">{tr('empty.title')}</p>
				<p class="mt-1">{tr('empty.text')}</p>
			</Alert>
		</div>
	{:else if groups.length === 0}
		<div class="site-card mx-auto max-w-xl px-6 py-10 text-center">
			<div
				class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--site-primary)]/10 text-[var(--site-primary)]"
			>
				<Icon icon="mdi:magnify-close" class="text-2xl" />
			</div>
			<h2 class="site-h3 mt-4">{tr('noresults.title')}</h2>
			<p class="mt-2 text-sm text-[var(--site-ink-soft)]">{tr('noresults.text')}</p>
			<Button variant="outline" size="sm" className="mt-5" on:click={() => (query = '')}>
				{tr('search.clear')}
			</Button>
		</div>
	{:else}
		{#if data.faqLang !== lang}
			<div class="mb-8 max-w-3xl">
				<Alert tone="info">{tr('fallback.notice')}</Alert>
			</div>
		{/if}

		<div class="max-w-4xl space-y-12">
			{#each groups as group}
				<div>
					<div class="flex items-center gap-3">
						<h2 class="site-h2">{group.label}</h2>
						<span class="site-chip">{group.items.length}</span>
					</div>

					<div class="mt-5 space-y-3">
						{#each group.items as item, index}
							<details
								id={`faq-${item.id}`}
								class="group site-card overflow-hidden"
								open={query.trim() !== '' && index === 0}
							>
								<summary
									class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[var(--site-sand)]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--site-primary)]"
								>
									<span class="text-sm font-semibold leading-snug text-[var(--site-ink)] sm:text-base">
										{item.title}
									</span>
									<span
										class="chevron flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--site-sand)] text-[var(--site-ink-soft)] transition-transform duration-300"
									>
										<Icon icon="mdi:chevron-down" class="text-xl" />
									</span>
								</summary>
								<div
									class="site-prose border-t border-[var(--site-line)] px-5 pb-5 pt-4 text-sm [&_a]:break-words [&_p]:my-2"
								>
									{@html item.content}
								</div>
							</details>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	{/if}

	<!-- Contacto -->
	<div class="mt-16 max-w-4xl">
		<div
			class="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[var(--site-primary)] px-6 py-8 text-white sm:flex-row sm:items-center sm:px-8"
		>
			<div>
				<h2 class="site-h3 text-white">{tr('contact.title')}</h2>
				<p class="mt-1.5 max-w-lg text-sm text-white/85">{tr('contact.text')}</p>
			</div>
			<div class="flex shrink-0 flex-wrap gap-3">
				<a
					href={localePath(lang, '/contact')}
					class="site-btn bg-white text-[var(--site-primary)] hover:bg-white/90"
				>
					{tr('contact.button')}
				</a>
				<a
					href={BRAND.phoneHref}
					class="site-btn border border-white/30 text-white hover:bg-white/10"
				>
					<Icon icon="mdi:phone-outline" class="text-lg" />
					{tr('contact.phone')}
				</a>
			</div>
		</div>
	</div>
</section>

<style>
	details > summary {
		list-style: none;
	}

	details > summary::-webkit-details-marker {
		display: none;
	}

	details[open] .chevron {
		transform: rotate(180deg);
	}
</style>
