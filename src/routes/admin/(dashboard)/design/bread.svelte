<script>
	import { page } from '$app/stores';

	let bread = [];
	const get_breadcrumbs = () => {
		let route = $page.route.id.replace('/admin/(dashboard)', '').split('/');

		return route;
	};

	const generate_url = (q) => {
		let b = get_breadcrumbs();

		let r = '';
		for (let index = 1; index <= q; index++) {
			if (b[index] === '[id]') {
				r += '/' + $page.params.id;
			} else {
				r += '/' + b[index];
			}
		}

		return '/admin' + r;
	};

	const get_text = (b) => {
		if (b === '[id]') return $page.params.id;
		return b;
	};

	$: if ($page) bread = get_breadcrumbs();
</script>

<div class="mx-5 mb-2 flex gap-1 text-xs">
	<a
		href="/admin"
		class="flex items-center gap-1 rounded-lg border border-transparent px-2 py-1 duration-500 hover:border-slate-200 hover:bg-slate-100"
	>
		<span class="block h-5 w-5">
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
				<path
					fill="currentColor"
					d="M10 20v-6h4v6h5v-8h3L12 3L2 12h3v8z"
				/>
			</svg>
		</span>
		Dashboard
	</a>
	{#each bread as b, i}
		{#if b != ''}
			{@const text = get_text(b)}
			<span class="flex items-center gap-1 capitalize">
				<span class="block h-4 w-4 text-slate-400">
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
						<path
							fill="currentColor"
							d="M8.59 16.58L13.17 12L8.59 7.41L10 6l6 6l-6 6z"
						/>
					</svg>
				</span>
				{#if i >= 2}
					<a
						href={generate_url(i)}
						class="flex items-center gap-1 rounded-lg border border-transparent px-2 py-1 duration-500 hover:border-slate-200 hover:bg-slate-100"
					>
						{text}
					</a>
				{:else}
					{text}
				{/if}
			</span>
		{/if}
	{/each}
</div>
