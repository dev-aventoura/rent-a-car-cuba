<script>
	import { dev } from '$app/environment';
	import { loadScript, scripts } from '$lib/script';
	import { onMount } from 'svelte';

	import Button from '$components/framework/form/button.svelte';
	import Icon from '@iconify/svelte';

	import { goto } from '$app/navigation';
	import toast from 'svelte-french-toast';
	import { columnDefs } from './definitions.js';

	let tabs = { active: 'before' };

	// GRID
	let gridDiv,
		gridApi,
		table = 'website_faq',
		load = false;

	const gridOptions = {
		rowHeight: 50,
		columnDefs: columnDefs(),
		//rowData: null,
		defaultColDef: {
			sortable: true,
			resizable: true,
			editable: true,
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
					name: 'Edit',
					action: async (p) => {
						//(params);
						goto('./FAQ/edit/' + params.node.data.id);
					},
					icon: '<iconify-icon icon="mdi-edit" class="pt-1 text-2xl" />',
					cssClasses: ['text-sky-700 cursor-pointer'],
				},
				'separator',
				{
					// custom item
					name: 'Borrar',
					action: async (p) => {
						//(params);
						deleteEntry(params.node.data.id);
					},
					icon: '<iconify-icon icon="mdi-delete" class="pt-1 text-2xl" />',
					cssClasses: ['text-red-700 cursor-pointer'],
				},
			];
		},
	};

	// Delete entry
	const deleteEntry = async (id) => {
		const { error } = await data.supabase
			.from(table)
			.delete()
			.eq('id', Number(id));

		toast.success('Deleting entry number ' + Number(id), {
			position: 'bottom-right',
			duration: 5000,
		});

		handle_reload(tabs.active);
	};

	export let data;

	const handle_reload = async (section) => {
		if (!load) return null;
		const { data: faq_list, error } = await data.supabase
			.from(table)
			.select()
			.eq('section', section);

		if (error && dev) return error;

		gridApi.setGridOption('rowData', faq_list);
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
		handle_reload(tabs.active);
	});
	$: handle_reload(tabs.active);
</script>

<div class="hidden w-full px-5 pb-5 sm:block">
	<div class="border-b border-gray-200">
		<nav class="-mb-px flex justify-between space-x-8" aria-label="Tabs">
			<!-- Current: "border-indigo-500 text-indigo-600", Default: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300" -->
			<div class="-mb-px flex space-x-8">
				<a
					href="#before"
					on:click={() => {
						tabs.active = 'before';
					}}
					class:active={tabs.active === 'before'}
					class="group inline-flex items-center gap-2 border-b-2 border-transparent px-1 py-2 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
				>
					<Icon icon="mdi:checkbox-blank" class="text-xl" />

					<span>Before</span>
				</a>

				<a
					href="#after"
					on:click={() => {
						tabs.active = 'after';
					}}
					class:active={tabs.active === 'after'}
					class="group inline-flex items-center gap-2 border-b-2 border-transparent px-1 py-2 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
				>
					<Icon icon="mdi:checkbox-blank" class="text-xl" />
					<span>After</span>
				</a>
			</div>
			<div class="flex gap-2">
				<Button
					size="sm"
					onClick={() => {
						goto('/admin/website/cms/FAQ/insert');
					}}
				>
					Insert
				</Button>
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
