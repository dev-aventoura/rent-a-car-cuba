<script>
	// import search from '$lib/frontend/search';
	import { loadScript, scripts } from '$lib/script';
	import { createClient } from '@supabase/supabase-js';
	// import { toast } from '@zerodevx/svelte-toast';
	import { onMount } from 'svelte';
	import { CountStatusBarComponent, columnDefs } from './definitions.js';

	export let data;
	let addUserModal;

	// let isAdmin = data.profile.admin;

	let gridDiv, gridApi;

	// Declare Search and Subscribe to search store
	// $search = '';

	const gridOptions = {
		rowHeight: 50,
		columnDefs: columnDefs(data),
		//rowData: null,
		defaultColDef: {
			sortable: true,
			resizable: true,
			editable: false,
		},
		statusBar: {
			statusPanels: [
				{
					statusPanel: CountStatusBarComponent,
					align: 'right',
				},
			],
		},
		//pinnedBottomRowData: [inputRow],
		animateRows: true,
		// domLayout: 'autoHeight',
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
				.from('profiles')
				.update({ [field]: newValue })
				.eq('id', id);
			if (error) console.log(error);
			// toast.push('Updated field');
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
			// return [
			// 	{
			// 		// custom item
			// 		name: 'Cambiar Password',
			// 		action: async (p) => {
			// 			// params;
			// 			change_password(
			// 				params.node.data.id,
			// 				params.node.data.email
			// 			);
			// 		},
			// 		icon: '<iconify-icon icon="mdi-form-textbox-password" class="text-2xl" />',
			// 		cssClasses: ['text-sky-700 cursor-pointer'],
			// 	},
			// 	'separator',
			// 	{
			// 		// custom item
			// 		name: 'Borrar',
			// 		action: async (p) => {
			// 			// params;
			// 			deleteEntry(
			// 				params.node.data.id,
			// 				params.node.data.email
			// 			);
			// 		},
			// 		icon: '<iconify-icon icon="mdi-delete" class="text-2xl" />',
			// 		cssClasses: ['text-red-700 cursor-pointer'],
			// 	},
			// ];
		},
	};

	// Delete entry
	const deleteEntry = async (id, email) => {
		let are_u_sure = confirm('Are you sure to delete the user: ' + email);
		if (!are_u_sure) return null;

		const supabase = createClient(data.supabase_url, data.service_key, {
			auth: {
				autoRefreshToken: false,
				persistSession: false,
			},
		});

		// Access auth admin api
		const adminAuthClient = supabase.auth.admin;

		const { data: user, error } = await adminAuthClient.deleteUser(id);
		// toast.push('Deleted user ' + id);

		handleReload();
	};

	const change_password = async (id, email) => {
		let pass = prompt('Inserte el password');
		let pass_repeat = prompt('Repita el password');

		if (pass != pass_repeat) return null;

		const supabase = createClient(data.supabase_url, data.service_key, {
			auth: {
				autoRefreshToken: false,
				persistSession: false,
			},
		});

		// Access auth admin api
		const adminAuthClient = supabase.auth.admin;

		const { data: user, error } = await adminAuthClient.updateUserById(id, {
			password: pass,
		});
		// toast.push('Updated password to user ' + id);

		handleReload();
	};

	const autoSizeColumns = (params) => {
		const colIds = params.columnApi
			.getAllDisplayedColumns()
			.map((col) => col.getColId());

		params.columnApi.autoSizeColumns(colIds);
	};

	const handleReload = async () => {
		const { data: profiles, error } = await data.supabase
			.from('profiles', { ascending: false })
			.select()
			.order('id', { ascending: false });

		if (error) console.log(error);
		gridApi.setGridOption('rowData', profiles);
	};

	onMount(async () => {
		/// Load scripts
		if (!$scripts) {
			await loadScript(
				'../../../../ag-grid/ag-grid-enterprise.min.31.js'
			);
			$scripts = true;
		}

		// Initialize the GRID

		gridApi = agGrid.createGrid(gridDiv, gridOptions);
		gridApi.setGridOption('rowData', data.data.profiles);

		// new agGrid.Grid(gridDiv, gridOptions);
		// gridOptions.api.setRowData(data.data.profiles);

		// search.subscribe((val) => {
		// 	//if (!val) return false;
		// 	val.length >= 3
		// 		? (gridOptions.api.setQuickFilter(val),
		// 			console.log('Searching: ', val))
		// 		: gridOptions.api.setQuickFilter();
		// });
	});
</script>

<svelte:head>
	<script
		src="https://code.iconify.design/iconify-icon/1.0.7/iconify-icon.min.js"
	></script>
</svelte:head>

<!-- GRID -->
<div class="border-1 mx-5 h-[85vh] shadow-xl">
	<div bind:this={gridDiv} class="ag-theme-alpine h-full" />
</div>

<!-- <AddUser
	modalVar={addUserModal}
	{data}
	ret_function={() => {
		addUserModal = false;
	}}
	callback={() => {
		handleReload();
	}}
/> -->
