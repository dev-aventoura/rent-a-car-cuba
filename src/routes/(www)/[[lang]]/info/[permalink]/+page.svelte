<script>
	import { page } from '$app/stores';
	import { _ } from '$language/i18n.js';
	import cookie from '$lib/cookies';
	import { meta } from '$lib/store/meta.js';
	import { options_get } from '$lib/store/options';
	import Icon from '@iconify/svelte';
	import sanitizeHtml from 'sanitize-html';
	import { beforeUpdate, onMount } from 'svelte';
	import GasStationComponent from '../../map/GasStationComponent.svelte';

	export let data;

	let article = data.data.article[0];
	let alreadyVote = true;

	let checkIfVote = () => {
		let vote = JSON.parse($cookie.read('article_vote'));
		if (!vote) return false;

		if (vote.includes(article.id)) return true;

		return false;
	};

	let loadArticle = async (permalink) => {
		const { data: article_raw, error } = await data.supabase
			.from('website_info')
			.select()
			.eq('permalink', permalink);

		return article_raw[0];
	};

	let updateArticle = async (type) => {
		let count = 0,
			field = 'vote_up';

		if (type == 'up') {
			article.vote_up++;
			count = article.vote_up;
		}
		if (type == 'down') {
			field = 'vote_down';
			article.vote_down++;
			count = article.vote_down;
		}

		// Database Stuff

		const { error } = await data.supabase
			.from('website_info')
			.update({ [field]: count })
			.eq('id', article.id);

		if (error) console.log(error);

		let vote = JSON.parse($cookie.read('article_vote'));
		if (!vote) vote = [];
		if (!vote.includes(article.id)) vote.push(article.id);
		$cookie.create('article_vote', JSON.stringify(vote));

		alreadyVote = true;
	};

	page.subscribe(async (val) => {
		if (val.route.id != '/(www)/[[lang]]/info/[permalink]') return;
		article = await loadArticle(val.params.permalink);
	});

	onMount(() => {
		alreadyVote = false;
		alreadyVote = checkIfVote();
	});

	const updateMeta = () => {
		$meta.title = article.title + $meta.separator + $_('seo.title');
		$meta.desc = sanitizeHtml(
			article.content.length >= 300
				? article.content.slice(0, 300) + '...'
				: article.content,
			{
				allowedTags: [],
			}
		);
		$meta.picture = article.media;
	};

	updateMeta();

	beforeUpdate(() => {
		updateMeta();
	});

	let GasStationSlug = [
		'tankstellen-in-kuba',
		'gasolineras-en-cuba',
		'cuba-gas-stations-map',
	];

	// console.log($page);

	// $: if (article) console.log(article);
</script>

<div class="flex justify-center mb-10">
	{#if !article}
		<div
			class="flex h-full min-h-[40vh] w-full flex-col items-center justify-center text-custom-main"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="5em"
				height="5em"
				viewBox="0 0 24 24"
				><g
					fill="none"
					stroke="currentColor"
					stroke-linecap="round"
					stroke-width="2"
					><path
						stroke-dasharray="60"
						stroke-dashoffset="60"
						stroke-opacity="0.3"
						d="M12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3Z"
						><animate
							fill="freeze"
							attributeName="stroke-dashoffset"
							dur="1.3s"
							values="60;0"
						/></path
					><path
						stroke-dasharray="15"
						stroke-dashoffset="15"
						d="M12 3C16.9706 3 21 7.02944 21 12"
						><animate
							fill="freeze"
							attributeName="stroke-dashoffset"
							dur="0.3s"
							values="15;0"
						/><animateTransform
							attributeName="transform"
							dur="1.5s"
							repeatCount="indefinite"
							type="rotate"
							values="0 12 12;360 12 12"
						/></path
					></g
				></svg
			>
			{$_('database.accessing')}
		</div>
	{:else}
		<article class="flex flex-col items-center w-full max-w-6xl gap-5">
			<section
				class="relative flex h-[300px] w-full overflow-hidden rounded-t-xl"
			>
				{#if article.media}
					<img
						src={article.media}
						alt="Article Background"
						class="absolute object-cover w-full h-full"
					/>
				{:else}
					<div
						class="absolute flex flex-col items-center justify-center w-full h-full bg-slate-100 text-slate-500"
					>
						<span class="flex w-24 text-slate-400">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								viewBox="0 0 24 24"
								><path
									fill="currentColor"
									d="M13.09 20H6l6-6l1.88 1.88c.62-.98 1.48-1.78 2.52-2.28L18 12v1.09c.33-.05.66-.09 1-.09s.67.04 1 .09V8l-6-6H6c-1.11 0-2 .89-2 2v16a2 2 0 0 0 2 2h7.81c-.35-.61-.6-1.28-.72-2M13 3.5L18.5 9H13zM8 9a2 2 0 1 1 0 4c-1.11 0-2-.89-2-2s.9-2 2-2m14.54 7.88L20.41 19l2.13 2.12l-1.42 1.42L19 20.41l-2.12 2.13l-1.41-1.42L17.59 19l-2.12-2.12l1.41-1.41L19 17.59l2.12-2.12z"
								/></svg
							>
						</span>
						Missing media
					</div>
				{/if}

				<div
					class="absolute bottom-0 flex items-center justify-between w-full px-5 py-2 text-white bg-black border-t border-white border-opacity-30 bg-opacity-30 backdrop-blur"
				>
					<div class="flex items-baseline gap-2">
						<h1
							class="min-w-max justify-start rounded-lg !text-base font-bold tracking-tight text-white [text-shadow:_1px_1px_2px_rgb(0_0_0_/_90%)] sm:!text-3xl"
						>
							{@html article.title}
						</h1>
						<!-- <span class="text-xs">
							{@html dayjs(article.created_at).format(
								'DD of MMMM, YYYY'
							)}
						</span> -->
					</div>
					{#if options_get('website.articles_ratings')}
						<fieldset disabled={alreadyVote}>
							<div class="flex items-center text-xs">
								<button
									on:click={() => {
										updateArticle('up');
									}}
									class="flex items-center gap-1 px-2 py-1 duration-300 border border-transparent rounded-lg group enabled:hover:border-emerald-500 enabled:hover:bg-white"
								>
									<div
										class="px-3 text-white rounded bg-emerald-500"
									>
										{article.vote_up}
									</div>
									<Icon
										icon="mdi:thumbs-up-outline"
										class="text-xl text-emerald-500 group-enabled:group-active:scale-90"
									/>
								</button>
								<button
									on:click={() => {
										updateArticle('down');
									}}
									class="flex items-center gap-1 px-2 py-1 duration-300 border border-transparent rounded-lg group enabled:hover:border-rose-500 enabled:hover:bg-white"
								>
									<Icon
										icon="mdi:thumbs-down-outline"
										class="text-xl text-rose-500 group-enabled:group-active:scale-90"
									/>
									<div
										class="px-3 text-white rounded bg-rose-500"
									>
										{article.vote_down}
									</div>
								</button>
							</div>
						</fieldset>
					{/if}
				</div>

				<!-- <div class="absolute text-bold"></div> -->
			</section>
			<section
				class="article max-w-6xl flex-col px-5 sm:min-h-[60vh] [&>div]:sm:flex-row [&>div]:flex-col [&>div]:justify-center"
			>
				{@html article.content}
			</section>
		</article>
	{/if}
</div>

{#if GasStationSlug.includes($page.params.permalink)}
	<div class="mb-10 -mt-72">
		<GasStationComponent {data} />
	</div>
{/if}
