<script>
	/** Encabezado de sección: antetítulo, título y entradilla opcionales. */
	export let eyebrow = '';
	export let title = '';
	export let subtitle = '';
	/** @type {'left'|'center'} */
	export let align = 'left';
</script>

<div
	class={`flex flex-col gap-4 ${align === 'center' ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'}`}
>
	<div class="max-w-2xl">
		{#if eyebrow}<p class="site-eyebrow mb-2">{eyebrow}</p>{/if}
		{#if title}<h2 class="site-h2">{title}</h2>{/if}
		{#if subtitle}<p class="site-lead mt-2">{subtitle}</p>{/if}
	</div>
	<div class="shrink-0 empty:hidden"><slot name="action" /></div>
</div>
