<script>
	/**
	 * Página «Quiénes somos»: presentación de avenTOURa, cifras, valores y
	 * equipo de las oficinas de Friburgo y La Habana.
	 */
	import Icon from '@iconify/svelte';
	import Button from '$lib/site/components/Button.svelte';
	import SectionHeading from '$lib/site/components/SectionHeading.svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import { localePath } from '$lib/site/paths.js';
	import { BRAND } from '$lib/site/site.js';
	import dict from '$lib/site/i18n/pages/about.js';
	import heroImage from '$assets/media/RS19295_shutterstock_2159847269.jpg';
	import storyImage from '$assets/media/Rotes_Auto_Strand_Gepaeck.jpg';

	/** @type {{ lang: string, about: any, aboutLang: string, team: any[] }} */
	export let data;

	const CONTACT_EMAIL = 'info@rent-a-car-cuba.com';

	$: lang = data.lang ?? 'es';
	$: page = dict[lang] ?? dict.es;
	$: tr = (key) => page[key] ?? dict.es[key] ?? key;

	$: team = data.team ?? [];
	$: teamCount = (count) => tr('team.count').replaceAll('{count}', String(count));
	$: offices = [
		{
			id: 'freiburg',
			label: tr('team.office.freiburg'),
			members: team.filter((m) => m.office === 'freiburg')
		},
		{
			id: 'habana',
			label: tr('team.office.habana'),
			members: team.filter((m) => m.office === 'habana')
		},
		{
			id: 'other',
			label: '',
			members: team.filter((m) => m.office !== 'freiburg' && m.office !== 'habana')
		}
	].filter((group) => group.members.length > 0);

	$: stats = tr('stats');
	$: values = [
		{ icon: 'mdi:handshake-outline', title: tr('values.1.title'), text: tr('values.1.text') },
		{ icon: 'mdi:office-building-marker-outline', title: tr('values.2.title'), text: tr('values.2.text') },
		{ icon: 'mdi:translate', title: tr('values.3.title'), text: tr('values.3.text') },
		{ icon: 'mdi:road-variant', title: tr('values.4.title'), text: tr('values.4.text') }
	];

	// El contenido de la BD empieza con su propio <h1>; lo quitamos para no
	// duplicar el título de la sección.
	$: aboutHtml = data.about?.content
		? String(data.about.content).replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>/i, '')
		: '';
</script>

<svelte:head>
	<title>{tr('seo.title')}</title>
	<meta name="description" content={tr('seo.description')} />
</svelte:head>

<!-- Héroe -->
<section class="relative isolate overflow-hidden bg-[var(--site-ink)]">
	<img
		src={heroImage}
		alt="Viajera fotografiando la costa de Cuba junto a un coche de alquiler"
		class="absolute inset-0 h-full w-full object-cover opacity-55"
		fetchpriority="high"
	/>
	<div class="absolute inset-0 bg-gradient-to-r from-[#04121b]/95 via-[#04121b]/75 to-[#04121b]/20"></div>

	<div class="site-container relative z-10 py-16 sm:py-20 lg:py-24">
		<div class="max-w-2xl text-white">
			<p class="site-eyebrow !text-[var(--site-gold)]">{tr('hero.eyebrow')}</p>
			<h1 class="site-display mt-3 text-white">{tr('hero.title')}</h1>
			<p class="mt-5 text-base leading-relaxed text-white/85 sm:text-lg">{tr('hero.lead')}</p>
			<div class="mt-8 flex flex-wrap items-center gap-3">
				<Button href={localePath(lang, '/rental')} variant="primary" icon="mdi:car-side">
					{tr('hero.cta')}
				</Button>
				<a
					href={localePath(lang, '/contact')}
					class="site-btn border border-white/30 text-white transition hover:bg-white/10"
				>
					<Icon icon="mdi:message-text-outline" class="text-lg" />
					{tr('hero.cta_alt')}
				</a>
			</div>
		</div>
	</div>
</section>

<!-- Cifras -->
<section class="site-container relative z-20 -mt-8 sm:-mt-10">
	<dl class="grid grid-cols-2 gap-3 sm:grid-cols-4">
		{#each stats as stat}
			<div class="site-card px-5 py-4">
				<dd class="text-2xl font-black tracking-tight text-[var(--site-primary)]">{stat.value}</dd>
				<dt class="mt-1 text-xs font-medium leading-snug text-[var(--site-ink-soft)]">{stat.label}</dt>
			</div>
		{/each}
	</dl>
</section>

<!-- Presentación -->
<section class="site-container py-16 sm:py-20">
	<div class="grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:items-start">
		<div>
			<SectionHeading eyebrow={tr('intro.eyebrow')} title={tr('intro.title')} />

			{#if data.aboutLang !== lang}
				<p class="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--site-ink-soft)]">
					<Icon icon="mdi:translate" class="text-base" />
					{data.aboutLang === 'en' ? 'EN' : data.aboutLang.toUpperCase()}
				</p>
			{/if}

			{#if aboutHtml}
				<div class="site-prose mt-5 [&_a]:break-words">{@html aboutHtml}</div>
			{:else}
				{#each tr('intro.fallback') as paragraph}
					<p class="site-prose mt-3 leading-relaxed">{paragraph}</p>
				{/each}
			{/if}
		</div>

		<aside class="space-y-4">
			<img
				src={storyImage}
				alt="Maleta y coche de alquiler en una playa de Cuba"
				class="aspect-[4/3] w-full rounded-3xl border border-[var(--site-line)] object-cover shadow-sm"
				loading="lazy"
			/>
			<div class="site-panel">
				<p class="site-eyebrow">{BRAND.parent}</p>
				<p class="mt-2 text-sm leading-relaxed text-[var(--site-ink)]">{tr('contact.lead')}</p>
				<a
					href={BRAND.phoneHref}
					class="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[var(--site-primary)]"
				>
					<Icon icon="mdi:phone-outline" class="text-lg" />
					{BRAND.phone}
				</a>
				<a
					href={`mailto:${CONTACT_EMAIL}`}
					class="mt-2 flex items-center gap-2 text-sm font-semibold text-[var(--site-ink-soft)] hover:text-[var(--site-primary)]"
				>
					<Icon icon="mdi:email-outline" class="text-lg" />
					{CONTACT_EMAIL}
				</a>
			</div>
		</aside>
	</div>
</section>

<!-- Valores -->
<section class="bg-[var(--site-sand)] py-16 sm:py-20">
	<div class="site-container">
		<SectionHeading eyebrow={tr('values.eyebrow')} title={tr('values.title')} subtitle={tr('values.lead')} />

		<div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each values as value}
				<div class="site-card h-full p-6">
					<div
						class="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--site-primary)]/10 text-[var(--site-primary)]"
					>
						<Icon icon={value.icon} class="text-2xl" />
					</div>
					<h3 class="site-h3 mt-4">{value.title}</h3>
					<p class="mt-2 text-sm leading-relaxed text-[var(--site-ink-soft)]">{value.text}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<!-- Equipo -->
<section class="site-container py-16 sm:py-20">
	<SectionHeading eyebrow={tr('team.eyebrow')} title={tr('team.title')} subtitle={tr('team.lead')} />

	{#if offices.length === 0}
		<div class="mt-8"><Alert tone="info">{tr('team.empty')}</Alert></div>
	{:else}
		{#each offices as office}
			<div class="mt-12 first:mt-8">
				<div class="flex items-center gap-3">
					<h3 class="site-h3">{office.label}</h3>
					<span class="site-chip">{teamCount(office.members.length)}</span>
				</div>

				<div class="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
					{#each office.members as member}
						<article class="site-card site-card-hover group h-full overflow-hidden">
							<div class="aspect-[4/5] overflow-hidden bg-[var(--site-sand)]">
								{#if member.image}
									<img
										src={member.image}
										alt={`${member.name} — ${member.position ?? ''}`}
										class="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
										loading="lazy"
									/>
								{:else}
									<div class="flex h-full w-full items-center justify-center text-[var(--site-ink-soft)]">
										<Icon icon="mdi:account-outline" class="text-6xl opacity-40" />
									</div>
								{/if}
							</div>
							<div class="p-4 sm:p-5">
								<h4 class="text-sm font-bold leading-snug text-[var(--site-ink)] sm:text-base">
									{member.name}
								</h4>
								<p class="mt-1 text-xs leading-relaxed text-[var(--site-ink-soft)] sm:text-sm">
									{member.position}
								</p>
							</div>
						</article>
					{/each}
				</div>
			</div>
		{/each}
	{/if}
</section>

<!-- Contacto -->
<section class="site-container pb-4">
	<div class="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
		<div class="rounded-3xl bg-[var(--site-ink)] p-7 text-white sm:p-10">
			<p class="site-eyebrow !text-[var(--site-gold)]">{tr('contact.eyebrow')}</p>
			<h2 class="site-h2 mt-2 text-white">{tr('contact.title')}</h2>
			<p class="mt-3 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
				{tr('contact.lead')}
			</p>
			<div class="mt-7 flex flex-wrap items-center gap-3">
				<a href={BRAND.phoneHref} class="site-btn bg-white text-[var(--site-primary)] hover:bg-white/90">
					<Icon icon="mdi:phone-outline" class="text-lg" />
					{BRAND.phone}
				</a>
				<a
					href={`mailto:${CONTACT_EMAIL}`}
					class="site-btn border border-white/30 text-white hover:bg-white/10"
				>
					<Icon icon="mdi:email-outline" class="text-lg" />
					{tr('contact.button')}
				</a>
			</div>
			<p class="mt-5 text-xs text-white/60">{tr('contact.hours')}</p>
		</div>

		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
			{#each BRAND.offices as office}
				<div class="site-card flex h-full flex-col p-6">
					<div
						class="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--site-primary)]/10 text-[var(--site-primary)]"
					>
						<Icon icon="mdi:map-marker-outline" class="text-xl" />
					</div>
					<h3 class="site-h3 mt-3">{office.city}</h3>
					<p class="mt-1 text-sm leading-relaxed text-[var(--site-ink-soft)]">
						{#each office.lines as line, index}{line}{#if index < office.lines.length - 1}<br />{/if}{/each}
					</p>
				</div>
			{/each}
		</div>
	</div>
</section>
