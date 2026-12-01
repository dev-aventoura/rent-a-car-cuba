<script>
	import { onMount } from 'svelte';

	export let data;
	export let initialView = [22, -80]; // Cuba
	export let initialZoom = 7; // Cuba Zoom Level

	let map,
		mapContainer,
		loading = true;

	let _stations = [];

	const createMap = async (container) => {
		let m = L.map(container, {
			preferCanvas: false,
			inertia: true,
			zoomControl: true,
		}).setView(initialView, initialZoom);

		L.tileLayer(
			'https://{s}.tile.jawg.io/jawg-terrain/{z}/{x}/{y}{r}.png?access-token=iDphxVRL9KF7tYNksBgwUTXdgbKXCZ6REMgtItEUx58tfgP5XLYEDXdFDXGbksf6',
			{
				// subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
				maxZoom: 19,
			}
		).addTo(m);

		_stations.map((item) => {
			let icon = L.divIcon({
				className: 'custom-div-icon',
				html: `<div class="relative w-full duration-500 group ">
                    <iconify-icon icon="fa-solid:map-marker" class="absolute -left-[4px] -top-0.5 z-0 text-3xl text-white"></iconify-icon>
                    <iconify-icon icon="fa-solid:map-marker" class="absolute -left-[2px] z-0 text-2xl text-custom-main duration-500 group-hover:text-custom-main/50"></iconify-icon>
                    <span class="absolute flex justify-center w-10 mt-1 -left-[13px] -top-[5px] text-sm font-bold text-white uppercase z-90">
                    <iconify-icon icon="mdi:fuel-pump" class="absolute z-0 mt-1 text-white size-3"></iconify-icon>
                        </span>
                    </div>`,
				iconAnchor: [15, 25],
			}); // Create the icon

			let mark = L.marker(item.coordinates, { icon: icon });

			mark.bindTooltip(
				`<div class="flex flex-col">
                    <span class="text-sm font-bold">${item.name}</span>
                    <span  text-xs>${item.address}</span>
                    </div>`,
				{
					direction: 'right',
				}
			).openTooltip(); // Create the marker Tooltip

			mark.addTo(m);
		});

		return m;
	};

	const extract_locations = (csv) => {
		let rows = csv.split('\n');
		let _rows = [];
		rows.forEach((e) => {
			let match = e.replaceAll('\r', '').split(',');
			let item = {
				name: match[0],
				address: match[1],
				coordinates: [
					parseFloat(match[2]) || 0,
					parseFloat(match[3]) || 0,
				],
			};
			_rows = [..._rows, item];
		});

		return _rows;
	};

	onMount(async () => {
		console.log(data);
		const { data: location, error: location_error } = await data.supabase
			.from('site_map_locations')
			.select();

		if (location_error && dev) console.log(location_error);
		_stations = location;

		L = (await import('leaflet')).default;
		map = await createMap(mapContainer);
		loading = false;

		// 	let _locations = extract_locations(locations);
		// 	console.log(data);

		// 	const { data: location, error: location_error } = await data.supabase
		// 		.from('site_map_locations')
		// 		.insert(_locations);

		// 	if (location_error && dev) console.log(location_error);
	});
</script>

<svelte:head>
	<link
		rel="stylesheet"
		href="https://unpkg.com/leaflet@1.6.0/dist/leaflet.css"
		crossorigin=""
	/>
	<script
		src="https://code.iconify.design/iconify-icon/1.0.8/iconify-icon.min.js"
	></script>
</svelte:head>

<div
	class="flex items-center justify-center w-full h-full min-h-[50vh] border mb-10 rounded-lg overflow-hidden"
>
	<div class="w-full h-full min-h-[50vh]" bind:this={mapContainer} />
</div>

<style type="postcss">
	:global(.leaflet-control-attribution) {
		display: none;
	}

	:global(.leaflet-control-container .leaflet-routing-container) {
		display: none;
	}

	:global(.leaflet-control-fullscreen) {
		background-image: url('/icons/fullScreen.svg');
	}

	:global(.icon-home) {
		@apply border-2 border-slate-400 px-2 shadow-lg rounded-lg;
		display: inline-block;
		width: 32px;
		height: 32px;
		/* Add background image */
		background: url('https://api.iconify.design/mdi/map-marker-path.svg')
			no-repeat center center / contain white;
	}

	:global(.icon-home:hover) {
		@apply scale-125 duration-500;
	}
</style>
