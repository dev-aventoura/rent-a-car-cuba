<script>
	import { _, locale } from '$language/i18n';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';

	export let data;

	const flag_url = (code) =>
		code
			? `https://kapowaz.github.io/square-flags/flags/${code}.svg`
			: null;

	let reviews_list = [];
	let loading = true;
	let error = null;

	onMount(async () => {
		try {
			const { data: rows, error: dbError } = await data.supabase
				.from('website_reviews')
				.select()
				.eq('public', true)
				.order('id', { ascending: false });

			if (dbError) throw dbError;
			reviews_list = rows ?? [];
		} catch (e) {
			console.error('[testimonials]', e);
			error = e;
			reviews_list = [];
		} finally {
			loading = false;
		}
	});

	$: reviews = reviews_list.filter((r) => r.language === $locale);
</script>

{#if loading || reviews.length > 0 || error}
	<section class="py-10 sm:py-14">
		<div class="mx-auto w-full max-w-7xl px-5 sm:px-10">
			<header class="mx-auto mb-10 max-w-2xl text-center">
				<h2
					class="font-heading text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl"
				>
					{@html $_('static.testimonials.title')}
				</h2>
			</header>

			{#if loading}
				<ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{#each Array(3) as _, i (i)}
						<li
							class="animate-pulse rounded-2xl bg-white p-6 ring-1 ring-slate-200"
						>
							<div
								class="mb-4 h-4 w-3/4 rounded bg-slate-200"
							></div>
							<div
								class="mb-2 h-3 w-full rounded bg-slate-100"
							></div>
							<div
								class="mb-2 h-3 w-5/6 rounded bg-slate-100"
							></div>
							<div
								class="mb-6 h-3 w-2/3 rounded bg-slate-100"
							></div>
							<div
								class="flex items-center gap-3 border-t border-slate-100 pt-4"
							>
								<div
									class="h-10 w-10 rounded-full bg-slate-200"
								></div>
								<div class="flex-1 space-y-2">
									<div
										class="h-3 w-1/2 rounded bg-slate-200"
									></div>
									<div
										class="h-2 w-1/3 rounded bg-slate-100"
									></div>
								</div>
							</div>
						</li>
					{/each}
				</ul>
			{:else if error}
				<div
					class="rounded-2xl bg-red-50 p-6 text-center text-sm text-red-700 ring-1 ring-red-200"
				>
					No se pudieron cargar los testimonios.
				</div>
			{:else if reviews.length > 0}
				<ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{#each reviews as r, i (r.id)}
						<li in:fly={{ duration: 500, y: 20, delay: i * 100 }}>
							<figure
								class="group relative flex h-full flex-col justify-between gap-5 overflow-hidden rounded-2xl bg-white p-6 ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-1 hover:ring-custom-main/40 hover:shadow-xl hover:shadow-custom-main/10"
							>
								<svg
									aria-hidden="true"
									class="absolute right-4 top-4 h-10 w-10 text-custom-main/10"
									viewBox="0 0 24 24"
									fill="currentColor"
								>
									<path
										d="M7.17 6C4.87 7.28 3.5 9.5 3.5 12.31c0 2.74 1.6 4.69 3.76 4.69 1.87 0 3.24-1.34 3.24-3.13 0-1.72-1.2-2.97-2.83-2.97-.32 0-.68.05-1.01.17.31-1.63 1.6-3.14 3.26-3.94L7.17 6Zm9.55 0c-2.3 1.28-3.67 3.5-3.67 6.31 0 2.74 1.6 4.69 3.76 4.69 1.87 0 3.24-1.34 3.24-3.13 0-1.72-1.2-2.97-2.83-2.97-.32 0-.68.05-1.01.17.31-1.63 1.6-3.14 3.26-3.94L16.72 6Z"
									/>
								</svg>

								<blockquote class="relative flex-1">
									<p
										class="line-clamp-6 text-sm leading-relaxed text-slate-700"
									>
										{r.content}
									</p>
								</blockquote>

								<figcaption
									class="flex items-center gap-3 border-t border-slate-100 pt-4"
								>
									{#if flag_url(r.country)}
										<img
											alt={`${r.name} — ${r.country}`}
											src={flag_url(r.country)}
											loading="lazy"
											class="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-custom-main/20"
										/>
									{:else}
										<div
											class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-custom-main/10 text-sm font-bold text-custom-main"
										>
											{r.name?.charAt(0)?.toUpperCase() ??
												'?'}
										</div>
									{/if}
									<div class="min-w-0">
										<div
											class="truncate text-sm font-semibold text-slate-900"
										>
											{r.name}
										</div>
										<div
											class="truncate text-xs uppercase tracking-wider text-slate-500"
										>
											{r.country}
										</div>
									</div>
								</figcaption>
							</figure>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}
