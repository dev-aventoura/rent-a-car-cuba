<script>
	/**
	 * Captación de newsletter.
	 *
	 * Con JavaScript el alta se hace desde el navegador con supabase-js; sin
	 * JavaScript el POST normal cae en `./+page.server.js`, que repite el alta.
	 */
	import { goto } from '$app/navigation';
	import { createClient } from '@supabase/supabase-js';
	import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
	import Icon from '@iconify/svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import Button from '$lib/site/components/Button.svelte';
	import Field from '$lib/site/components/Field.svelte';
	import { localePath } from '$lib/site/paths.js';
	import dict from '$lib/site/i18n/pages/newsletter.js';

	export let data;
	export let form;

	const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

	let email = '';
	let submitting = false;
	/** @type {'' | 'email' | 'form'} */
	let clientError = '';

	$: tr = (key) => dict[data.lang]?.[key] ?? dict.es[key] ?? key;
	$: emailError =
		clientError === 'email' || form?.errors?.email ? tr('error.email') : '';
	$: formError = clientError === 'form' || form?.errors?.form ? tr('error.form') : '';

	const benefits = ['benefits.1', 'benefits.2', 'benefits.3'];

	/** @param {{ code?: string, message?: string }} error */
	function isDuplicate(error) {
		return (
			error?.code === '23505' ||
			/duplicate key|unique constraint|already exists/i.test(error?.message ?? '')
		);
	}

	async function handleSubmit(/** @type {SubmitEvent} */ event) {
		event.preventDefault();
		if (submitting) return;

		clientError = '';
		const value = email.trim().toLowerCase();

		if (!EMAIL_RE.test(value)) {
			clientError = 'email';
			return;
		}

		submitting = true;
		try {
			const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
				auth: { persistSession: false, autoRefreshToken: false }
			});

			// `.insert()` sin `.select()` usa `return=minimal`, que es lo que
			// permite la política RLS de `newsletter_list` para el rol anónimo.
			const { error } = await supabase
				.from('newsletter_list')
				.insert({ email: value, confirmed: false });

			if (error) {
				if (isDuplicate(error)) await goto(localePath(data.lang, '/newsletter/thank-you?status=exists'));
				else {
					console.error('[newsletter] no se pudo guardar la suscripción:', error.message);
					clientError = 'form';
				}
				return;
			}

			await goto(localePath(data.lang, '/newsletter/thank-you'));
		} catch (cause) {
			console.error('[newsletter] error inesperado al suscribir:', cause);
			clientError = 'form';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>{tr('seo.title')}</title>
	<meta name="description" content={tr('seo.description')} />
</svelte:head>

<section class="border-b border-[var(--site-line)] bg-[var(--site-sand)]">
	<div class="site-container py-14 sm:py-20">
		<p class="site-eyebrow">{tr('hero.eyebrow')}</p>
		<h1 class="site-h1 mt-2 max-w-3xl">{tr('hero.title')}</h1>
		<p class="site-lead mt-3 max-w-2xl">{tr('hero.subtitle')}</p>
	</div>
</section>

<section class="site-container py-12 sm:py-16">
	<div class="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
		<div>
			<h2 class="site-h2">{tr('benefits.title')}</h2>
			<ul class="mt-5 space-y-3">
				{#each benefits as benefit}
					<li class="flex items-start gap-3">
						<span
							class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--site-primary)]/10 text-[var(--site-primary)]"
						>
							<Icon icon="mdi:check" class="text-lg" />
						</span>
						<span class="text-sm leading-relaxed text-[var(--site-ink-soft)] sm:text-base">
							{tr(benefit)}
						</span>
					</li>
				{/each}
			</ul>
		</div>

		<div class="site-card p-6 sm:p-8">
			<h2 class="site-h2">{tr('form.title')}</h2>
			<p class="mt-2 text-sm text-[var(--site-ink-soft)]">{tr('form.note')}</p>

			{#if formError}
				<div class="mt-4"><Alert tone="error">{formError}</Alert></div>
			{/if}

			<form method="POST" class="mt-5" on:submit|preventDefault={handleSubmit}>
				<Field
					label={tr('form.email')}
					name="email"
					type="email"
					placeholder={tr('form.email_placeholder')}
					autocomplete="email"
					required
					value={email || form?.email || ''}
					error={emailError}
					on:input={(event) => (email = event.currentTarget.value)}
				/>

				<div class="mt-4">
					<Button type="submit" fullWidth disabled={submitting} icon="mdi:email-fast-outline">
						{submitting ? tr('form.submitting') : tr('form.submit')}
					</Button>
				</div>

				<p class="mt-3 text-xs leading-relaxed text-[var(--site-ink-soft)]">
					{tr('form.privacy_note.pre')}<a
						href={localePath(data.lang, '/privacy')}
						class="font-semibold text-[var(--site-primary)] underline underline-offset-2"
						>{tr('form.privacy_note.link')}</a
					>{tr('form.privacy_note.post')}
				</p>
			</form>
		</div>
	</div>
</section>
