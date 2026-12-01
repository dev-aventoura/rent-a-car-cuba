<script>
	import { dev } from '$app/environment';
	import { loadScript, scripts } from '$lib/script';
	import { onMount } from 'svelte';

	import Icon from '@iconify/svelte';
	import { columnDefs } from './definitions.js';

	let tab = 'action',
		loading = false;

	// GRID
	let gridDiv,
		gridApi,
		table = tab + '_logs',
		load = false;

	const gridOptions = {
		rowHeight: 50,
		// columnDefs: columnDefs(tab),
		//rowData: null,
		defaultColDef: {
			sortable: true,
			resizable: true,
			editable: true,
		},
		getRowStyle: (params) => {
			if (!params?.data?.action) return null;

			switch (params.data.action) {
				case 'delete':
					return { background: 'rgb(254, 226, 226)' };
				case 'insert':
					return { background: 'rgb(236, 253, 245)' };
				case 'edit':
					return { background: 'rgb(239, 246, 255)' };
				default:
					return { background: 'rgb(250, 245, 255)' };
			}

			// return { background: 'rgb(187 247 208)' };
		},

		//pinnedBottomRowData: [inputRow],
		animateRows: true,
		//domLayout: 'autoHeight',
		pagination: true,
		paginationPageSize: 25,

		rowSelection: 'multiple',
		suppressRowTransform: true,
		cacheQuickFilter: true,
		paginationAutoPageSize: true,
		onCellEditingStopped: async (params) => {
			let field = params.column.colId;
			let id = params.data.id;

			let newValue = params.newValue,
				oldValue = params.oldValue;

			if (oldValue === newValue) return;

			const { error } = await data.supabase
				.from(table)
				.update({ [field]: newValue })
				.eq('id', id);

			if (error) console.log(error);
			//toast.push('Updated field');
		},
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
						deleteEntry(params.node.data.id);
					},
					disabled: true,
					icon: '<iconify-icon icon="mdi-delete" class="pt-1 text-2xl" />',
					cssClasses: ['text-red-700 cursor-pointer'],
				},
			];
		},
	};

	// Delete entry
	const deleteEntry = async (id) => {
		// const { error } = await data.supabase
		// 	.from(table)
		// 	.delete()
		// 	.eq('id', Number(id));
		// toast.success('Deleting entry number ' + Number(id), {
		// 	position: 'bottom-right',
		// 	duration: 5000,
		// });
		// handle_reload(tabs.active);
	};

	export let data;

	const handle_reload = async () => {
		if (!load) return null;

		loading = true;
		gridApi.setGridOption('columnDefs', null);
		gridApi.setGridOption('rowData', null);
		// gridApi.setGridOption('loading', true);

		const { data: log_list, error } = await data.supabase
			.from(table)
			.select()
			.order('id', { ascending: false })
			.limit(500);

		if (error && dev) return error;

		// gridApi.setGridOption('loading', false);
		gridApi.setGridOption('columnDefs', columnDefs(tab));
		gridApi.setGridOption('rowData', log_list);
		loading = false;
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
</script>

<div class="hidden w-full px-5 pb-5 sm:block">
	<div class="border-b border-gray-200">
		<nav
			class="-mb-px ml-5 flex justify-between space-x-8"
			aria-label="Tabs"
		>
			<!-- Current: "border-indigo-500 text-indigo-600", Default: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300" -->
			<div class="-mb-px flex space-x-8">
				<a
					href="#action"
					on:click={async () => {
						tab = 'action';
						table = tab + '_logs';
						await handle_reload();
						gridApi.sizeColumnsToFit();
					}}
					class:active={tab === 'action'}
					class="group inline-flex items-center gap-2 border-b-2 border-transparent px-1 py-2 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
				>
					<Icon
						icon={loading == true && tab == 'action'
							? 'line-md:loading-loop'
							: 'mdi:comment-alert'}
						class="text-xl"
					/>
					<span>Admin</span>
				</a>
				<a
					href="#chatbot"
					on:click={async () => {
						tab = 'chatbot';
						table = tab + '_logs';
						await handle_reload();
						gridApi.sizeColumnsToFit();
					}}
					class:active={tab === 'chatbot'}
					class="group inline-flex items-center gap-2 border-b-2 border-transparent px-1 py-2 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
				>
					<Icon
						icon={loading == true && tab == 'chatbot'
							? 'line-md:loading-loop'
							: 'mdi:comment-quote'}
						class="text-xl"
					/>

					<span>Chatbot</span>
				</a>
			</div>
		</nav>
	</div>
</div>
<!-- GRID -->
<div class="border-1 h-[82vh] w-full px-5 pb-5 shadow-xl">
	<div bind:this={gridDiv} class="ag-theme-alpine h-full" />
</div>

<style type="postcss">
	.active {
		@apply text-indigo-500 border-indigo-500;
	}
</style>
