<script>
	/**
	 * Selector de rango de fechas con easepick.
	 *
	 * Sustituye a los dos `<input type="date">` nativos: permite elegir el rango
	 * de un tirón (RangePlugin), bloquea fechas pasadas y días sueltos, y enseña
	 * el número de días en el propio calendario.
	 *
	 * Los valores ISO viajan en inputs ocultos (`from` / `to`), de modo que el
	 * formulario GET sigue funcionando aunque el JavaScript no cargue.
	 */
	import { createEventDispatcher, onMount, onDestroy } from 'svelte';
	import Icon from '@iconify/svelte';
	import pickerCss from '@easepick/bundle/dist/index.css?inline';

	export let from = '';
	export let to = '';
	export let lang = 'es';
	export let nameFrom = 'from';
	export let nameTo = 'to';
	export let labelFrom = 'Recogida';
	export let labelTo = 'Devolución';

	const dispatch = createEventDispatcher();

	const LOCALES = { es: 'es-ES', en: 'en-GB', de: 'de-DE' };
	const LOCALE_TEXT = {
		es: { cancel: 'Cancelar', apply: 'Aplicar' },
		en: { cancel: 'Cancel', apply: 'Apply' },
		de: { cancel: 'Abbrechen', apply: 'Übernehmen' }
	};

	let startEl;
	let endEl;
	/** @type {any} */
	let picker = null;
	let mounted = false;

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
			border-radius: 16px;
			border: 1px solid #e6e1d8;
			box-shadow: 0 24px 60px -24px rgba(11, 31, 42, 0.45);
			padding: 4px;
		}
		.container .header .month-name { font-weight: 800; letter-spacing: -0.01em; }
		.container .day { border-radius: 10px; font-weight: 600; }
		.container .day.selected { box-shadow: none; }
		.container .day.today { color: #ef476f; }
		.container .daynames-row .dayname { text-transform: uppercase; font-size: 10px; letter-spacing: 0.08em; opacity: 0.7; }
		.container footer .unit { border-radius: 10px; font-weight: 700; }
		.container footer .apply-button { background: #0c5983; color: #fff; }
		.container footer .apply-button:disabled { opacity: 0.4; }
	`;

	/** `2026-12-05` → `vie, 5 dic 2026` (solo presentación). */
	function display(iso) {
		if (!iso) return '';
		const date = new Date(`${iso}T12:00:00`);
		if (Number.isNaN(date.getTime())) return '';
		const locale = LOCALES[lang] ?? 'es-ES';
		return new Intl.DateTimeFormat(locale, {
			weekday: 'short',
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		}).format(date);
	}

	$: fromText = display(from) || (mounted ? '' : '—');
	$: toText = display(to) || (mounted ? '' : '—');

	async function init() {
		const { easepick } = await import('@easepick/bundle');

		picker = new easepick.create({
			element: startEl,
			elementEnd: endEl,
			css: [pickerCss, BRAND_CSS].join('\n'),
			format: 'ddd, D MMM YYYY',
			lang: LOCALES[lang] ?? 'es-ES',
			locale: LOCALE_TEXT[lang] ?? LOCALE_TEXT.es,
			zIndex: 80,
			readonly: true,
			autoApply: true,
			RangePlugin: { tooltip: true, tooltipNumber: (numDays) => numDays },
			LockPlugin: { minDate: new Date(), minDays: 1 }
		});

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

		mounted = true;
	}

	onMount(() => {
		init();
	});

	onDestroy(() => {
		picker?.destroy();
		picker = null;
	});
</script>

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

	<input type="hidden" name={nameFrom} value={from} />
	<input type="hidden" name={nameTo} value={to} />
</div>
