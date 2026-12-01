<script>
	/** Select nativo con la piel del sitio. */
	export let label = '';
	export let name = '';
	export let value = '';
	export let required = false;
	export let error = '';
	export let hint = '';
	/** @type {{ value: string, label: string }[]} */
	export let options = [];
	export let placeholder = '';

	$: id = `select-${name || Math.random().toString(36).slice(2, 8)}`;
</script>

<div class="w-full">
	<label for={id} class="site-label">
		{label}{#if required}<span class="ml-0.5 text-[var(--site-coral)]" aria-hidden="true">*</span>{/if}
	</label>

	<select
		{id}
		{name}
		bind:value
		required={required}
		class="site-select"
		class:!border-red-400={error}
		aria-invalid={error ? 'true' : undefined}
		on:change
	>
		{#if placeholder}<option value="">{placeholder}</option>{/if}
		{#each options as option}
			<option value={option.value}>{option.label}</option>
		{/each}
	</select>

	{#if error}
		<p class="mt-1.5 text-xs font-medium text-red-600">{error}</p>
	{:else if hint}
		<p class="mt-1.5 text-xs text-[var(--site-ink-soft)]">{hint}</p>
	{/if}
</div>
