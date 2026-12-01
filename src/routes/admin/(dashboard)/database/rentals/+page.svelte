<script>
	import { loadScript, scripts } from '$lib/script';
	import { onMount } from 'svelte';

	import { log } from '$lib/log.js';
	import { Modal } from 'flowbite-svelte';
	import toast from 'svelte-french-toast';
	import { columnDefs } from './definitions.js';

	let tabs = { active: 'before' };

	// GRID
	let gridDiv,
		gridApi,
		table = 'site_rental',
		details_modal = false,
		details_info,
		details_loading,
		load = false;

	const gridOptions = {
		rowHeight: 50,
		columnDefs: columnDefs(),
		masterDetail: true,
		// detailCellRenderer: (params) => {
		// 	let data = JSON.stringify(params.data.data, undefined, 2);
		// 	let extras = JSON.stringify(params.data.extras, undefined, 2);
		// 	return `<div class="flex h-[300px] justify-around gap-2 overflow-y-auto px-10">
		//         <div class="w-1/2">Data:<br>
		//         <pre>${data}</pre>
		//         </div>
		//         <div class="w-1/2">Extras:<br>
		//         <pre>${extras}</pre>
		//         </div>
		//         </div>`;
		// },
		//rowData: null,
		defaultColDef: {
			sortable: true,
			resizable: true,
			editable: false,
		},

		//pinnedBottomRowData: [inputRow],
		animateRows: true,
		//domLayout: 'autoHeight',
		// pagination: true,
		rowSelection: 'multiple',
		suppressRowTransform: true,
		cacheQuickFilter: true,
		paginationAutoPageSize: true,

		onFirstDataRendered: (params) => {
			if (window.innerWidth >= 1280) gridApi.sizeColumnsToFit();
			//autoSizeColumns(params);
		},
		onGridSizeChanged: (params) => {
			if (window.innerWidth >= 1280) gridApi.sizeColumnsToFit();
			//autoSizeColumns(params);
		},
		getContextMenuItems: (params) => {
			return [
				{
					// custom item
					name: 'Borrar',
					action: async (p) => {
						//(params);
						console.log(params.node);
						deleteEntry(params.node.data.id, params.node.data);
					},
					icon: '<iconify-icon icon="mdi-delete" class="pt-1 text-2xl" />',
					cssClasses: ['text-red-700 cursor-pointer'],
				},
				'separator',
				{
					// custom item
					name: 'Details',
					action: async (p) => {
						//(params);
						console.log(params.node.data.id);
						details_loading = true;
						details_modal = true;

						const { data: rental_data, error } = await data.supabase
							.from(table)
							.select()
							.eq('id', params.node.data.id);
						details_info = rental_data;
						delete details_info[0].data.supplier.SupplierNotes;
						console.log(details_info);
						details_loading = false;

						// deleteEntry(params.node.data.id, params.node.data);
					},
					icon: '<iconify-icon icon="mdi-delete" class="pt-1 text-2xl" />',
					cssClasses: ['text-sky-700 cursor-pointer'],
				},
			];
		},
	};

	// Delete entry
	const deleteEntry = async (id, info = {}) => {
		const { error } = await data.supabase
			.from(table)
			.delete()
			.eq('id', Number(id));

		log(
			data.supabase,
			data.session.user.email,
			'delete',
			'database/rentals',
			{
				data: info,
			}
		);
		toast.success('Delete entry', {
			position: 'bottom-right',
			duration: 5000,
		});

		handle_reload();
	};

	export let data;

	const handle_reload = async () => {
		if (!load) return null;
		// gridApi.setGridOption('rowData', []);
		// gridApi.setGridOption('loading', true);

		const { data: clients_list, error } = await data.supabase
			.from(table)
			.select(
				'id, created_at, client, ref, code, vendor, car_type, start_date, start_hour, end_date, end_hour, trip_loc_departure, trip_loc_return, trip_length'
			)
			.order('id', { ascending: false });

		if (error && dev) return error;
		gridApi.setGridOption('rowData', clients_list);
	};

	onMount(async () => {
		// Load the scripts
		if (!$scripts) {
			await loadScript(
				'../../../../ag-grid/ag-grid-enterprise.min.31.js'
			);
			$scripts = true;
		}

		// Initialize the GRID
		gridApi = agGrid.createGrid(gridDiv, gridOptions);

		load = true;
		handle_reload();
	});
	$: handle_reload();
</script>

<div class="mb-2 ml-5">
	<input
		type="text"
		on:input={(e) => {
			let val = e.target.value;

			val.length >= 3
				? (gridApi.setQuickFilter(val), console.log('Searching: ', val))
				: gridApi.setQuickFilter();
		}}
		placeholder="Search"
		class="px-3 py-1 text-xs border rounded shadow"
	/>
</div>
<!-- GRID -->
<div class="border-1 h-[85vh] w-full px-5 pb-5 shadow-xl">
	<div bind:this={gridDiv} class="h-full ag-theme-alpine" />
</div>

<Modal size="xl" bind:open={details_modal}>
	{#if details_loading}
		<div class="flex w-full min-h-[50vh] justify-center items-center">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="w-24 aspect-square"
				viewBox="0 0 24 24"
			>
				<rect width="24" height="24" fill="none" />
				<path
					fill="none"
					stroke="currentColor"
					stroke-dasharray="16"
					stroke-dashoffset="16"
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M12 3c4.97 0 9 4.03 9 9"
				>
					<animate
						fill="freeze"
						attributeName="stroke-dashoffset"
						dur="0.2s"
						values="16;0"
					/>
					<animateTransform
						attributeName="transform"
						dur="1.5s"
						repeatCount="indefinite"
						type="rotate"
						values="0 12 12;360 12 12"
					/>
				</path>
			</svg>
		</div>
	{:else}
		<pre>{JSON.stringify(details_info, null, 2)}</pre>
	{/if}
</Modal>
