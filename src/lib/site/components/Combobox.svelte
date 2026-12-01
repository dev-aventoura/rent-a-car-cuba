<script>
	/**
	 * Selector personalizado con búsqueda, teclado y opciones enriquecidas.
	 *
	 * Sustituye al `<select>` nativo para poder enseñar, en cada punto de
	 * recogida, el destino, el tipo (aeropuerto / oficina / hotel), el horario y
	 * la dirección. Envía el valor en un input oculto para que el formulario siga
	 * funcionando como GET normal.
	 *
	 * `variant="bare"` pinta el control sin caja ni etiqueta externa, para
	 * integrarlo dentro de una tarjeta (buscador).
	 */
	import { createEventDispatcher, tick } from 'svelte';
	import Icon from '@iconify/svelte';
	import { t } from '$lib/site/i18n/index.js';

	export let name = '';
	export let label = '';
	export let value = '';
	/** @type {{ value: string, label: string, group?: string, meta?: string, desc?: string, type?: 'A'|'H'|'L' }[]} */
	export let options = [];
	export let placeholder = '';
	export let lang = 'es';
	export let disabled = false;
	export let hint = '';
	/** @type {'default'|'bare'} */
	export let variant = 'default';
	export let grouped = false;
	export let icon = 'mdi:map-marker-outline';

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
				`${option.label} ${option.group ?? ''} ${option.meta ?? ''} ${option.desc ?? ''}`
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
	{#if label && variant === 'default'}
		<span class="site-label" id={`${name}-label`}>{label}</span>
	{/if}

	<button
		type="button"
		bind:this={trigger}
		class={variant === 'bare'
			? 'group flex h-full w-full items-start gap-3 rounded-[22px] px-4 py-3 text-left transition hover:bg-[var(--site-sand)]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]/25'
			: 'flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--site-line)] bg-white px-3.5 py-2.5 text-left shadow-sm transition hover:border-[var(--site-primary)]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]/30'}
		class:cursor-not-allowed={disabled}
		class:opacity-60={disabled}
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-controls={`${name}-listbox`}
		aria-labelledby={label && variant === 'default' ? `${name}-label` : undefined}
		on:click={toggle}
		on:keydown={onKeydown}
	>
		<span class="flex min-w-0 items-center gap-2.5">
			<Icon
				icon={icon}
				class={variant === 'bare'
					? 'mt-0.5 shrink-0 text-xl text-[var(--site-primary)]'
					: 'shrink-0 text-lg text-[var(--site-primary)]'}
			/>
			{#if variant === 'bare'}
				<span class="min-w-0">
					<span class="block text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--site-ink-soft)]">
						{label}
					</span>
					{#if selected}
						<span class="line-clamp-2 text-[15px] font-semibold leading-snug">
							{selected.label}
						</span>
						<span class="mt-0.5 block truncate text-[11px] leading-tight text-[var(--site-ink-soft)]">
							{selected.meta ?? ''}
						</span>
					{:else}
						<span class="block text-sm text-slate-400">{placeholder}</span>
					{/if}
				</span>
			{:else if selected}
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
			class={`shrink-0 text-lg text-[var(--site-ink-soft)] transition ${variant === 'bare' ? 'self-center' : ''} ${open ? 'rotate-180' : ''}`}
		/>
	</button>

	{#if open}
		<div
			bind:this={panel}
			class="absolute left-0 z-40 mt-2 w-full min-w-[300px] overflow-hidden rounded-2xl border border-[var(--site-line)] bg-white shadow-2xl sm:min-w-[340px]"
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
				class="max-h-80 overflow-y-auto py-1"
				tabindex="-1"
			>
				{#each filtered as option, index}
					{#if grouped && (index === 0 || filtered[index - 1]?.group !== option.group)}
						<li
							role="presentation"
							class="px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--site-ink-soft)]"
						>
							{option.group}
						</li>
					{/if}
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
								icon={option.type === 'A'
									? 'mdi:airplane'
									: option.type === 'H'
										? 'mdi:office-building-marker'
										: 'mdi:office-building-outline'}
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
