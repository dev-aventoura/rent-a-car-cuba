<script>
	/**
	 * Selector personalizado con búsqueda, teclado y opciones enriquecidas.
	 *
	 * Sustituye al `<select>` nativo para poder enseñar, en cada punto de
	 * recogida, la ciudad, el tipo (aeropuerto / oficina) y la dirección, que es
	 * la información que el cliente necesita para elegir bien. Envía el valor en
	 * un input oculto para que el formulario siga funcionando como GET normal.
	 */
	import { createEventDispatcher, tick } from 'svelte';
	import Icon from '@iconify/svelte';
	import { t } from '$lib/site/i18n/index.js';

	export let name = '';
	export let label = '';
	export let value = '';
	/** @type {{ value: string, label: string, meta?: string, desc?: string, type?: 'A'|'L' }[]} */
	export let options = [];
	export let placeholder = '';
	export let lang = 'es';
	export let disabled = false;
	export let hint = '';

	const dispatch = createEventDispatcher();

	let open = false;
	let query = '';
	let activeIndex = 0;
	let trigger;
	let panel;
	let searchInput;

	$: tr = (key) => t(lang, key);
	$: selected = options.find((option) => option.value === value) ?? null;
	$: filtered = query.trim()
		? options.filter((option) =>
				`${option.label} ${option.meta ?? ''} ${option.desc ?? ''}`
					.toLowerCase()
					.includes(query.trim().toLowerCase())
			)
		: options;
	$: if (open && activeIndex >= filtered.length) activeIndex = Math.max(filtered.length - 1, 0);

	/** Cierra el panel si el clic fue fuera. */
	function onWindowClick(event) {
		if (!open) return;
		if (trigger?.contains(event.target) || panel?.contains(event.target)) return;
		open = false;
	}

	async function toggle() {
		if (disabled) return;
		open = !open;
		if (open) {
			query = '';
			activeIndex = Math.max(
				0,
				filtered.findIndex((option) => option.value === value)
			);
			await tick();
			searchInput?.focus();
		}
	}

	function pick(option) {
		value = option.value;
		open = false;
		dispatch('change', option.value);
	}

	/** Navegación con teclado dentro del panel. */
	function onKeydown(event) {
		if (!open && (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ')) {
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
			activeIndex = Math.min(activeIndex + 1, filtered.length - 1);
			scrollActiveIntoView();
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			activeIndex = Math.max(activeIndex - 1, 0);
			scrollActiveIntoView();
		} else if (event.key === 'Enter') {
			event.preventDefault();
			const option = filtered[activeIndex];
			if (option) pick(option);
		}
	}

	async function scrollActiveIntoView() {
		await tick();
		panel?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
	}
</script>

<svelte:window on:click={onWindowClick} />

<div class="relative w-full">
	{#if label}
		<span class="site-label" id={`${name}-label`}>{label}</span>
	{/if}

	<button
		type="button"
		bind:this={trigger}
		class="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--site-line)] bg-white px-3.5 py-2.5 text-left shadow-sm transition hover:border-[var(--site-primary)]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]/30"
		class:cursor-not-allowed={disabled}
		class:opacity-60={disabled}
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-controls={`${name}-listbox`}
		aria-labelledby={label ? `${name}-label` : undefined}
		on:click={toggle}
		on:keydown={onKeydown}
	>
		<span class="flex min-w-0 items-center gap-2">
			<Icon icon="mdi:map-marker-outline" class="shrink-0 text-lg text-[var(--site-primary)]" />
			{#if selected}
				<span class="min-w-0">
					<span class="block truncate text-sm font-semibold leading-tight">{selected.label}</span>
					<span class="block truncate text-[11px] leading-tight text-[var(--site-ink-soft)]">
						{selected.meta ?? ''}
					</span>
				</span>
			{:else}
				<span class="text-sm text-slate-400">{placeholder}</span>
			{/if}
		</span>
		<Icon
			icon="mdi:chevron-down"
			class={`shrink-0 text-lg text-[var(--site-ink-soft)] transition ${open ? 'rotate-180' : ''}`}
		/>
	</button>

	{#if open}
		<div
			bind:this={panel}
			class="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-2xl border border-[var(--site-line)] bg-white shadow-2xl"
		>
			<div class="border-b border-[var(--site-line)] p-2">
				<div class="relative">
					<Icon
						icon="mdi:magnify"
						class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-slate-400"
					/>
					<input
						bind:this={searchInput}
						bind:value={query}
						type="text"
						class="w-full rounded-lg border-0 bg-[var(--site-sand)] py-2 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400"
						placeholder={tr('search.pickup')}
						on:keydown={onKeydown}
					/>
				</div>
			</div>

			<ul
				id={`${name}-listbox`}
				role="listbox"
				class="max-h-72 overflow-y-auto py-1"
				tabindex="-1"
			>
				{#each filtered as option, index}
					<li
						role="option"
						aria-selected={option.value === value}
						data-active={index === activeIndex}
					>
						<button
							type="button"
							class={`flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition ${
								index === activeIndex ? 'bg-[var(--site-primary)]/5' : 'bg-white'
							}`}
							on:click={() => pick(option)}
							on:mouseenter={() => (activeIndex = index)}
						>
							<Icon
								icon={option.type === 'A' ? 'mdi:airplane' : 'mdi:office-building-outline'}
								class="mt-0.5 shrink-0 text-base text-[var(--site-ink-soft)]"
							/>
							<span class="min-w-0 flex-1">
								<span class="flex items-center gap-2">
									<span class="truncate text-sm font-semibold">{option.label}</span>
									{#if option.value === value}
										<Icon icon="mdi:check" class="shrink-0 text-sm text-[var(--site-primary)]" />
									{/if}
								</span>
								{#if option.meta}
									<span class="block truncate text-xs text-[var(--site-ink-soft)]">{option.meta}</span>
								{/if}
								{#if option.desc}
									<span class="mt-0.5 block truncate text-[11px] text-slate-400">{option.desc}</span>
								{/if}
							</span>
						</button>
					</li>
				{:else}
					<li class="px-4 py-6 text-center text-sm text-[var(--site-ink-soft)]">—</li>
				{/each}
			</ul>
		</div>
	{/if}

	{#if name}
		<input type="hidden" {name} {value} />
	{/if}

	{#if hint}
		<p class="mt-1.5 text-[11px] text-[var(--site-ink-soft)]">{hint}</p>
	{/if}
</div>
