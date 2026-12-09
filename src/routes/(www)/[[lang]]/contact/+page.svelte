<script>
	/**
	 * Página de contacto: formulario, datos directos y oficinas.
	 *
	 * El formulario hace un POST normal (sin JavaScript) a la acción de
	 * `./+page.server.js`, que reenvía el mensaje al endpoint `/api/contact`.
	 */
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import Icon from '@iconify/svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import Button from '$lib/site/components/Button.svelte';
	import Field from '$lib/site/components/Field.svelte';
	import SelectField from '$lib/site/components/SelectField.svelte';
	import TextareaField from '$lib/site/components/TextareaField.svelte';
	import { BRAND } from '$lib/site/site.js';
	import { localePath } from '$lib/site/paths.js';
	import { trackGenerateLead } from '$lib/site/analytics.js';
	import dict from '$lib/site/i18n/pages/contact.js';

	export let data;
	export let form;

	/**
	 * BRAND no expone el buzón, pero es el que recibe los mensajes del endpoint
	 * `/api/contact` (junto con el buzón de operaciones).
	 */
	const CONTACT_EMAIL = 'info@aventoura.de';

	$: tr = (key) => dict[data.lang]?.[key] ?? dict.es[key] ?? key;
	$: sent = $page.url.searchParams.get('sent') === '1';
	$: values = form?.values ?? {};
	$: errors = form?.errors ?? {};

	$: subjectOptions = ['booking', 'vehicle', 'trip', 'other'].map((value) => ({
		value,
		label: tr(`subject.${value}`)
	}));

	// GA4: el formulario se ha enviado y la acción redirige con `?sent=1`.
	// Se limpia el parámetro para no repetir el lead al recargar.
	onMount(() => {
		if (!sent) return;
		trackGenerateLead({ leadType: 'contact', lang: data.lang });

		const url = new URL(window.location.href);
		url.searchParams.delete('sent');
		window.history.replaceState(
			window.history.state,
			'',
			`${url.pathname}${url.search}${url.hash}`
		);
	});
</script>

<svelte:head>
	<title>{tr('seo.title')}</title>
	<meta name="description" content={tr('seo.description')} />
</svelte:head>

<!-- Cabecera -->
<section class="border-b border-[var(--site-line)] bg-[var(--site-sand)]">
	<div class="site-container py-14 sm:py-20">
		<p class="site-eyebrow">{tr('hero.eyebrow')}</p>
		<h1 class="site-h1 mt-2">{tr('hero.title')}</h1>
		<p class="site-lead mt-3 max-w-2xl">{tr('hero.subtitle')}</p>
	</div>
</section>

<section class="site-container py-12 sm:py-16">
	<div class="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
		<!-- Formulario / confirmación -->
		<div class="site-card p-6 sm:p-8">
			{#if sent}
				<div class="flex flex-col items-start">
					<div
						class="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"
					>
						<Icon icon="mdi:check-circle-outline" class="text-2xl" />
					</div>
					<h2 class="site-h2 mt-4">{tr('success.title')}</h2>
					<p class="site-prose mt-2">{tr('success.text')}</p>

					<div class="mt-6 flex flex-wrap gap-3">
						<Button href={localePath(data.lang, '/contact')} variant="outline" icon="mdi:email-edit-outline">
							{tr('success.another')}
						</Button>
						<Button href={BRAND.phoneHref} icon="mdi:phone-outline">{BRAND.phone}</Button>
					</div>
				</div>
			{:else}
				<h2 class="site-h2">{tr('form.title')}</h2>
				<p class="mt-2 text-sm leading-relaxed text-[var(--site-ink-soft)]">{tr('form.note')}</p>

				{#if errors.form}
					<div class="mt-5">
						<Alert tone="error">{tr('error.form')}</Alert>
					</div>
				{/if}

				<form method="POST" class="mt-6 grid gap-5 sm:grid-cols-2">
					<Field
						label={tr('form.name')}
						name="name"
						placeholder={tr('form.name_placeholder')}
						autocomplete="name"
						required
						value={values.name ?? ''}
						error={errors.name ? tr('error.name') : ''}
					/>

					<Field
						label={tr('form.email')}
						name="email"
						type="email"
						placeholder={tr('form.email_placeholder')}
						autocomplete="email"
						required
						value={values.email ?? ''}
						error={errors.email ? tr('error.email') : ''}
					/>

					<Field
						label={tr('form.phone')}
						name="phone"
						type="tel"
						placeholder={tr('form.phone_placeholder')}
						autocomplete="tel"
						hint={tr('form.phone_hint')}
						value={values.phone ?? ''}
					/>

					<SelectField
						label={tr('form.subject')}
						name="subject"
						placeholder={tr('form.subject_placeholder')}
						options={subjectOptions}
						value={values.subject ?? ''}
					/>

					<div class="sm:col-span-2">
						<TextareaField
							label={tr('form.message')}
							name="message"
							rows={5}
							placeholder={tr('form.message_placeholder')}
							value={values.message ?? ''}
						/>
						{#if errors.message}
							<p class="mt-1.5 text-xs font-medium text-red-600">{tr('error.message')}</p>
						{/if}
					</div>

					<div class="sm:col-span-2">
						<label class="flex items-start gap-3 text-sm leading-relaxed text-[var(--site-ink-soft)]">
							<input
								type="checkbox"
								name="privacy"
								required
								checked={values.privacy === true}
								class="mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--site-line)] text-[var(--site-primary)] focus:ring-2 focus:ring-[var(--site-primary)]/30"
							/>
							<span>
								{tr('form.privacy.pre')}<a
									href={localePath(data.lang, '/privacy')}
									class="font-semibold text-[var(--site-primary)] underline underline-offset-2"
								>
									{tr('form.privacy.link')}
								</a>{tr('form.privacy.post')}
							</span>
						</label>
						{#if errors.privacy}
							<p class="mt-1.5 text-xs font-medium text-red-600">{tr('error.privacy')}</p>
						{/if}
					</div>

					<div
						class="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between"
					>
						<p class="text-xs text-[var(--site-ink-soft)]">{tr('form.fields_hint')}</p>
						<Button type="submit" icon="mdi:send-outline">{tr('form.submit')}</Button>
					</div>
				</form>
			{/if}
		</div>

		<!-- Datos de contacto y oficinas -->
		<aside class="space-y-4">
			<div class="site-card p-6">
				<h2 class="site-h3">{tr('info.title')}</h2>

				<ul class="mt-4 space-y-3 text-sm">
					<li>
						<a
							href={BRAND.phoneHref}
							class="flex items-center gap-2.5 font-semibold text-[var(--site-primary)] transition hover:underline"
						>
							<Icon icon="mdi:phone-outline" class="text-lg" />
							{BRAND.phone}
						</a>
					</li>
					<li>
						<a
							href={`mailto:${CONTACT_EMAIL}`}
							class="flex items-center gap-2.5 font-semibold text-[var(--site-primary)] transition hover:underline"
						>
							<Icon icon="mdi:email-outline" class="text-lg" />
							{CONTACT_EMAIL}
						</a>
					</li>
					<li class="flex items-start gap-2.5 text-[var(--site-ink-soft)]">
						<Icon icon="mdi:clock-outline" class="mt-0.5 text-lg shrink-0" />
						<span>{tr('info.hours')}</span>
					</li>
				</ul>

				{#if BRAND.social.length}
					<div class="mt-5 border-t border-[var(--site-line)] pt-4">
						<p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--site-ink)]">
							{tr('info.social')}
						</p>
						<div class="mt-2.5 flex items-center gap-2">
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
				{/if}
			</div>

			{#each BRAND.offices as office (office.city)}
				<div class="site-card p-6">
					<p class="site-eyebrow">{tr('info.office')}</p>
					<h3 class="site-h3 mt-1">{office.city}</h3>
					<p class="mt-2 text-sm leading-relaxed text-[var(--site-ink-soft)]">
						{#each office.lines as line, index (index)}{line}{#if index < office.lines.length - 1}<br />{/if}{/each}
					</p>
				</div>
			{/each}
		</aside>
	</div>
</section>
