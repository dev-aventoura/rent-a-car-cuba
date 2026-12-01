<script>
	/**
	 * Selector de hora propio (sin `<select>` nativo).
	 *
	 * Muestra la hora elegida y abre una lista desplazable con las franjas de
	 * recogida del negocio. El valor viaja en un input oculto para que el
	 * formulario funcione con o sin JavaScript.
	 */
	import { createEventDispatcher, tick } from 'svelte';
	import Icon from '@iconify/svelte';

	export let name = '';
	export let label = '';
	export let value = '10:00';
	/** @type {string[]} */
	export let options = [];
	export let compact = false;

	const dispatch = createEventDispatcher();

	let open = false;
	let activeIndex = 0;
	let trigger;
	let panel;

	$: if (open && !options.includes(value)) activeIndex = 0;

	/** Cierra el panel si el clic fue fuera. */
	function onWindowClick(event) {
		if (!open) return;
		if (trigger?.contains(event.target) || panel?.contains(event.target)) return;
		open = false;
	}

	async function toggle() {
		open = !open;
		if (open) {
			activeIndex = Math.max(0, options.indexOf(value));
			await tick();
			panel?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
		}
	}

	function pick(time) {
		value = time;
		open = false;
		dispatch('change', time);
	}

	function onKeydown(event) {
		if (!open && (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown')) {
			event.preventDefault();
			toggle();
			return;
		}
		if (!open) return;

		if (event.key === 'Escape') {
			event.preventDefault();
			open = false;
			trigger?.focus();
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			activeIndex = Math.min(activeIndex + 1, options.length - 1);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			activeIndex = Math.max(activeIndex - 1, 0);
		} else if (event.key === 'Enter') {
			event.preventDefault();
			const time = options[activeIndex];
			if (time) pick(time);
		}
	}
</script>

<svelte:window on:click={onWindowClick} />

<div class="relative w-full">
	<span class="site-label">{label}</span>

	<button
		type="button"
		bind:this={trigger}
		class="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--site-line)] bg-white px-3 py-2.5 text-left text-sm font-semibold shadow-sm transition hover:border-[var(--site-primary)]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]/30"
		class:hidden={compact}
		aria-haspopup="listbox"
		aria-expanded={open}
		on:click={toggle}
		on:keydown={onKeydown}
	>
		<span class="flex items-center gap-2">
			<Icon icon="mdi:clock-outline" class="text-base text-[var(--site-primary)]" />
			{value}
		</span>
		<Icon icon="mdi:chevron-down" class={`text-base text-[var(--site-ink-soft)] transition ${open ? 'rotate-180' : ''}`} />
	</button>

	{#if open}
		<div
			bind:this={panel}
			class="absolute left-0 right-0 z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-[var(--site-line)] bg-white py-1 shadow-2xl"
			role="listbox"
			tabindex="-1"
		>
			{#each options as time, index}
				<button
					type="button"
					role="option"
					aria-selected={time === value}
					data-active={index === activeIndex}
					class={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition ${
						index === activeIndex ? 'bg-[var(--site-primary)]/5' : 'bg-white'
					}`}
					on:click={() => pick(time)}
					on:mouseenter={() => (activeIndex = index)}
				>
					{time}
					{#if time === value}
						<Icon icon="mdi:check" class="text-base text-[var(--site-primary)]" />
					{/if}
				</button>
			{/each}
		</div>
	{/if}

	{#if name}
		<input type="hidden" {name} {value} />
	{/if}
</div>
