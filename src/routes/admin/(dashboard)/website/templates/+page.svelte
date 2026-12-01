<script>
	import { dev } from '$app/environment';
	import { loadScript, scripts } from '$lib/script';
	import { onMount } from 'svelte';

	import Button from '$components/framework/form/button.svelte';

	import { goto } from '$app/navigation';
	import { log } from '$lib/log.js';
	import toast from 'svelte-french-toast';
	import { columnDefs } from './definitions.js';

	let tabs = { active: 'before' };

	// GRID
	let gridDiv,
		gridApi,
		main_list = [],
		table = 'website_templates',
		load = false;

	const sendEmail = async (email, template) => {
		console.log('Sending email...');
		let data = {
			template: template,
			booking: {
				client: email,
				ref: 'BKI0000001',
				code: 'CUBRCGAVVENECONO1',
				price: '500',
				vendor: 'VIA Rent a Car',
				trip_length: 7,
				car_type: 'Default Car Type',
				trip_loc_departure: {
					Name: 'Default Pick-up Location',
					Loc: 'Cayo Santa Maria',
					Desc: 'Pedraplen #3',
				},
				trip_loc_return: {
					Name: 'Default Drop-Off Location',
					Loc: 'Cayo Santa Maria',
					Desc: 'Pedraplen #3',
				},
				start_date: '2024-09-01',
				start_hour: '10:30',
				end_date: '2024-09-07',
				end_hour: '10:30',
			},
			personal: {
				full_name: 'Mr. John Smith (default)',
				salutation: 'Mr.',
				name: 'John',
				surname: 'Smith',
				age: 35,
				language: 'de',
				country: 'Afghanistan',
				nationality: 'Albania',
				birthdate: '1988-09-08',
				address: 'Frierson Ave',
				zipcode: '3306',
				city: 'Tampa',
				passport: '1234567890',
				phone: '+53 5 123456',
				flight: '123456',
				message: 'Vegan diet',
			},
		};
		let res = await fetch('/api/email', {
			method: 'POST',
			body: JSON.stringify(data),
		});
		// res = JSON.parse(await res.text());
		// response = await res;
	};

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
		// onCellEditingStopped: async (params) => {
		// 	let field = params.column.colId;
		// 	let id = params.data.id;

		// 	let newValue = params.newValue,
		// 		oldValue = params.oldValue;

		// 	if (oldValue === newValue) return;

		// 	const { error } = await data.supabase
		// 		.from(table)
		// 		.update({ [field]: newValue })
		// 		.eq('id', id);

		// 	if (error) console.log(error);
		// 	toast.success('Field updated', {
		// 		position: 'bottom-right',
		// 		duration: 5000,
		// 	});
		// },
		onFirstDataRendered: (params) => {
			if (window.innerWidth >= 1280) gridApi.sizeColumnsToFit();
			//autoSizeColumns(params);
		},
		onGridSizeChanged: (params) => {
			if (window.innerWidth >= 1280) gridApi.sizeColumnsToFit();
			//autoSizeColumns(params);
		},
		onRowDoubleClicked: (params) => {
			goto('./templates/edit/' + params.node.data.id);
		},
		getContextMenuItems: (params) => {
			return [
				{
					// custom item
					name: 'Edit',
					action: async (p) => {
						//(params);
						goto('./templates/edit/' + params.node.data.id);
					},
					icon: '<iconify-icon icon="mdi-edit" class="pt-1 text-2xl" />',
					cssClasses: ['text-sky-700 cursor-pointer'],
				},
				'separator',
				{
					name: 'Send template to...',
					action: async (p) => {
						let email = prompt('Email to send the template?');
						if (!email) return null;

						sendEmail(email, params.node.data.code);

						toast.success(
							`Template "${params.node.data.code}" send to ${email}`,
							{
								position: 'bottom-right',
								duration: 5000,
							}
						);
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
		const { data: list, error } = await data.supabase
			.from(table)
			.delete()
			.eq('id', Number(id));

		log(data.supabase, data.session.user.email, 'delete', 'templates', {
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
		const { data: list, error } = await data.supabase
			.from(table)
			.select()
			.order('id');

		if (error && dev) return error;

		gridApi.setGridOption('rowData', list);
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

<div class="flex justify-between w-full px-5 pb-2">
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

	<nav class="flex justify-end space-x-8" aria-label="Tabs">
		<!-- Current: "border-indigo-500 text-indigo-600", Default: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300" -->

		<div class="flex gap-2">
			<Button
				size="sm"
				onClick={() => {
					goto('/admin/website/templates/insert');
				}}
			>
				Insert Template
			</Button>
		</div>
	</nav>
</div>

<!-- GRID -->
<div class="border-1 h-[82vh] w-full px-5 pb-5 shadow-xl">
	<div bind:this={gridDiv} class="h-full ag-theme-alpine" />
</div>
