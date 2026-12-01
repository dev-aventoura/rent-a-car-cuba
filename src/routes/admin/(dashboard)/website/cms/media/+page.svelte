<script>
	import MediaManager from '../../../components/media/media_manager.svelte';

	export let data;

	// console.log(data);
	//test
</script>

<MediaManager backend={data.supabase} />
