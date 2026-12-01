<script>
	import { dev } from '$app/environment';
	import { loadScript, scripts } from '$lib/script';
	import { onMount } from 'svelte';

	import Button from '$components/framework/form/button.svelte';

	import { goto } from '$app/navigation';
	import { log } from '$lib/log.js';
	import Icon from '@iconify/svelte';
	import toast from 'svelte-french-toast';
	import { columnDefs } from './definitions.js';

	let tabs = { active: 'articles' };

	// GRID
	let gridDiv,
		gridApi,
		table = 'website_info',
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
			toast.success('Field updated', {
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
		onRowDoubleClicked: (params) => {
			goto('./info/edit/' + params.node.data.id);
		},
		getContextMenuItems: (params) => {
			return [
				{
					// custom item
					name: 'Edit',
					action: async (p) => {
						//(params);
						goto('./info/edit/' + params.node.data.id);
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
						deleteEntry(params.node.data.id, params.node.data);
					},
					icon: '<iconify-icon icon="mdi-delete" class="pt-1 text-2xl" />',
					cssClasses: ['text-red-700 cursor-pointer'],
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

		log(data.supabase, data.session.user.email, 'delete', 'website/info', {
			id: Number(id),
			data: info,
		});
		toast.success('Deleting entry number ' + Number(id), {
			position: 'bottom-right',
			duration: 5000,
		});

		handle_reload(tabs.active);
	};

	export let data;

	const handle_reload = async () => {
		if (!load) return null;

		let _public = true;
		if (tabs.active == 'information') _public = false;

		const { data: faq_list, error } = await data.supabase
			.from(table)
			.select(
				`id, author, permalink, title, media, language, public, menu, frontpage`
			)
			.eq('public', _public)
			.order('title');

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
		handle_reload();
	});
</script>

<div class="hidden w-full px-5 sm:block">
	<nav class="flex justify-between space-x-8" aria-label="Tabs">
		<!-- Current: "border-indigo-500 text-indigo-600", Default: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300" -->
		<div class="-mb-px ml-5 flex w-full space-x-2">
			<a
				href="#articles"
				on:click={() => {
					tabs.active = 'articles';
					handle_reload();
				}}
				class:active={tabs.active === 'articles'}
				class="group inline-flex items-center gap-2 rounded-t-lg border border-b-0 px-5 py-1 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
			>
				<Icon icon="mdi:letter-a-circle" class="text-xl" />

				<span>Articles</span>
			</a>

			<a
				href="#information"
				on:click={() => {
					tabs.active = 'information';
					handle_reload();
				}}
				class:active={tabs.active === 'information'}
				class="group inline-flex items-center gap-2 rounded-t-lg border border-b-0 px-5 py-1 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
			>
				<Icon icon="mdi:letter-i-circle" class="text-xl" />
				<span>Information</span>
			</a>

			<input
				type="text"
				on:input={(e) => {
					let val = e.target.value;

					val.length >= 3
						? (gridApi.setQuickFilter(val),
							console.log('Searching: ', val))
						: gridApi.setQuickFilter();
				}}
				placeholder="Search"
				class="mt-1 h-8 rounded border px-3 text-xs shadow"
			/>
		</div>
		<div class="flex min-w-max gap-2 pb-2">
			<Button
				size="sm"
				onClick={() => {
					goto('/admin/website/cms/info/insert');
				}}
			>
				Insert Article
			</Button>
		</div>
	</nav>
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
