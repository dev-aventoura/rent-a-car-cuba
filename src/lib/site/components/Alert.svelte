<script>
	/** Aviso en línea: error, info o éxito. */
	import Icon from '@iconify/svelte';

	/** @type {'error'|'info'|'success'|'warning'} */
	export let tone = 'info';

	const tones = {
		error: {
			wrapper: 'border-red-200 bg-red-50 text-red-800',
			icon: 'mdi:alert-circle-outline'
		},
		info: {
			wrapper: 'border-sky-200 bg-sky-50 text-sky-900',
			icon: 'mdi:information-outline'
		},
		success: {
			wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-900',
			icon: 'mdi:check-circle-outline'
		},
		warning: {
			wrapper: 'border-amber-200 bg-amber-50 text-amber-900',
			icon: 'mdi:alert-outline'
		}
	};

	$: style = tones[tone] ?? tones.info;
</script>

<div class={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${style.wrapper}`} role="status">
	<Icon icon={style.icon} class="mt-0.5 shrink-0 text-lg" />
	<div class="min-w-0"><slot /></div>
</div>
