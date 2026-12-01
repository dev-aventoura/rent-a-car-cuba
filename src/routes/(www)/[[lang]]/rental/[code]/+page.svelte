<script>
	import { dev } from '$app/environment';
	import { page } from '$app/stores';
	import SigninBanner from '$components/design/modules/signin_banner.svelte';
	import Steps from '$components/design/modules/steps.svelte';
	import RatingsBadge from '$components/framework/design/ratings_badge.svelte';
	import cfg from '$config/config';
	import { _, locale } from '$language/i18n';
	import { calculate_price } from '$lib';
	import extract_data_rentals, {
		get_rentals,
	} from '$lib/hooks/supabase/index.js';
	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import Amenities from '../amenities.svelte';
	import RentalInfo from '../rental_info.svelte';
	import Extras from './extras.svelte';
	import SideInfo from './side_info.svelte';

	let loading = true,
		rental_data = null,
		_hidrating = false,
		sections = { extras: true, services: false },
		start_day = $rental.start_date,
		end_day = $rental.end_date,
		cloud = cfg.site.cloud;

	const load_extras = () => {
		$rental.extras = [];
		$rental.default_extras.forEach((e) => {
			const slug = e.name.replaceAll(' ', '_').toLowerCase();
			const temp = structuredClone(e);
			temp.description = $_(`global.extras.${slug}_desc`);
			temp.title = $_(`global.extras.${slug}`);
			temp._cost = temp.cost;
			temp.cost = temp._cost;
			$rental.extras.push(temp);
		});

		$rental.extras_price = 0;
		if ($rental.data?.rates?.extras) {
			$rental.data.rates.extras.forEach((element) => add_extra(element));
		}
	};

	const add_extra = (extra) => {
		const exists = ($rental.data?.rates?.extras || []).filter(
			(obj) => obj.title === extra.name,
		);
		if (exists.length) return;

		const slug = extra.name
			.replaceAll(' ', '_')
			.replaceAll('-', '_')
			.toLowerCase();

		const element = {
			number: extra.id,
			code: extra.name.slice(0, 2),
			name: extra.name,
			amount: 1,
			title: $_(`global.extras.${slug}`),
			description: $_(`global.extras.${slug}_desc`),
			cost: extra.value,
			daily: extra.daily,
			max: Number(import.meta.env.VITE_EXTRA_MAX || 99),
			active: extra.required,
			required: extra.required,
			hidden: true,
		};

		if (
			['add', 'entry', 'map'].some((o) =>
				extra.name.toLowerCase().trim().includes(o),
			)
		)
			element.hidden = false;

		$rental.extras = [...$rental.extras, element];

		if (!extra.required) return;
		$rental.extras_price += extra.daily
			? element.cost * $rental.trip_length
			: element.cost;
	};

	const load_rentals = async () => {
		loading = true;

		try {
			rental_data = await get_rentals(
				$rental.trip_length,
				$rental.locale.rateYoN,
				$page.params.code,
				null,
				$rental.start_date.format('YYYY-MM-DD'),
			);

			$rental.data_raw = rental_data;
			$rental.data = extract_data_rentals(rental_data);
			$rental.data.supplier = $rental.data?.agency || null;

			if (dev) console.log('rental/[code]', $rental);
			load_extras();
		} catch (err) {
			console.error('Error loading rental:', err);
			rental_data = null;
		} finally {
			loading = false;
		}
	};

	onMount(async () => {
		$rental.disabled = false;

		if (typeof gtag !== 'undefined') {
			gtag('event', 'view_item', {
				currency: $rental.locale.currency,
				value: $rental.data?.rates?.value * $rental.trip_length || 0,
				items: [
					{
						item_id: $page.params.code,
						item_name: $page.params.code,
					},
				],
			});
		}

		page.subscribe(async (val) => {
			if ($rental?.data?.code === val.params.code) {
				rental_data = $rental.data_raw;
				loading = false;
				return null;
			}
		});

		rental.subscribe(async (val) => {
			if (!$page.params?.code) return;

			if (val.start_date != start_day) {
				start_day = val.start_date;
				await load_rentals();
				_hidrating = true;
			}

			if (!_hidrating && val.end_date != end_day) {
				end_day = val.end_date;
				load_rentals();
			}

			if (val.end_date != end_day) end_day = val.end_date;
		});

		locale.subscribe(async () => {
			setTimeout(() => load_extras(), 100);
		});

		load_rentals();
	});
</script>

<Steps code={$page.params.code} />

{#if loading}
	<div
		class="flex flex-col items-center justify-center w-full gap-3 py-16 text-custom-main"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="4em"
			height="4em"
			viewBox="0 0 24 24"
		>
			<g
				fill="none"
				stroke="currentColor"
				stroke-linecap="round"
				stroke-width="2"
			>
				<path
					stroke-dasharray="60"
					stroke-dashoffset="60"
					stroke-opacity="0.3"
					d="M12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3Z"
				>
					<animate
						fill="freeze"
						attributeName="stroke-dashoffset"
						dur="1.3s"
						values="60;0"
					/>
				</path>
				<path
					stroke-dasharray="15"
					stroke-dashoffset="15"
					d="M12 3C16.9706 3 21 7.02944 21 12"
				>
					<animate
						fill="freeze"
						attributeName="stroke-dashoffset"
						dur="0.3s"
						values="15;0"
					/>
					<animateTransform
						attributeName="transform"
						dur="1.5s"
						repeatCount="indefinite"
						type="rotate"
						values="0 12 12;360 12 12"
					/>
				</path>
			</g>
		</svg>
		<span class="text-sm text-slate-500"
			>{@html $_('database.accessing')}</span
		>
	</div>
{:else if rental_data != null}
	{@const data = extract_data_rentals(rental_data)}
	{@const supplier_text = data.notes?.SCO || data.description || ''}

	{@const media =
		data.media?.url ||
		`${cloud}static/media/upload/_rentals/_rentals/${data.code}.webp`}

	<div
		class="mx-auto flex w-full max-w-7xl flex-col-reverse gap-6 px-4 py-4 sm:flex-row sm:px-6"
	>
		<!-- Left column -->
		<div class="flex w-full flex-col gap-5 pt-4 sm:w-2/3">
			<!-- Vehicle header card -->
			<div
				class="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
			>
				<div class="flex items-center justify-between px-2">
					<span
						class="text-xs font-medium uppercase tracking-wide text-slate-500"
						>{data.type}</span
					>
					<span class="flex flex-col items-center">
						{data.parent}
					</span>
				</div>

				<div class="flex justify-center sm:min-h-60">
					<img
						on:error={(e) => {
							e.target.src = '/rentals/missing.webp';
							e.target.style.opacity = '0.3';
						}}
						src={media}
						alt="Vehicle class"
						class="my-4 rounded-full max-w-64 sm:my-0 sm:max-w-96"
					/>
				</div>

				<div
					class="flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-end"
				>
					<div class="flex flex-col items-start gap-1">
						{#if data.notes?.OCM}
							<div class="flex items-center gap-2">
								<span
									class="line-clamp-1 text-sm font-bold text-slate-900 sm:max-w-64 sm:text-base"
								>
									{data.notes.OCM}
								</span>
								<Tooltip class="min-w-max"
									>{data.notes.OCM}</Tooltip
								>
								<span
									class="hidden text-xs text-slate-400 sm:inline"
								>
									{@html $_('rental.listings.similar')}
								</span>
							</div>
						{/if}
					</div>

					<div class="flex flex-col items-end">
						<span class="text-3xl font-bold text-custom-main">
							{@html data.rates.symbol}{calculate_price(
								Number(data.rates.value * $rental.trip_length),
							)}
						</span>
						<span class="text-xs text-slate-400">
							<strong
								>{@html data.rates.symbol}{calculate_price(
									Number(data.rates.value),
								)}</strong
							>
							{@html $_('rental.listings.per_day')}
						</span>
					</div>
				</div>

				<div class="border-t border-slate-100 pt-3">
					<Amenities {data} />
				</div>
			</div>

			<!-- Extras -->
			<div
				class="relative rounded-xl border border-custom-main/30 bg-white p-4 shadow-sm"
			>
				<button
					on:click={() => (sections.extras ^= true)}
					class="absolute -top-2.5 right-4 flex items-center gap-1 bg-white px-2 text-xs font-semibold uppercase tracking-wide text-custom-main"
				>
					{@html $_('rental.details.extras')}
					<Icon
						icon="mdi:chevron-down"
						class="{sections.extras
							? ''
							: '-rotate-90'} text-lg transition-transform duration-300"
					/>
				</button>

				<div
					class="overflow-hidden transition-all duration-500 ease-in-out {sections.extras
						? 'max-h-[100vh]'
						: 'max-h-0'}"
				>
					<Extras />
				</div>
			</div>

			<SigninBanner />

			<!-- Services -->
			<div
				class="relative flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm"
			>
				<div
					class="absolute -top-2.5 left-4 bg-white px-2 text-xs font-semibold uppercase tracking-wide text-slate-500"
				>
					{@html $_('rental.details.services')}
				</div>

				<div class="flex items-center justify-between pt-2">
					<div class="flex flex-col items-start">
						<span class="text-base font-bold"
							>{@html $_('rental.details.services_rated')}</span
						>
						<span class="text-xs text-slate-400">
							{@html $_('rental.details.services_rated_details')}
						</span>
					</div>
					<RatingsBadge rating={data.rating} />
				</div>

				<div class="rounded-lg border border-slate-100 bg-slate-50/60">
					<RentalInfo {data} code={true} />
				</div>

				<div class="flex flex-col gap-1 border-t border-slate-100 pt-3">
					<span class="text-base font-bold"
						>{@html $_('rental.details.services_km')}</span
					>
					<span
						class="flex items-center gap-2 text-xs text-slate-600"
					>
						<Icon
							icon="mdi:check-circle"
							class="text-lg text-green-600"
						/>
						{@html $_('rental.details.services_km_details')}
					</span>
				</div>

				<div class="flex flex-col gap-2 border-t border-slate-100 pt-3">
					<span
						class="flex items-center justify-between gap-1 text-xs text-custom-main"
					>
						<span class="flex items-center gap-1">
							<Icon
								icon="mdi:information-outline"
								class="text-lg"
							/>
							<strong class="min-w-max"
								>{@html $_('rental.modal.price.link')}:</strong
							>
						</span>
						<span class="w-1/2 text-right sm:w-full"
							>{@html $_('rental.details.rental_info')}</span
						>
					</span>

					<div
						class="article max-h-[40vh] overflow-y-auto rounded-lg border border-slate-100 bg-slate-50/50 p-4 text-xs shadow-inner"
					>
						{#if supplier_text}
							{#key supplier_text}
								{@html supplier_text}
							{/key}
						{:else}
							<span class="text-slate-400"
								>{$_('rental.details.no_info') ?? ''}</span
							>
						{/if}
					</div>
				</div>
			</div>
		</div>

		<!-- Right column (sticky sidebar) -->
		<div class="flex w-full flex-col sm:w-1/3">
			<div class="flex flex-col gap-5 pt-4 sm:sticky sm:top-4">
				<SideInfo />
			</div>
		</div>
	</div>
{:else}
	<div
		transition:fly={{ duration: 300, y: -50, opacity: 0.2 }}
		class="flex items-center justify-center w-full my-10 text-xs"
	>
		<span
			class="flex items-center gap-2 mx-2 w-full rounded-lg border-l-8 border-rose-400 bg-rose-50 px-3 py-2 text-rose-700 sm:mx-10"
		>
			<svg
				class="w-10 shrink-0"
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
			>
				<path
					fill="currentColor"
					d="M13 13h-2V7h2m0 10h-2v-2h2M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2"
				/>
			</svg>
			<div class="flex flex-col">
				<span class="text-base font-bold"
					>{$_('rental.error.available')}</span
				>
				<span>{$_('rental.error.available_subtitle')}</span>
			</div>
		</span>
	</div>
{/if}

<div class="mb-10 -mt-5">
	<Steps code={$page.params.code} bottom={true} />
</div>
