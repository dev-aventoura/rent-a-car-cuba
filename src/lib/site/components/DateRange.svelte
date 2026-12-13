<script>
	/**
	 * Selector de rango de fechas con easepick.
	 *
	 * Dos modos:
	 * - `layout="single"`: un único campo que abre el calendario y escribe el
	 *   rango completo (`12 dic 2026 – 19 dic 2026`), que es lo que usa el
	 *   buscador.
	 * - `layout="split"`: dos campos, recogida y devolución.
	 *
	 * En ambos casos los valores ISO viajan en inputs ocultos (`from` / `to`),
	 * de modo que el formulario GET sigue funcionando aunque el JavaScript no
	 * cargue.
	 */
	import { createEventDispatcher, onMount, onDestroy } from 'svelte';
	import Icon from '@iconify/svelte';
	import pickerCss from '@easepick/bundle/dist/index.css?inline';

	export let from = '';
	export let to = '';
	export let lang = 'es';
	export let nameFrom = 'from';
	export let nameTo = 'to';
	export let label = 'Fechas';
	export let labelFrom = 'Recogida';
	export let labelTo = 'Devolución';
	/** Earliest selectable day, as `YYYY-MM-DD`; empty means today. */
	export let minDate = '';
	/** @type {'single'|'split'} */
	export let layout = 'single';
	/** @type {'default'|'bare'} */
	export let variant = 'default';
	/** Línea de apoyo bajo el campo (solo en `bare`). */
	export let hint = '';

	const dispatch = createEventDispatcher();

	const LOCALES = { es: 'es-ES', en: 'en-GB', de: 'de-DE' };
	const LOCALE_TEXT = {
		es: { cancel: 'Cancelar', apply: 'Aplicar' },
		en: { cancel: 'Cancel', apply: 'Apply' },
		de: { cancel: 'Abbrechen', apply: 'Übernehmen' }
	};

	let startEl;
	let endEl;
	let singleEl;
	/** @type {any} */
	let picker = null;

	/** Overrides de marca para el calendario (vive en un shadow root). */
	const BRAND_CSS = `
		.container {
			--color-bg-default: #ffffff;
			--color-fg-default: #0b1f2a;
			--color-fg-primary: #0c5983;
			--color-fg-secondary: #38505c;
			--color-bg-inrange: rgba(12, 89, 131, 0.12);
			--color-bg-selected: #0c5983;
			--color-fg-selected: #ffffff;
			--color-bg-muted: #f7f3ec;
			--color-border-default: #e6e1d8;
			font-family: 'Roboto', ui-sans-serif, system-ui, sans-serif;
			border-radius: 18px;
			border: 1px solid #e6e1d8;
			box-shadow: 0 30px 70px -30px rgba(11, 31, 42, 0.55);
			padding: 6px;
		}
		.container .header .month-name { font-weight: 800; letter-spacing: -0.01em; }
		.container .day { border-radius: 10px; font-weight: 600; }
		.container .day.selected { box-shadow: none; }
		.container .day.today { color: #ef476f; }
		.container .daynames-row .dayname { text-transform: uppercase; font-size: 10px; letter-spacing: 0.08em; opacity: 0.7; }
		.container footer .unit { border-radius: 10px; font-weight: 700; }
		.container footer .apply-button { background: #0c5983; color: #fff; }
		.container footer .apply-button:disabled { opacity: 0.4; }
		.container .range-plugin-tooltip {
			background: #0c5983;
			color: #fff;
			border-radius: 10px;
			font-weight: 700;
			font-size: 12px;
			padding: 4px 10px;
		}
	`;

	/** `2026-12-05` → `5 dic 2026` (mismo formato que el calendario). */
	function display(iso) {
		if (!iso) return '';
		const date = new Date(`${iso}T12:00:00`);
		if (Number.isNaN(date.getTime())) return '';
		const locale = LOCALES[lang] ?? 'es-ES';
		return new Intl.DateTimeFormat(locale, {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		}).format(date);
	}

	$: fromText = display(from);
	$: toText = display(to);
	$: combined = fromText && toText ? `${fromText} – ${toText}` : fromText || toText;

	async function init() {
		const { easepick, RangePlugin, LockPlugin } = await import('@easepick/bundle');

		const options = {
			element: layout === 'single' ? singleEl : startEl,
			css: [pickerCss, BRAND_CSS].join('\n'),
			format: 'D MMM YYYY',
			lang: LOCALES[lang] ?? 'es-ES',
			locale: LOCALE_TEXT[lang] ?? LOCALE_TEXT.es,
			zIndex: 80,
			readonly: true,
			autoApply: true,
			// Dos meses en escritorio; en móvil uno para que quepa en pantalla.
			grid: 2,
			calendars: typeof window !== 'undefined' && window.innerWidth >= 720 ? 2 : 1,
			// Hay que pasar las clases: los nombres en texto solo funcionan si el
			// bundle registra los plugins en el objeto global, y aquí no lo hace.
			plugins: [RangePlugin, LockPlugin],
			RangePlugin:
				layout === 'single'
					? { delimiter: ' – ', tooltip: true, tooltipNumber: (numDays) => numDays }
					: { tooltip: true, tooltipNumber: (numDays) => numDays },
			LockPlugin: {
				minDate: minDate ? new Date(`${minDate}T00:00:00`) : new Date(),
				minDays: 1
			}
		};

		if (layout === 'split' && endEl) options.elementEnd = endEl;

		picker = new easepick.create(options);

		// easepick escribe en el input solo la fecha que recibe en `date`; aquí se
		// conserva el rango que trae la URL y se abre el calendario en ese mes.
		if (from) {
			try {
				picker.gotoDate(new Date(`${from}T12:00:00`));
				// RangePlugin expone `setDateRange` en el propio picker y acepta
				// objetos Date, así no reinterpreta el formato de presentación.
				if (to && typeof picker.setDateRange === 'function') {
					picker.setDateRange(
						new Date(`${from}T12:00:00`),
						new Date(`${to}T12:00:00`)
					);
				}
			} catch {
				/* si la fecha no es válida, el calendario queda en el mes actual */
			}
		}

		if (layout === 'single') {
			if (singleEl) singleEl.value = combined;
		} else {
			if (startEl) startEl.value = fromText;
			if (endEl) endEl.value = toText;
		}

		// El rango elegido se refleja en los inputs ocultos del formulario.
		picker.on('select', (event) => {
			const start = event?.detail?.start;
			const end = event?.detail?.end;
			const next = {
				from: start ? start.format('YYYY-MM-DD') : '',
				to: end ? end.format('YYYY-MM-DD') : ''
			};

			from = next.from;
			to = next.to;
			dispatch('change', next);
		});

	}

	onMount(() => {
		init();
	});

	onDestroy(() => {
		picker?.destroy();
		picker = null;
	});
</script>

{#if layout === 'single'}
	<div class={variant === 'bare' ? 'w-full rounded-2xl px-4 py-3 transition hover:bg-[var(--site-sand)]/70' : 'w-full'}>
		{#if variant !== 'bare'}
			<span class="site-label">{label}</span>
		{:else}
			<span class="block text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--site-ink-soft)]">
				{label}
			</span>
		{/if}
		<div class="relative">
			<Icon
				icon="mdi:calendar-range"
				class={`pointer-events-none absolute z-10 text-xl text-[var(--site-primary)] ${
					variant === 'bare' ? 'left-0 top-1/2 -translate-y-1/2' : 'left-3 top-1/2 -translate-y-1/2'
				}`}
			/>
			<input
				bind:this={singleEl}
				type="text"
				readonly
				value={combined}
				placeholder={combined || '—'}
				class={variant === 'bare'
					? 'w-full cursor-pointer border-0 bg-transparent py-0 pl-8 text-[15px] font-semibold leading-tight outline-none placeholder:text-slate-400'
					: 'site-input cursor-pointer pl-9'}
				aria-label={label}
				on:focus={() => picker?.show({ target: singleEl })}
			/>
			{#if variant === 'bare'}
				<span class="block pl-8 text-[11px] leading-tight text-[var(--site-ink-soft)]">
					{hint || ' '}
				</span>
			{/if}
		</div>
	</div>
{:else}
	<div class="w-full">
		<div class="grid gap-2 sm:grid-cols-2">
			<div>
				<span class="site-label">{labelFrom}</span>
				<div class="relative">
					<Icon
						icon="mdi:calendar-arrow-right"
						class="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-base text-[var(--site-primary)]"
					/>
					<input
						bind:this={startEl}
						type="text"
						readonly
						value={fromText}
						placeholder={fromText || '—'}
						class="site-input cursor-pointer pl-9"
						aria-label={labelFrom}
						on:focus={() => picker?.show({ target: startEl })}
					/>
				</div>
			</div>

			<div>
				<span class="site-label">{labelTo}</span>
				<div class="relative">
					<Icon
						icon="mdi:calendar-arrow-left"
						class="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-base text-[var(--site-primary)]"
					/>
					<input
						bind:this={endEl}
						type="text"
						readonly
						value={toText}
						placeholder={toText || '—'}
						class="site-input cursor-pointer pl-9"
						aria-label={labelTo}
						on:focus={() => picker?.show({ target: endEl })}
					/>
				</div>
			</div>
		</div>
	</div>
{/if}

<input type="hidden" name={nameFrom} value={from} />
<input type="hidden" name={nameTo} value={to} />
