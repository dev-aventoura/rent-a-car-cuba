<script>
	import { dev } from '$app/environment';
	import { loadScript, scripts } from '$lib/script';
	import { onMount } from 'svelte';

	import toast from 'svelte-french-toast';
	import { columnDefs } from './definitions.js';

	let tabs = { active: 'before' };

	// GRID
	let gridDiv,
		gridApi,
		table = 'site_clients',
		load = false;

	const gridOptions = {
		rowHeight: 50,
		columnDefs: columnDefs(),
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
		onCellEditingStopped: async (params) => {
			// let field = params.column.colId;
			// let id = params.data.id;

			// let newValue = params.newValue,
			// 	oldValue = params.oldValue;

			// if (oldValue === newValue) return;

			// const { error } = await data.supabase
			// 	.from(table)
			// 	.update({ [field]: newValue })
			// 	.eq('id', id);

			// if (error) console.log(error);
			toast.success('Updated field', {
				position: 'bottom-right',
				duration: 5000,
			});
		},
		onFirstDataRendered: (params) => {
			if (window.innerWidth >= 1280) gridApi.sizeColumnsToFit();
			//autoSizeColumns(params);
		},
		onGridSizeChanged: (params) => {
			if (window.innerWidth >= 1280) gridApi.sizeColumnsToFit();
			//autoSizeColumns(params);
		},
		// getContextMenuItems: (params) => {
		// 	return [
		// 		{
		// 			// custom item
		// 			name: 'Borrar',
		// 			action: async (p) => {
		// 				//(params);
		// 				deleteEntry(params.node.data.id);
		// 			},
		// 			icon: '<iconify-icon icon="mdi-delete" class="pt-1 text-2xl" />',
		// 			cssClasses: ['text-red-700 cursor-pointer'],
		// 		},
		// 	];
		// },
	};

	// // Delete entry
	// const deleteEntry = async (id) => {
	// 	const { error } = await data.supabase
	// 		.from(table)
	// 		.delete()
	// 		.eq('id', Number(id));
	// 	// toast.push('Deleting entry number ' + Number(id));
	// 	handle_reload();
	// };

	export let data;

	const handle_reload = async () => {
		if (!load) return null;
		const { data: clients_list, error } = await data.supabase
			.from(table)
			.select()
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
