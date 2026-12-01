<script>
	/** Área de texto con etiqueta y contador opcional. */
	export let label = '';
	export let name = '';
	export let value = '';
	export let placeholder = '';
	export let rows = 4;
	export let maxlength = null;
	export let hint = '';

	$: id = `textarea-${name || Math.random().toString(36).slice(2, 8)}`;
</script>

<div class="w-full">
	<label for={id} class="site-label">{label}</label>
	<textarea
		{id}
		{name}
		{rows}
		{placeholder}
		{maxlength}
		bind:value
		class="site-textarea"
		on:input
	></textarea>
	{#if hint}
		<p class="mt-1.5 text-xs text-[var(--site-ink-soft)]">{hint}</p>
	{/if}
</div>
