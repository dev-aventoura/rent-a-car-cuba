<script>
	/**
	 * Mapa de puntos de interés con Leaflet.
	 *
	 * Leaflet y su hoja de estilos se cargan solo en el navegador (`onMount`),
	 * así que la página se renderiza en servidor sin tocar `window`.
	 */
	import 'leaflet/dist/leaflet.css';
	import { onDestroy, onMount } from 'svelte';
	import Icon from '@iconify/svelte';
	import Alert from '$lib/site/components/Alert.svelte';
	import dict from '$lib/site/i18n/pages/map.js';

	export let data;

	$: tr = (key) => dict[data.lang]?.[key] ?? dict.es[key] ?? key;

	let mapContainer;
	/** @type {any} */
	let map = null;
	/** @type {any} */
	let leaflet = null;
	/** @type {any} */
	let markersLayer = null;
	/** @type {any} */
	let pinIcon = null;
	/** @type {Record<string, any>} */
	let markersById = {};

	let loading = true;
	let mapError = false;
	let query = '';
	/** @type {string | number | null} */
	let activeId = null;

	$: needle = query.trim().toLowerCase();
	$: filtered = (data.locations ?? []).filter((item) => {
		if (!needle) return true;
		return `${item.name} ${item.address}`.toLowerCase().includes(needle);
	});

	$: countLabel =
		filtered.length === 1
			? tr('count_one')
			: tr('count').replace('{n}', String(filtered.length));

	$: missingLabel =
		(data.missing ?? 0) > 0 ? tr('missing').replace('{n}', String(data.missing)) : '';

	// La lista lateral y los marcadores comparten el mismo filtro.
	$: if (leaflet && markersLayer) syncMarkers(filtered);

	/** Marcador dibujado con HTML propio para no depender de las imágenes de Leaflet. */
	function makePinIcon() {
		return leaflet.divIcon({
			className: 'rc-map-pin',
			html: '<span style="display:flex;height:28px;width:28px;align-items:center;justify-content:center;border-radius:9999px;border:2px solid #ffffff;background:#0c5983;box-shadow:0 2px 8px rgba(11,31,42,.35)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11a7 7 0 1 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></span>',
			iconSize: [28, 28],
			iconAnchor: [14, 28],
			popupAnchor: [0, -26]
		});
	}

	/**
	 * Contenido del popup como nodos de texto: nombre y dirección no se
	 * interpretan como HTML.
	 *
	 * @param {{ name: string, address: string }} item
	 */
	function popupNode(item) {
		const wrapper = document.createElement('div');
		const name = document.createElement('strong');
		name.textContent = item.name;
		name.style.display = 'block';
		wrapper.append(name);

		if (item.address) {
			const address = document.createElement('span');
			address.textContent = item.address;
			address.style.fontSize = '12px';
			address.style.color = '#38505c';
			wrapper.append(address);
		}
		return wrapper;
	}

	/** @param {Array<{ id: string | number, name: string, address: string, coordinates: [number, number] }>} items */
	function syncMarkers(items) {
		const icon = pinIcon ?? (pinIcon = makePinIcon());
		markersLayer.clearLayers();
		markersById = {};

		for (const item of items) {
			const marker = leaflet.marker(item.coordinates, { icon, title: item.name });
			marker.bindPopup(popupNode(item), { maxWidth: 260 });
			marker.on('click', () => (activeId = item.id));
			marker.addTo(markersLayer);
			markersById[item.id] = marker;
		}

		if (activeId !== null && !markersById[activeId]) activeId = null;
	}

	/** @param {{ id: string | number, name: string, address: string, coordinates: [number, number] }} item */
	function focusLocation(item) {
		if (!map) return;
		activeId = item.id;
		map.setView(item.coordinates, 13, { animate: true });
		const marker = markersById[item.id];
		if (marker) marker.openPopup();
	}

	onMount(async () => {
		try {
			const module = await import('leaflet');
			leaflet = module.default ?? module;

			map = leaflet.map(mapContainer, { zoomControl: true, scrollWheelZoom: true });
			map.setView([21.9, -79.5], 7);

			leaflet
				.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
					maxZoom: 19,
					attribution:
						'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
				})
				.addTo(map);

			markersLayer = leaflet.layerGroup().addTo(map);

			const points = (data.locations ?? []).map((item) => item.coordinates);
			if (points.length > 0) {
				map.fitBounds(leaflet.latLngBounds(points), { padding: [28, 28], maxZoom: 8 });
			}

			loading = false;
		} catch (cause) {
			console.error('[map] no se pudo inicializar Leaflet:', cause);
			mapError = true;
			loading = false;
		}
	});

	onDestroy(() => {
		if (map) map.remove();
		map = null;
	});
</script>

<svelte:head>
	<title>{tr('seo.title')}</title>
	<meta name="description" content={tr('seo.description')} />
</svelte:head>

<!-- Cabecera -->
<section class="border-b border-[var(--site-line)] bg-[var(--site-sand)]">
	<div class="site-container py-14 sm:py-20">
		<p class="site-eyebrow">{tr('hero.eyebrow')}</p>
		<h1 class="site-h1 mt-2">{tr('hero.title')}</h1>
		<p class="site-lead mt-3 max-w-2xl">{tr('hero.subtitle')}</p>
	</div>
</section>

<section class="site-container py-10 sm:py-14">
	{#if data.fromFallback}
		<div class="mb-5">
			<Alert tone="warning">{tr('error')}</Alert>
		</div>
	{/if}

	<div class="grid gap-5 lg:grid-cols-[minmax(0,360px)_1fr] lg:items-start">
		<!-- Buscador + lista -->
		<div class="site-card flex flex-col overflow-hidden">
			<div class="border-b border-[var(--site-line)] p-4">
				<label for="map-search" class="site-label">{tr('search')}</label>
				<div class="relative">
					<Icon
						icon="mdi:magnify"
						class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[var(--site-ink-soft)]"
					/>
					<input
						id="map-search"
						type="search"
						class="site-input pl-9"
						placeholder={tr('search_placeholder')}
						bind:value={query}
					/>
				</div>
				<p class="mt-2 text-xs font-medium text-[var(--site-ink-soft)]">{countLabel}</p>
				{#if missingLabel}
					<p class="mt-1 text-xs leading-relaxed text-[var(--site-ink-soft)]">{missingLabel}</p>
				{/if}
			</div>

			{#if filtered.length === 0}
				<div class="p-5">
					<p class="site-h3">{tr('empty.title')}</p>
					<p class="mt-1 text-sm text-[var(--site-ink-soft)]">{tr('empty.text')}</p>
				</div>
			{:else}
				<ul class="max-h-[520px] divide-y divide-[var(--site-line)] overflow-y-auto" aria-label={tr('list_title')}>
					{#each filtered as item (item.id)}
						<li>
							<button
								type="button"
								class="flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-[var(--site-sand)]"
								class:bg-[var(--site-sand)]={activeId === item.id}
								on:click={() => focusLocation(item)}
							>
								<span class="text-sm font-semibold text-[var(--site-ink)]">{item.name}</span>
								{#if item.address}
									<span class="text-xs leading-relaxed text-[var(--site-ink-soft)]">{item.address}</span>
								{/if}
							</button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		<!-- Mapa -->
		<div class="relative z-0">
			<div class="site-map" bind:this={mapContainer}></div>

			{#if loading}
				<div
					class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-3xl bg-white/80 backdrop-blur-sm"
				>
					<span
						class="h-8 w-8 animate-spin rounded-full border-2 border-[var(--site-line)] border-t-[var(--site-primary)]"
					></span>
					<p class="text-sm font-medium text-[var(--site-ink-soft)]">{tr('loading')}</p>
				</div>
			{:else if mapError}
				<div class="absolute inset-0 z-10 flex items-center justify-center rounded-3xl bg-white/80 p-6">
					<div class="max-w-sm">
						<Alert tone="error">{tr('error')}</Alert>
					</div>
				</div>
			{/if}
		</div>
	</div>

	<p class="mt-4 flex items-center gap-1.5 text-xs text-[var(--site-ink-soft)]">
		<Icon icon="mdi:gesture-tap" class="text-base" />
		{tr('map_hint')}
	</p>
</section>

<style>
	:global(.rc-map-pin) {
		background: transparent;
		border: 0;
	}

	:global(.site-map .leaflet-popup-content-wrapper) {
		border-radius: 0.75rem;
	}

	:global(.site-map .leaflet-popup-content) {
		margin: 0.7rem 0.9rem;
		font-family: inherit;
	}
</style>
