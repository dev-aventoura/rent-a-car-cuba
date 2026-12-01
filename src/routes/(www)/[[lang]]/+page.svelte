<script>
	import Blogs from '$components/design/modules/front_page/blogs.svelte';
	import FrontPageCars from '$components/design/modules/front_page/cars.svelte';
	import Reviews from '$components/design/modules/front_page/reviews.svelte';
	import Trusted from '$components/design/modules/front_page/trusted.svelte';
	import { _ } from '$language/i18n.js';
	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';

	export let data;
	// export let load;

	// if (dev) console.log('Loading');
</script>

<div class="flex flex-col gap-10 mb-5">
	<!-- Trusted -->
	<section
		class="flex-col items-center justify-center hidden w-full text-white bg-custom-accent-dark sm:flex sm:rounded-lg"
	>
		<Trusted />
	</section>

	<!-- Car List -->
	{#key $rental.locale}
		<section>
			<FrontPageCars {data} />
		</section>
	{/key}

	<!-- Blogs -->
	<section>
		<Blogs {data} />
	</section>

	<!-- Testimonials -->
	<section class="sm:mx-10">
		<Reviews {data} />
	</section>

	<div class="flex justify-center w-full">
		<div
			class="flex items-center max-w-5xl gap-3 px-2 py-1 mx-5 text-xs border border-opacity-50 rounded-lg min-h-12 border-custom-main text-custom-main sm:mx-0"
		>
			<div><Icon icon="mdi:asterisk" class="text-xl" /></div>
			{@html $_('rental.extras.insurance_text')}
		</div>
	</div>
</div>
