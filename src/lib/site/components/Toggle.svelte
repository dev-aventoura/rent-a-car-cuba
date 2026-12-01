<script>
	/**
	 * Interruptor (switch) del sitio.
	 *
	 * Se usa como control propio en el buscador para mostrar u ocultar el
	 * segundo punto de recogida, en lugar del checkbox nativo.
	 */
	import { createEventDispatcher } from 'svelte';

	export let checked = false;
	export let label = '';
	export let name = '';

	const dispatch = createEventDispatcher();

	function toggle() {
		checked = !checked;
		dispatch('change', checked);
	}
</script>

<button
	type="button"
	role="switch"
	aria-checked={checked}
	class="group inline-flex items-center gap-2.5 rounded-full py-1 pr-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]/30"
	on:click={toggle}
>
	<span
		class={`relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors duration-200 ${
			checked ? 'bg-[var(--site-primary)]' : 'bg-slate-300 group-hover:bg-slate-400'
		}`}
		aria-hidden="true"
	>
		<span
			class={`absolute top-[3px] h-4 w-4 rounded-full bg-white shadow-sm transition-all duration-200 ${
				checked ? 'left-[19px]' : 'left-[3px]'
			}`}
		></span>
	</span>
	<span
		class={`text-[12px] font-semibold transition-colors ${
			checked ? 'text-[var(--site-primary)]' : 'text-[var(--site-ink-soft)]'
		}`}
	>
		{label}
	</span>
	{#if name}
		<input type="checkbox" {name} bind:checked hidden />
	{/if}
</button>
