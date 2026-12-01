<script>
	import { _, locale } from '$language/i18n';
	import sanitizeHtml from 'sanitize-html';
	import { fly } from 'svelte/transition';

	export let data;

	const ARTICLES_LIMIT = 4;
	const SKELETON_COUNT = ARTICLES_LIMIT;

	let articles = [];
	let loading = true;
	let error = null;

	const getMediaThumb = (media, suffix = '_400') => {
		if (!media) return null;
		const dot = media.lastIndexOf('.');
		if (dot === -1) return media;
		return `${media.slice(0, dot)}${suffix}${media.slice(dot)}`;
	};

	const stripHtml = (html) => sanitizeHtml(html, { allowedTags: [] });

	const load_articles = async () => {
		loading = true;
		error = null;
		try {
			const { data: rows, error: dbError } = await data.supabase
				.from('website_info')
				.select()
				.eq('public', true)
				.eq('frontpage', true)
				.eq('language', $locale)
				.order('id', { ascending: true })
				.limit(ARTICLES_LIMIT);

			if (dbError) throw dbError;
			articles = rows ?? [];

			console.log(articles);
		} catch (e) {
			console.error('[frontpage articles]', e);
			error = e;
			articles = [];
		} finally {
			loading = false;
		}
	};

	$: if ($locale) load_articles();

	$: featured = articles[0];
	$: rest = articles.slice(1);
</script>

<section
	class="relative overflow-hidden bg-custom-main py-10 text-white sm:rounded-3xl sm:py-14"
>
	<!-- Ambient glow -->
	<div
		aria-hidden="true"
		class="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-white/10 blur-3xl"
	></div>
	<div
		aria-hidden="true"
		class="pointer-events-none absolute -bottom-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-black/20 blur-3xl"
	></div>

	<div class="relative mx-auto w-full max-w-7xl px-5 sm:px-10">
		<header class="mb-8 text-center sm:mb-12">
			<h2
				class="font-heading text-2xl font-bold tracking-tight sm:text-4xl"
			>
				{@html $_('static.articles.title')}
			</h2>
			<p
				class="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base"
			>
				{@html $_('static.articles.sub_title')}
			</p>
		</header>

		{#if loading}
			<div class="flex flex-col gap-4 sm:flex-row">
				<div
					class="aspect-[16/10] flex-1 animate-pulse rounded-2xl bg-white/10 sm:aspect-auto sm:min-h-[420px]"
				></div>
				<div class="flex flex-col gap-3 sm:w-[38%] sm:justify-center">
					{#each Array(3) as _, i (i)}
						<div
							class="flex animate-pulse gap-4 rounded-2xl bg-white/5 p-3 ring-1 ring-white/5"
						>
							<div
								class="h-20 w-20 shrink-0 rounded-xl bg-white/10"
							></div>
							<div class="flex-1 space-y-2 py-1">
								<div
									class="h-4 w-3/4 rounded bg-white/10"
								></div>
								<div
									class="h-3 w-full rounded bg-white/5"
								></div>
								<div class="h-3 w-2/3 rounded bg-white/5"></div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{:else if error}
			<div
				class="rounded-2xl bg-white/5 p-6 text-center text-sm text-red-300 ring-1 ring-white/10"
			>
				No se pudieron cargar los artículos.
			</div>
		{:else if articles.length > 0}
			<div class="flex flex-col gap-4 sm:flex-row">
				<!-- Featured -->
				{#if featured}
					{@const thumb = getMediaThumb(featured.media)}
					<a
						href={'/info/' + featured.permalink}
						in:fly={{ duration: 500, y: 20 }}
						class="group relative flex-1 overflow-hidden rounded-2xl ring-1 ring-white/10 transition duration-500 hover:ring-white/30 sm:min-h-[420px]"
					>
						{#if thumb}
							<img
								src={thumb}
								alt={featured.title}
								loading="lazy"
								class="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
							/>
							<div
								class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent"
							></div>
						{:else}
							<div
								class="absolute inset-0 flex items-center justify-center bg-custom-secondary"
							>
								<svg
									aria-hidden="true"
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
									class="h-16 w-16 text-white/30"
								>
									<path
										fill="currentColor"
										d="M13.09 20H6l6-6l1.88 1.88c.62-.98 1.48-1.78 2.52-2.28L18 12v1.09c.33-.05.66-.09 1-.09s.67.04 1 .09V8l-6-6H6c-1.11 0-2 .89-2 2v16a2 2 0 0 0 2 2h7.81c-.35-.61-.6-1.28-.72-2M13 3.5L18.5 9H13zM8 9a2 2 0 1 1 0 4c-1.11 0-2-.89-2-2s.9-2 2-2m14.54 7.88L20.41 19l2.13 2.12l-1.42 1.42L19 20.41l-2.12 2.13l-1.41-1.42L17.59 19l-2.12-2.12l1.41-1.41L19 17.59l2.12-2.12z"
									/>
								</svg>
							</div>
						{/if}

						<div
							class="relative flex h-full min-h-[320px] flex-col justify-end p-5 sm:p-8"
						>
							<h3
								class="text-lg font-bold leading-tight tracking-tight sm:text-2xl"
							>
								{featured.title}
							</h3>
							<p class="mt-2 line-clamp-2 text-sm text-slate-300">
								{stripHtml(featured.content)}
							</p>
							<span
								class="mt-4 inline-flex items-center gap-2 text-sm font-medium text-white/80 transition group-hover:text-white"
							>
								{$_('static.articles.read_more')}
								<svg
									aria-hidden="true"
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
									class="h-4 w-4 transition group-hover:translate-x-1"
								>
									<path
										fill="none"
										stroke="currentColor"
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M5 12h14m-6-6 6 6-6 6"
									/>
								</svg>
							</span>
						</div>
					</a>
				{/if}

				<!-- Side list -->
				{#if rest.length > 0}
					<div
						class="flex flex-col gap-3 sm:w-[38%] sm:justify-center"
					>
						{#each rest as article, i (article.id)}
							{@const thumb = getMediaThumb(
								article.media,
								'_400',
							)}
							<a
								href={'/info/' + article.permalink}
								in:fly={{
									duration: 500,
									y: 20,
									delay: i * 100,
								}}
								class="group flex gap-4 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 transition duration-300 hover:bg-white/10 hover:ring-white/20"
							>
								<div
									class="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-custom-secondary"
								>
									{#if thumb}
										<img
											src={thumb}
											alt={article.title}
											loading="lazy"
											class="h-full w-full object-cover transition duration-500 group-hover:scale-110"
										/>
									{:else}
										<div
											class="flex h-full w-full items-center justify-center text-white/30"
										>
											<svg
												aria-hidden="true"
												xmlns="http://www.w3.org/2000/svg"
												viewBox="0 0 24 24"
												class="h-8 w-8"
											>
												<path
													fill="currentColor"
													d="M13.09 20H6l6-6l1.88 1.88c.62-.98 1.48-1.78 2.52-2.28L18 12v1.09c.33-.05.66-.09 1-.09s.67.04 1 .09V8l-6-6H6c-1.11 0-2 .89-2 2v16a2 2 0 0 0 2 2h7.81c-.35-.61-.6-1.28-.72-2M13 3.5L18.5 9H13zM8 9a2 2 0 1 1 0 4c-1.11 0-2-.89-2-2s.9-2 2-2m14.54 7.88L20.41 19l2.13 2.12l-1.42 1.42L19 20.41l-2.12 2.13l-1.41-1.42L17.59 19l-2.12-2.12l1.41-1.41L19 17.59l2.12-2.12z"
												/>
											</svg>
										</div>
									{/if}
								</div>
								<div
									class="flex min-w-0 flex-1 flex-col justify-center"
								>
									<h4
										class="line-clamp-2 text-sm font-semibold leading-snug"
									>
										{article.title}
									</h4>
									<p
										class="mt-1 line-clamp-1 text-xs text-slate-400"
									>
										{stripHtml(article.content)}
									</p>
								</div>
							</a>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
