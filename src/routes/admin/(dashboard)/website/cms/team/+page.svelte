<script>
	import { dev } from '$app/environment';
	import { loadScript, scripts } from '$lib/script';
	import { onMount } from 'svelte';

	import Button from '$components/framework/form/button.svelte';
	import Input from '$components/framework/form/input.svelte';
	import { Drawer } from 'flowbite-svelte';
	import toast from 'svelte-french-toast';
	import { sineIn } from 'svelte/easing';
	import Select from '../../../../../../components/framework/form/select.svelte';
	import { columnDefs } from './definitions.js';

	let tabs = { active: 'before' };

	let transitionParamsBottom = {
		x: 320,
		duration: 200,
		easing: sineIn,
	};

	// GRID
	let gridDiv,
		gridApi,
		table = 'website_team',
		load = false,
		entry_drawer = true;
	let entry = {
		name: '',
		position: '',
		office: 'freiburg',
		media: '',
	};

	export let data;

	const gridOptions = {
		rowHeight: 50,
		columnDefs: columnDefs(data.supabase.storageUrl),
		//rowData: null,
		defaultColDef: {
			sortable: false,
			resizable: true,
			editable: true,
			filter: true,
		},
		// rowDragManaged: true,
		autoGroupColumnDef: {
			headerName: 'Office',
			width: 100,
		},
		rowDragManaged: true,
		groupDefaultExpanded: 1,
		//pinnedBottomRowData: [inputRow],
		animateRows: true,
		//domLayout: 'autoHeight',
		// pagination: true,
		// rowSelection: 'multiple',
		suppressRowTransform: true,
		cacheQuickFilter: true,

		onCellEditingStarted: (params) => {
			let field = params.column.colId;
			if (field == 'media') return false;

			// open gallery and upload image
		},

		onCellEditingStopped: async (params) => {
			let field = params.column.colId;

			if (field == 'media') return false;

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
		// toast.push('Deleting entry number ' + Number(id));
		toast.success('Entry deleted', {
			position: 'bottom-right',
			duration: 5000,
		});
		handle_reload();
	};

	const handle_reload = async () => {
		if (!load) return null;
		const { data: team_list, error } = await data.supabase
			.from(table)
			.select()
			.order('id', { ascending: true });

		console.log(team_list);

		if (error && dev) return error;

		gridApi.setGridOption('rowData', team_list);
		// gridOptions.api.setRowData(feedback_list);
	};

	const handle_insert = async (code) => {
		const { error } = await data.supabase.from(table).insert(code);
		if (error && dev) return error;
		handle_reload();

		toast.success('Entry submitted', {
			position: 'bottom-right',
			duration: 5000,
		});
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

<div class="mb-2 flex w-full justify-between px-5">
	<input
		type="text"
		on:input={(e) => {
			let val = e.target.value;

			val.length >= 3
				? (gridApi.setQuickFilter(val), console.log('Searching: ', val))
				: gridApi.setQuickFilter();
		}}
		placeholder="Search"
		class="rounded border px-3 py-1 text-xs shadow"
	/>

	<Button
		size="sm"
		onClick={() => {
			entry_drawer = false;
		}}
	>
		Add team member
	</Button>
</div>

<!-- GRID -->
<div class="border-1 h-[85vh] w-full px-5 pb-5 shadow-xl">
	<div bind:this={gridDiv} class="ag-theme-alpine h-full" />
</div>

<Drawer
	transitionType="fly"
	placement="right"
	transitionParams={transitionParamsBottom}
	bind:hidden={entry_drawer}
	bgColor="bg-black"
	divClass="overflow-y-auto z-50 p-4 bg-white dark:bg-white shadow shadow-2xl border-l-2 border-custom-accent"
	id="sidebar8"
>
	<div class="mb-4 border-b pb-2 text-sm font-bold">Add Team Member</div>
	<div class="flex w-full flex-col justify-between gap-5">
		<div class="flex max-w-7xl flex-col gap-5">
			<Input
				change={(e) => {
					entry.name = e.target.value;
				}}
				label="Name"
			/>
			<Input
				change={(e) => {
					entry.position = e.target.value;
				}}
				label="Position"
			/>
			<!-- <Input
				value={entry.office}
				change={(e) => {
					entry.office = e.target.value;
				}}
				label="Office"
			/> -->
			<Select
				placeholder="Please select an office"
				clearable={false}
				value={entry.office}
				label="Language"
				required={false}
				change={(e) => {
					entry.office = e.detail.value;
				}}
				items={[
					{ value: 'freiburg', label: 'Freiburg' },
					{ value: 'habana', label: 'Habana' },
				]}
			/>
			<Input
				change={(e) => {
					entry.media = e.target.value;
				}}
				label="Media"
			/>
		</div>
		<Button
			onClick={() => {
				handle_insert(entry);
				entry = {
					name: '',
					position: '',
					media: '',
				};
				entry_drawer = true;
			}}>Submit</Button
		>
	</div>
</Drawer>
