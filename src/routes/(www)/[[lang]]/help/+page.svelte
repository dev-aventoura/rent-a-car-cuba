<script>
	import { _, locale } from '$language/i18n';
	export let data;

	// This will track the index of the currently open FAQ, or 'null' if none are open
	let openFaqIndex = -1;

	let faqsList_after = [];
	let faqsList_before = [];

	function toggleFaq(index) {
		// If the index matches the currently open FAQ, close it by setting it to null
		// Otherwise, set the openFaqIndex to the current index
		openFaqIndex = openFaqIndex === index ? null : index;
	}
</script>

<section class="mx-auto my-12 max-w-screen-xl px-4 leading-relaxed md:px-8">
	<div class="space-y-3 text-center">
		<div class="space-y-3 text-center">
			<h1 class="text-3xl font-semibold text-gray-800">
				{@html $_('faq.title')}
			</h1>
			<p class="mx-auto max-w-lg text-lg text-gray-600">
				{@html $_('faq.subtitle')}
			</p>
		</div>
	</div>
	<div class="relative mx-auto mt-14 flex max-w-5xl flex-col gap-3 sm:gap-5">
		<div
			class="flex w-full justify-center text-xl font-bold tracking-tight text-custom-main sm:-ml-5"
		>
			{@html $_('faq.section.before')}
		</div>
		{#each data.data.faq.filter((obj) => obj.section == 'before') as item, index}
			{#if item.language == $locale}
				<button
					class="w-full overflow-hidden rounded-lg min-h-12 border-2 {openFaqIndex ===
					index
						? 'border-custom-main'
						: 'border-gray-200'} text-sm shadow"
					on:click={() => toggleFaq(index)}
				>
					<span
						class="flex min-h-10 w-full cursor-pointer px-2 sm:px-5 items-center justify-between text-left font-medium text-gray-700 {openFaqIndex ===
						index
							? 'shadow-xl'
							: ''}"
					>
						<span class="ml-2 flex h-full w-full items-center"
							>{item.title}</span
						>
						{#if openFaqIndex === index}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="ml-2 h-5 w-5 text-gray-500"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M20 12H4"
								/>
							</svg>
						{:else}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="ml-2 h-5 w-5 text-gray-500"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M6 9l6 6 6-6"
								/>
							</svg>
						{/if}
					</span>

					<div
						class="{openFaqIndex === index
							? 'max-h-64 opacity-100 overflow-y-auto'
							: 'max-h-0 opacity-0'} flex justify-start text-left transition-all ease-in-out duration-300"
					>
						<div class="p-5">
							{@html item.content}
						</div>
					</div>
				</button>
			{/if}
		{/each}
	</div>

	<div class="relative mx-auto mt-14 flex max-w-5xl flex-col gap-2 sm:gap-5">
		<div
			class="flex w-full justify-center text-xl font-bold tracking-tight text-custom-main sm:-ml-5"
		>
			{@html $_('faq.section.after')}
		</div>
		{#each data.data.faq.filter((obj) => obj.section == 'after') as item, index}
			{#if item.language == $locale}
				<button
					class="w-full overflow-hidden rounded-lg min-h-12 border-2 {openFaqIndex ===
					index
						? 'border-custom-main'
						: 'border-gray-200'} text-sm shadow"
					on:click={() => toggleFaq(index)}
				>
					<span
						class="flex min-h-10 w-full cursor-pointer px-2 sm:px-5 items-center justify-between text-left font-medium text-gray-700 {openFaqIndex ===
						index
							? 'shadow-xl'
							: ''}"
					>
						<span class="ml-2 flex h-full w-full items-center"
							>{item.title}</span
						>
						{#if openFaqIndex === index}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="ml-2 h-5 w-5 text-gray-500"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M20 12H4"
								/>
							</svg>
						{:else}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="ml-2 h-5 w-5 text-gray-500"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M6 9l6 6 6-6"
								/>
							</svg>
						{/if}
					</span>

					<div
						class="{openFaqIndex === index
							? 'max-h-64 opacity-100 overflow-y-auto'
							: 'max-h-0 opacity-0'} flex justify-start text-left transition-all ease-in-out duration-300"
					>
						<div class="p-5">
							{@html item.content}
						</div>
					</div>
				</button>
			{/if}
		{/each}
	</div>

	<div class="mt-10 w-full text-center text-sm">
		{@html $_('faq.questions')}
		<a
			class="text-custom-main-dark font-bold hover:text-custom-main"
			href="/contact">{@html $_('faq.contact')}</a
		>
	</div>
</section>
