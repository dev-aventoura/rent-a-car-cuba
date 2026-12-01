<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import '$root/app.css';
</script>

<main>
	<div
		class="mx-auto my-24 flex max-w-screen-xl items-center justify-start px-4 md:px-8"
	>
		<div class="mx-auto max-w-lg space-y-3 text-center">
			<h3 class="font-semibold text-rose-600">{$page.status} Error</h3>
			<p class="text-4xl font-semibold text-gray-800 sm:text-5xl">
				Page {$page.error.message}
			</p>
			<p class="text-gray-600">
				Sorry, the page you are looking for could not be found or has
				been removed.
			</p>
			<div class="flex flex-wrap items-center justify-center gap-3">
				<a
					href={'/error'}
					on:click|preventDefault={() => {
						goto($page.url.origin);
					}}
					class="block rounded-lg bg-slate-600 px-4 py-2 font-medium text-white duration-150 hover:bg-slate-500 active:bg-slate-700"
				>
					Go back
				</a>
				<a
					href="mailto:dev@aventoura.cu"
					class="block rounded-lg border px-4 py-2 font-medium text-gray-700 duration-150 hover:bg-gray-50 active:bg-gray-100"
				>
					Contact support
				</a>
			</div>
		</div>
	</div>
</main>
