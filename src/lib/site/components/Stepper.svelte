<script>
	/** Indicador de pasos del embudo de reserva. */
	import Icon from '@iconify/svelte';

	/** @type {{ label: string }[]} */
	export let steps = [];
	/** Índice 0-based del paso actual. */
	export let current = 0;
</script>

<ol class="flex flex-wrap items-center gap-3 text-sm">
	{#each steps as step, index}
		<li class="flex items-center gap-2">
			<span
				class={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
					index < current
						? 'bg-emerald-100 text-emerald-700'
						: index === current
							? 'bg-[var(--site-primary)] text-white'
							: 'bg-[var(--site-sand)] text-[var(--site-ink-soft)]'
				}`}
			>
				{#if index < current}<Icon icon="mdi:check" class="text-base" />{:else}{index + 1}{/if}
			</span>
			<span
				class={`font-medium ${index === current ? 'text-[var(--site-ink)]' : 'text-[var(--site-ink-soft)]'}`}
			>
				{step.label}
			</span>
		</li>
		{#if index < steps.length - 1}
			<li aria-hidden="true" class="hidden h-px w-8 bg-[var(--site-line)] sm:block"></li>
		{/if}
	{/each}
</ol>
