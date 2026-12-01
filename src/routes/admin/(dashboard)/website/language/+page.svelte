<script>
	import { dev } from '$app/environment';
	import { loadScript, scripts } from '$lib/script';
	import { onMount } from 'svelte';

	import Button from '$components/framework/form/button.svelte';
	import { log } from '$lib/log';
	import Icon from '@iconify/svelte';
	import { Drawer } from 'flowbite-svelte';
	import toast from 'svelte-french-toast';
	import { sineIn } from 'svelte/easing';
	import Input from '../../../../../components/framework/form/input.svelte';
	import { columnDefs } from './definitions.js';

	let tabs = { active: 'all' },
		entry_drawer = true;

	let transitionParamsBottom = {
		x: 320,
		duration: 200,
		easing: sineIn,
	};

	let code = {
		code: '',
		en: '',
	};

	// GRID
	let gridDiv,
		gridApi,
		table = 'site_language',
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

			log(
				data.supabase,
				data.session.user.email,
				'edit',
				'website/language',
				{
					code: params.data.code,
					old: oldValue,
					new: newValue,
				}
			);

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
		const { data: newsletter_list, error } = await data.supabase
			.from(table)
			.select()
			.order('code');

		if (error && dev) return error;
		gridApi.setGridOption('rowData', newsletter_list);
	};

	const handle_insert = async (code) => {
		const { error } = await data.supabase.from(table).insert(code);
		if (error && dev) return error;
		handle_reload();

		log(
			data.supabase,
			data.session.user.email,
			'insert',
			'website/language',
			{
				new: code,
			}
		);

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

<div class="flex w-full justify-between px-5">
	<div class="-mb-px ml-5 flex w-full space-x-2">
		<a
			href="#all"
			on:click={() => {
				gridApi.setQuickFilter('');
				tabs.active = 'all';
				// handle_reload();
			}}
			class:active={tabs.active === 'all'}
			class="group inline-flex items-center gap-2 rounded-t-lg border border-b-0 px-5 py-1 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
		>
			<Icon icon="mdi:letter-a-circle" class="text-xl" />

			<span>ALL</span>
		</a>

		<a
			href="#seo"
			on:click={() => {
				gridApi.setQuickFilter('seo.');
				tabs.active = 'seo';
				// handle_reload();
			}}
			class:active={tabs.active === 'seo'}
			class="group inline-flex items-center gap-2 rounded-t-lg border border-b-0 px-5 py-1 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
		>
			<Icon icon="mdi:letter-s-circle" class="text-xl" />
			<span>SEO</span>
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
			class="h-8 rounded border px-3 text-xs shadow"
		/>
	</div>
	<div class="flex min-w-max gap-2 pb-1">
		<Button
			size="sm"
			onClick={() => {
				entry_drawer = false;
			}}
		>
			Add Entry
		</Button>
	</div>
</div>
<!-- GRID -->
<div class="border-1 h-[85vh] w-full px-5 pb-5 shadow-xl">
	<div bind:this={gridDiv} class="ag-theme-alpine h-full" />
</div>

<Drawer
	placement="right"
	transitionType="fly"
	transitionParams={transitionParamsBottom}
	bind:hidden={entry_drawer}
	bgColor="bg-black"
	divClass="overflow-y-auto z-50 p-4 bg-white dark:bg-white shadow shadow-2xl border-l-2 border-l-custom-accent"
	id="sidebar8"
>
	<div class="mb-4 border-b pb-2 text-sm">Add entry to languages</div>
	<div class="flex w-full flex-col justify-between gap-5">
		<div class="flex max-w-7xl flex-col gap-5">
			<Input
				change={(e) => {
					code.code = e.target.value;
				}}
				label="Code"
			/>
			<Input
				change={(e) => {
					code.en = e.target.value;
				}}
				label="English"
			/>
			<Input
				change={(e) => {
					code.es = e.target.value;
				}}
				label="Spanish"
			/>
			<Input
				change={(e) => {
					code.de = e.target.value;
				}}
				label="Deutsch"
			/>
		</div>
		<Button
			onClick={() => {
				handle_insert(code);
				code = {
					code: '',
					en: '',
					es: '',
					de: '',
				};
				entry_drawer = true;
			}}>Submit</Button
		>
	</div>
</Drawer>

<style type="postcss">
	.active {
		@apply text-indigo-500 border-indigo-500;
	}
</style>
