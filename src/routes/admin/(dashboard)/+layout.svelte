<script>
	import '@fontsource/roboto';
	import { Toaster } from 'svelte-french-toast';

	import '$root/app.css';
	import Bread from './design/bread.svelte';
	import Navbar from './design/navbar.svelte';
	import Sidebar from './design/sidebar.svelte';

	export let data;
</script>

<svelte:head>
	<title>Admin - Rent a car Cuba</title>
</svelte:head>

<div class="flex h-full min-h-screen w-full">
	<Sidebar />

	<div class="flex w-full flex-col pl-16">
		<Navbar {data} />
		<Bread />
		<slot />
	</div>
</div>

<Toaster />
