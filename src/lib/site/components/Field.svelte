<script>
	/** Campo de texto con etiqueta, ayuda y error. */
	export let label = '';
	export let name = '';
	export let type = 'text';
	export let value = '';
	export let placeholder = '';
	export let autocomplete = '';
	export let required = false;
	export let error = '';
	export let hint = '';
	export let inputmode = '';
	export let min = '';
	export let max = '';

	$: id = `field-${name || Math.random().toString(36).slice(2, 8)}`;
</script>

<div class="w-full">
	<label for={id} class="site-label">
		{label}{#if required}<span class="ml-0.5 text-[var(--site-coral)]" aria-hidden="true">*</span>{/if}
	</label>

	<input
		{id}
		{name}
		{type}
		{placeholder}
		{autocomplete}
		{inputmode}
		{min}
		{max}
		value={value}
		required={required}
		class="site-input"
		class:!border-red-400={error}
		class:!ring-red-100={error}
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={error || hint ? `${id}-note` : undefined}
		on:input
		on:blur
	/>

	{#if error}
		<p id={`${id}-note`} class="mt-1.5 text-xs font-medium text-red-600">{error}</p>
	{:else if hint}
		<p id={`${id}-note`} class="mt-1.5 text-xs text-[var(--site-ink-soft)]">{hint}</p>
	{/if}
</div>
