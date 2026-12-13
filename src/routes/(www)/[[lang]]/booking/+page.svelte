<script>
	/** Formulario de reserva. */
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import { t } from '$lib/site/i18n/index.js';
	import { longDate, money } from '$lib/site/format.js';
	import { EXTRAS, extrasTotal } from '$lib/site/extras.js';
	import { carPath } from '$lib/site/paths.js';
	import { carItem, trackBeginCheckout } from '$lib/site/analytics.js';
	import Button from '$lib/site/components/Button.svelte';
	import Field from '$lib/site/components/Field.svelte';
	import SelectField from '$lib/site/components/SelectField.svelte';
	import TextareaField from '$lib/site/components/TextareaField.svelte';
	import Stepper from '$lib/site/components/Stepper.svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import Toggle from '$lib/site/components/Toggle.svelte';
	import EntryRequirements from '$lib/site/components/EntryRequirements.svelte';

	/** @type {{ lang: string, slug: string, search: any, days: number, product: any, quote: any, rates: any[], data: any }} */
	export let data;
	/** @type {any} */
	export let form = null;

	$: tr = (key, vars) => t(data.lang, key, vars);
	$: lang = data.lang;
	$: search = data.search;
	$: pickupName = data.pickupName;
	$: dropoffName = data.dropoffName;
	$: currency = data.quote?.currency ?? data.product?.currency ?? 'USD';
	$: total = data.quote?.total ?? null;
	$: perDay = data.quote?.perUnitMin ?? data.product?.price ?? null;

	$: values = form?.values ?? {};
	$: errors = form?.errors ?? {};

	/** Cantidades por servicio adicional (0 = no contratado). */
	let extraQty = Object.fromEntries(EXTRAS.map((extra) => [extra.code, 0]));
	if (Array.isArray(form?.extras)) {
		for (const line of form.extras) {
			if (line?.code && line.code in extraQty) extraQty[line.code] = Number(line.quantity ?? 0);
		}
	}
	let ageOk = form?.values?.age_ok ?? true;

	$: extraLines = Object.entries(extraQty)
		.filter(([, quantity]) => Number(quantity) > 0)
		.map(([code, quantity]) => ({ code, quantity: Number(quantity) }));
	$: extrasAmount = extrasTotal(extraLines, data.days);
	$: grandTotal = Number(total ?? 0) + extrasAmount;

	// GA4: el visitante ha entrado al formulario de reserva (begin_checkout).
	onMount(() => {
		trackBeginCheckout({
			items: [carItem({ ...data.product, supplier: data.product?.subtitle, quote: data.quote })],
			value: total,
			currency,
			days: data.days,
			lang,
			extra: {
				pickup_date: search.from,
				return_date: search.to,
				pickup_location: pickupName,
				dropoff_location: dropoffName
			}
		});
	});

	function changeExtra(extra, delta) {
		extraQty = {
			...extraQty,
			[extra.code]: Math.max(0, Math.min(extra.max, Number(extraQty[extra.code]) + delta))
		};
	}

	function toggleExtra(extra, on) {
		extraQty = { ...extraQty, [extra.code]: on ? 1 : 0 };
	}

	$: titles =
		lang === 'de'
			? [
					{ value: 'Herr', label: 'Herr' },
					{ value: 'Frau', label: 'Frau' }
				]
			: lang === 'en'
				? [
						{ value: 'Mr', label: 'Mr' },
						{ value: 'Ms', label: 'Ms' },
						{ value: 'Mrs', label: 'Mrs' }
					]
				: [
						{ value: 'Señor', label: 'Señor' },
						{ value: 'Señora', label: 'Señora' }
					];

	const stepDefs = ['booking.step.details', 'booking.step.confirm'];
	$: steps = stepDefs.map((key) => ({ label: t(lang, key) }));

	const formErrorText = {
		generic: 'booking.error.generic',
		unavailable: 'booking.error.unavailable'
	};

	$: formError = form?.errors?.form ? formErrorText[form.errors.form] ?? 'booking.error.generic' : null;

	/** Etiqueta de error por campo. */
	function fieldError(name) {
		const code = errors?.[name];
		if (!code) return '';
		if (code === 'invalid') return tr('booking.error.email');
		return tr('booking.error.required');
	}

	/** Desactiva el botón tras el primer envío para evitar duplicados. */
	let submitting = false;

	function onSubmit() {
		submitting = true;
	}
</script>

<svelte:head>
	<title>{tr('seo.booking.title')} — Rent a Car Cuba</title>
	<meta name="description" content={tr('seo.booking.description')} />
</svelte:head>

<div class="site-container py-8 sm:py-10">
	<a
		href={carPath(lang, data.slug, search)}
		class="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-ink-soft)] hover:text-[var(--site-primary)]"
	>
		<Icon icon="mdi:arrow-left" class="text-base" />
		{tr('booking.back')}
	</a>

	<div class="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
		<div>
			<h1 class="site-h1">{tr('booking.title')}</h1>
			<p class="mt-2 max-w-xl text-sm text-[var(--site-ink-soft)]">{tr('booking.subtitle')}</p>
		</div>
		<div class="lg:pt-2">
			<Stepper {steps} current={0} />
		</div>
	</div>

	<div class="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
		<form method="POST" class="min-w-0 space-y-6" on:submit={onSubmit} aria-busy={submitting}>
			<input type="hidden" name="car" value={data.slug} />
			<input type="hidden" name="from" value={search.from} />
			<input type="hidden" name="to" value={search.to} />
			<input type="hidden" name="pickup" value={search.pickup} />
			<input type="hidden" name="dropoff" value={search.dropoff} />
			<input type="hidden" name="ptime" value={search.ptime} />
			<input type="hidden" name="dtime" value={search.dtime} />

			{#if formError}
				<Alert tone="error">{tr(formError)}</Alert>
			{/if}

			<section class="site-card p-5 sm:p-6">
				<h2 class="site-h3">{tr('booking.section.driver')}</h2>
				<div class="mt-4 grid gap-4 sm:grid-cols-2">
					<SelectField
						name="salutation"
						label={tr('booking.salutation')}
						options={titles}
						value={values.salutation ?? ''}
						placeholder="—"
					/>
					<Field
						name="email"
						type="email"
						label={tr('booking.email')}
						required
						autocomplete="email"
						value={values.email ?? ''}
						error={fieldError('email')}
					/>
					<Field
						name="name"
						label={tr('booking.first_name')}
						required
						autocomplete="given-name"
						value={values.name ?? ''}
						error={fieldError('name')}
					/>
					<Field
						name="surname"
						label={tr('booking.last_name')}
						required
						autocomplete="family-name"
						value={values.surname ?? ''}
						error={fieldError('surname')}
					/>
					<Field
						name="phone"
						type="tel"
						label={tr('booking.phone')}
						required
						autocomplete="tel"
						value={values.phone ?? ''}
						error={fieldError('phone')}
					/>
					<Field
						name="passport"
						label={tr('booking.passport')}
						required
						value={values.passport ?? ''}
						error={fieldError('passport')}
					/>
					<Field
						name="nationality"
						label={tr('booking.nationality')}
						autocomplete="country-name"
						value={values.nationality ?? ''}
					/>
					<Field
						name="country"
						label={tr('booking.country')}
						autocomplete="country-name"
						value={values.country ?? ''}
					/>
				</div>
			</section>

			<section class="site-card p-5 sm:p-6">
				<h2 class="site-h3">{tr('booking.section.trip')}</h2>
				<div class="mt-4 grid gap-4 sm:grid-cols-2">
					<Field
						name="flight"
						label={tr('booking.flight')}
						placeholder="IB 6621"
						value={values.flight ?? ''}
					/>
				</div>
				<div class="mt-4">
					<TextareaField
						name="message"
						label={tr('booking.message')}
						maxlength={600}
						placeholder="…"
						value={values.message ?? ''}
					/>
				</div>
			</section>

			<section class="site-card p-5 sm:p-6">
				<h2 class="site-h3">{tr('booking.section.extras')}</h2>
				<p class="mt-1 text-xs text-[var(--site-ink-soft)]">{tr('booking.extras.note')}</p>

				<div class="mt-2 divide-y divide-[var(--site-line)]">
					{#each EXTRAS as extra (extra.code)}
						<div class="flex flex-wrap items-center justify-between gap-3 py-3.5">
							<div class="flex min-w-0 flex-1 items-start gap-3">
								<span
									class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--site-primary)]/10 text-[var(--site-primary)]"
								>
									<Icon icon={extra.icon} class="text-lg" />
								</span>
								<div class="min-w-0">
									<p class="text-sm font-semibold leading-snug">
										{extra.label[lang] ?? extra.label.es}
									</p>
									<p class="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[var(--site-ink-soft)]">
										{extra.hint[lang] ?? extra.hint.es}
									</p>
								</div>
							</div>

							<div class="flex shrink-0 items-center gap-4">
								<div class="text-right">
									{#if extra.price === 0}
										<span class="text-xs font-bold uppercase tracking-wide text-emerald-700">
											{tr('car.extras.free')}
										</span>
									{:else}
										<span class="text-sm font-bold text-[var(--site-primary)]">
											{money(extra.price, currency)}
										</span>
										<span class="block text-[10px] text-[var(--site-ink-soft)]">
											{extra.unit === 'day' ? tr('car.extras.per_day') : tr('car.extras.per_booking')}
										</span>
									{/if}
								</div>

								{#if extra.max > 1}
									<div
										class="flex items-center rounded-full border border-[var(--site-line)] bg-white"
									>
										<button
											type="button"
											class="flex h-8 w-8 items-center justify-center rounded-l-full text-lg text-[var(--site-ink-soft)] transition hover:bg-[var(--site-sand)] disabled:opacity-30"
											aria-label={`− ${extra.label[lang] ?? extra.label.es}`}
											disabled={extraQty[extra.code] <= 0}
											on:click={() => changeExtra(extra, -1)}
										>
											−
										</button>
										<span class="w-6 text-center text-sm font-bold">{extraQty[extra.code]}</span>
										<button
											type="button"
											class="flex h-8 w-8 items-center justify-center rounded-r-full text-lg text-[var(--site-ink-soft)] transition hover:bg-[var(--site-sand)] disabled:opacity-30"
											aria-label={`+ ${extra.label[lang] ?? extra.label.es}`}
											disabled={extraQty[extra.code] >= extra.max}
											on:click={() => changeExtra(extra, 1)}
										>
											+
										</button>
									</div>
								{:else}
									<Toggle
										checked={extraQty[extra.code] > 0}
										on:change={(event) => toggleExtra(extra, event.detail)}
									/>
								{/if}
							</div>

							<input type="hidden" name={`extra_${extra.code}`} value={extraQty[extra.code]} />
						</div>
					{/each}
				</div>
			</section>

			<section class="site-card p-5 sm:p-6">
				<label class="flex cursor-pointer items-start gap-3">
					<input
						type="checkbox"
						name="age_ok"
						checked={ageOk}
						on:change={(event) => (ageOk = event.currentTarget.checked)}
						class="mt-0.5 h-4 w-4 rounded border-slate-300 text-[var(--site-primary)] focus:ring-[var(--site-primary)]"
					/>
					<span class="min-w-0">
						<span class="block text-sm font-semibold">{tr('booking.age.label')}</span>
						<span class="mt-0.5 block text-xs leading-relaxed text-[var(--site-ink-soft)]">
							{tr('booking.age.hint')}
						</span>
					</span>
				</label>

				{#if !ageOk}
					<div class="mt-3">
						<Alert tone="warning">{tr('booking.age.warning')}</Alert>
					</div>
				{/if}
			</section>

			<section class="site-card p-5 sm:p-6">
				<label class="flex cursor-pointer items-start gap-3">
					<input
						type="checkbox"
						name="terms"
						checked={values.terms ?? false}
						class="mt-0.5 h-4 w-4 rounded border-slate-300 text-[var(--site-primary)] focus:ring-[var(--site-primary)]"
					/>
					<span class="text-sm leading-relaxed text-[var(--site-ink-soft)]">
						{tr('booking.terms')}
					</span>
				</label>
				{#if errors.terms}
					<p class="mt-2 text-xs font-medium text-red-600">{tr('booking.error.terms')}</p>
				{/if}

				<div class="mt-5 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
					<a
						href={carPath(lang, data.slug, search)}
						class="text-center text-sm font-semibold text-[var(--site-ink-soft)] hover:text-[var(--site-primary)]"
					>
						{tr('booking.back')}
					</a>
					<Button type="submit" variant="accent" size="lg" icon="mdi:check" disabled={submitting}>
						{submitting ? tr('booking.sending') : tr('booking.submit')}
					</Button>
				</div>

				<p class="mt-4 flex items-start gap-2 text-xs text-[var(--site-ink-soft)]">
					<Icon icon="mdi:lock-outline" class="mt-0.5 shrink-0 text-base" />
					{tr('booking.secure')}
				</p>
			</section>
		</form>

		<aside class="lg:sticky lg:top-24">
			<div class="site-card overflow-hidden">
				{#if data.product.image}
					<img
						src={data.product.image}
						alt={data.product.title}
						class="aspect-[16/10] w-full object-cover"
					/>
				{/if}
				<div class="p-5">
					<h2 class="site-h3">{data.product.title}</h2>
					{#if data.product.subtitle}
						<p class="mt-0.5 text-xs text-[var(--site-ink-soft)]">{data.product.subtitle}</p>
					{/if}

					<dl class="mt-4 space-y-2.5 text-sm">
						<div class="flex justify-between gap-3">
							<dt class="text-[var(--site-ink-soft)]">{tr('car.summary.pickup')}</dt>
							<dd class="text-right font-medium">
								{longDate(search.from, lang)}
								<span class="block text-xs font-normal text-[var(--site-ink-soft)]">{search.ptime}</span>
							</dd>
						</div>
						<div class="flex justify-between gap-3">
							<dt class="text-[var(--site-ink-soft)]">{tr('car.summary.dropoff')}</dt>
							<dd class="text-right font-medium">
								{longDate(search.to, lang)}
								<span class="block text-xs font-normal text-[var(--site-ink-soft)]">{search.dtime}</span>
							</dd>
						</div>
						<div class="flex justify-between gap-3">
							<dt class="text-[var(--site-ink-soft)]">{tr('car.summary.days')}</dt>
							<dd class="text-right font-medium">{data.days} {tr('results.days')}</dd>
						</div>
					</dl>

					<div class="mt-4 space-y-2 border-t border-[var(--site-line)] pt-4 text-xs text-[var(--site-ink-soft)]">
						<p class="flex items-start gap-1.5">
							<Icon icon="mdi:map-marker-outline" class="mt-0.5 shrink-0 text-base" />
							{pickupName}
						</p>
						<p class="flex items-start gap-1.5">
							<Icon icon="mdi:map-marker-check-outline" class="mt-0.5 shrink-0 text-base" />
							{dropoffName}
						</p>
					</div>

					{#if total !== null}
						<div class="mt-4 space-y-1.5 rounded-2xl bg-[var(--site-sand)] p-4">
							<div class="flex justify-between gap-3 text-xs text-[var(--site-ink-soft)]">
								<span>{tr('booking.summary.car')}</span>
								<span class="font-semibold text-[var(--site-ink)]">{money(total, currency)}</span>
							</div>
							{#if extrasAmount > 0}
								<div class="flex justify-between gap-3 text-xs text-[var(--site-ink-soft)]">
									<span>{tr('booking.summary.extras')}</span>
									<span class="font-semibold text-[var(--site-ink)]">
										{money(extrasAmount, currency)}
									</span>
								</div>
							{/if}
							<div class="flex items-baseline justify-between gap-2 border-t border-[var(--site-line)] pt-2">
								<span class="text-[11px] font-bold uppercase tracking-wide text-[var(--site-ink-soft)]">
									{tr('booking.summary.grand_total')}
								</span>
								<span class="text-2xl font-extrabold text-[var(--site-primary)]">
									{money(grandTotal, currency)}
								</span>
							</div>
							<p class="pt-1 text-[11px] leading-relaxed text-[var(--site-ink-soft)]">
								{tr('booking.summary.extras_pending')}
							</p>
						</div>
					{/if}

					<p class="mt-3 text-xs text-[var(--site-ink-soft)]">{tr('booking.pay_note')}</p>
				</div>
			</div>
		</aside>
	</div>

	<div class="mt-10">
		<EntryRequirements {lang} />
	</div>
</div>
