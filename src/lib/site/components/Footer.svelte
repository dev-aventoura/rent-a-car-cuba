<script>
	/** Pie del sitio. */
	import Icon from '@iconify/svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { localePath } from '$lib/site/paths.js';
	import { BRAND } from '$lib/site/site.js';

	export let lang = 'es';

	$: tr = (key) => t(lang, key);
	const year = new Date().getFullYear();

	/** Reabre el modal de preferencias de cookies (lo escucha CookieConsent). */
	function openCookieSettings() {
		if (typeof window === 'undefined') return;
		window.dispatchEvent(new CustomEvent('rac:cookie-settings'));
	}

	const columns = [
		{
			title: 'footer.fleet',
			links: [
				{ label: 'nav.cars', path: '/rental' },
				{ label: 'nav.map', path: '/map' },
				{ label: 'nav.book', path: '/rental' }
			]
		},
		{
			title: 'footer.help',
			links: [
				{ label: 'nav.help', path: '/help' },
				{ label: 'nav.blog', path: '/info' },
				{ label: 'nav.contact', path: '/contact' }
			]
		},
		{
			title: 'footer.legal',
			links: [
				{ label: 'nav.about', path: '/about' },
				{ label: 'footer.legal_terms', path: '/terms-of-use' },
				{ label: 'footer.legal_privacy', path: '/privacy' },
				{ label: 'footer.legal_imprint', path: '/legal' }
			]
		}
	];
</script>

<footer class="mt-20 border-t border-[var(--site-line)] bg-[var(--site-sand)]">
	<div class="site-container py-14">
		<div class="grid gap-10 lg:grid-cols-[1.3fr_2fr_1fr]">
			<div>
				<a href={localePath(lang)} class="flex items-center gap-2.5">
					<img src="/logo_128.webp" alt="Rent a Car Cuba" class="h-10 w-10" />
					<span class="flex flex-col leading-none">
						<span class="text-base font-extrabold tracking-tight">{BRAND.name}</span>
						<span class="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--site-ink-soft)]">
							{tr('brand.tagline')}
						</span>
					</span>
				</a>
				<p class="mt-4 max-w-sm text-sm leading-relaxed text-[var(--site-ink-soft)]">
					{tr('footer.about')}
				</p>

				<a
					href={BRAND.phoneHref}
					class="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--site-primary)]"
				>
					<Icon icon="mdi:phone-outline" class="text-lg" />
					{BRAND.phone}
				</a>

				<div class="mt-4 flex items-center gap-3">
					{#each BRAND.social as item (item.network)}
						<a
							href={item.href}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={item.network}
							class="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--site-line)] bg-white text-[var(--site-ink-soft)] transition hover:border-[var(--site-primary)] hover:text-[var(--site-primary)]"
						>
							<Icon icon={item.icon} class="text-lg" />
						</a>
					{/each}
				</div>
			</div>

			<div class="grid grid-cols-2 gap-8 sm:grid-cols-3">
				{#each columns as column (column.title)}
					<div>
						<p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--site-ink)]">
							{tr(column.title)}
						</p>
						<ul class="mt-3 space-y-2">
							{#each column.links as link (`${link.path}-${link.label}`)}
								<li>
									<a
										href={localePath(lang, link.path)}
										class="text-sm text-[var(--site-ink-soft)] transition hover:text-[var(--site-primary)]"
									>
										{tr(link.label)}
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>

			<div class="space-y-4">
				{#each BRAND.offices as office (office.city)}
					<div>
						<p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--site-ink)]">
							{office.city}
						</p>
						<p class="mt-1 text-xs leading-relaxed text-[var(--site-ink-soft)]">
							{#each office.lines as line, index (index)}{line}{#if index < office.lines.length - 1}<br />{/if}{/each}
						</p>
					</div>
				{/each}
				<p class="text-xs text-[var(--site-ink-soft)]">{tr('footer.hours')}</p>
			</div>
		</div>

		<div
			class="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[var(--site-line)] pt-6 text-xs text-[var(--site-ink-soft)] sm:flex-row"
		>
			<div class="text-center sm:text-left">
				<p>© {year} {BRAND.legal}. {tr('footer.rights')}</p>
				<p class="mt-1">
					powered by
					<a
						href="https://digitour.pro"
						target="_blank"
						rel="noopener noreferrer"
						class="font-semibold text-[var(--site-primary)] underline-offset-2 transition hover:underline"
					>
						DigiTour
					</a>
				</p>
			</div>
			<div class="flex items-center gap-4">
				<button
					type="button"
					class="text-xs text-[var(--site-ink-soft)] underline-offset-2 transition hover:text-[var(--site-primary)] hover:underline"
					on:click={openCookieSettings}
				>
					{tr('footer.cookie_settings')}
				</button>
				<p class="hidden sm:block">{tr('footer.made')}</p>
			</div>
		</div>
	</div>
</footer>
