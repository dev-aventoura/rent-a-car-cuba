<script>
	import { dev } from '$app/environment';
	import { loadScript, scripts } from '$lib/script';
	import { onMount } from 'svelte';

	import Button from '$components/framework/form/button.svelte';
	import Input from '$components/framework/form/input.svelte';
	import { countryAPI } from '$lib';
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
		country_list = [],
		table = 'website_reviews',
		load = false,
		entry_drawer = true;

	let entry = {
		name: '',
		country: '',
		language: 'en',
		content: '',
		source: '',
		public: true,
	};

	export let data;

	const gridOptions = {
		rowHeight: 50,
		columnDefs: [],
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
				'../../../../ag-grid/ag-grid-enterprise.min.31.js',
			);
			$scripts = true;
		}

		let temp_country_list = await fetch(
			`${countryAPI}countries?fields=name,flags,alpha2Code`,
		).then((x) => x.json());

		// country_list = [{ value: 'AA', group: 'Principal' }];
		temp_country_list.forEach((e) => {
			let group = 'Countries';
			if (['DE', 'US', 'CU', 'ES', 'CA'].includes(alpha2Code))
				group = 'Principal';

			country_list = [
				...country_list,
				{
					value: e.alpha2Code,
					label: e.name,
					img: e.flags.png,
					// group: group,
				},
			];
		});

		let temp_sort_country_list = country_list.sort((a, b) => {
			if (a.label < b.label) return -1;
			if (a.label > b.label) return 1;

			return 0;
		});

		country_list = temp_sort_country_list;

		// Initialize the GRID
		gridOptions.columnDefs = await columnDefs(country_list);
		gridApi = agGrid.createGrid(gridDiv, gridOptions);

		load = true;
		handle_reload();
	});
	$: handle_reload();
</script>

<div class="flex justify-between w-full px-5 mb-2">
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

	<Button
		size="sm"
		onClick={() => {
			entry_drawer = false;
		}}
	>
		Add review
	</Button>
</div>

<!-- GRID -->
<div class="border-1 h-[84vh] w-full px-5 pb-5 shadow-xl">
	<div bind:this={gridDiv} class="h-full ag-theme-alpine" />
</div>

<Drawer
	placement="right"
	transitionType="fly"
	transitionParams={transitionParamsBottom}
	bind:hidden={entry_drawer}
	bgColor="bg-black"
	divClass="overflow-y-auto z-50 p-4 bg-white dark:bg-white shadow border-l-2 shadow-2xl border-l-custom-accent"
	id="sidebar8"
>
	<div class="pb-2 mb-4 text-sm font-bold border-b">Add Review</div>
	<div class="flex flex-col justify-between w-full gap-5">
		<div class="flex flex-col w-full gap-5">
			<Input
				change={(e) => {
					entry.name = e.target.value;
				}}
				label="Name"
			/>
			<Input
				change={(e) => {
					entry.source = e.target.value;
				}}
				label="Source"
			/>

			<div class="relative flex w-full">
				<label
					for="content"
					class="absolute top-0 px-1 text-xs -translate-y-1/2 bg-white left-3 text-custom-accent"
				>
					Content
				</label>
				<textarea
					name="content"
					id="content"
					class="h-[10lh] w-full rounded-lg border border-custom-accent px-2 py-2 text-sm"
					on:change={(e) => {
						entry.content = e.target.value;
					}}
				/>

				<!-- <Input
                    change={(e) => {
                        entry.content = e.target.value;
                    }}
                    label="Content"
                /> -->
			</div>
			<Select
				placeholder="Please select a country"
				clearable={false}
				label="Country"
				required={false}
				change={(e) => {
					entry.country = e.detail.value.toLowerCase();
				}}
				items={country_list}
			/>

			<Select
				placeholder="Please select a language"
				clearable={false}
				value={entry.language}
				label="Language"
				required={false}
				change={(e) => {
					entry.language = e.detail.value;
				}}
				items={[
					{ value: 'en', label: 'English' },
					{ value: 'de', label: 'Deutsch' },
					{ value: 'es', label: 'Español' },
				]}
			/>
		</div>

		<Button
			onClick={() => {
				handle_insert(entry);
				entry = {
					name: '',
					country: '',
					language: 'en',
					content: '',
					source: '',
					public: true,
				};
				entry_drawer = true;
			}}>Submit</Button
		>
	</div>
</Drawer>
