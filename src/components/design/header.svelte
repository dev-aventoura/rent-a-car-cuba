<script>
	import * as cfg from '$config/config';
	import { get_localities } from '$lib/hooks/supabase/index.js';
	import { rental } from '$lib/store/rental.js';
	import Input from './../framework/form/input.svelte';
	// @ts-nocheck
	import * as pkg from '@easepick/bundle';
	import dayjs from 'dayjs';
	import isBetween from 'dayjs/plugin/isBetween';

	dayjs.extend(isBetween);

	import 'dayjs/locale/de';
	import 'dayjs/locale/es';

	import Select from 'svelte-select';

	import Icon from '@iconify/svelte';
	import {
		Drawer,
		Dropdown,
		DropdownItem,
		Popover,
		Tooltip,
	} from 'flowbite-svelte';

	import { CookieBanner } from '$assets/cookies/cookieconsent-config.js';

	import { page } from '$app/stores';
	import { onMount } from 'svelte';

	import { goto } from '$app/navigation';
	import front_picture from '$assets/media/RS19295_shutterstock_2159847269.jpg?enhanced';
	import { site } from '$config/config';
	import { _, locale } from '$language/i18n';
	import cookie from '$lib/cookies';
	import { drawer, options_get } from '$lib/store/options';
	import { swipe } from 'svelte-gestures';
	import { sineIn } from 'svelte/easing';
	import { fade, fly } from 'svelte/transition';
	import Currency from '../currency/currency.svelte';
	import Combobox from '../framework/form/combobox.svelte';
	import Language from '../lang/language.svelte';
	import Offices from './modules/offices.svelte';

	const { easepick, LockPlugin, RangePlugin } = pkg;

	export let data;

	let route = null,
		trip_age = true,
		select_date,
		select_date_drawer,
		picker,
		picker2,
		load = false,
		locations = [],
		localities = [],
		blog_list = [],
		_locations = false;

	let menuTransitionParams = {
		x: 320,
		duration: 200,
		easing: sineIn,
	};

	function getPos(el) {
		var rect = el.getBoundingClientRect();
		return { left: rect.left, top: rect.top };
	}

	$rental.start_date = dayjs().add($rental.start_buffer, 'd');

	while (
		$rental.start_date.isBetween(
			dayjs('2025-12-14'),
			dayjs('2026-01-07'),
			'day',
			'[)',
		)
	) {
		$rental.start_date = $rental.start_date.add(1, 'd');
	}

	$rental.end_date = $rental.start_date.add($rental.trip_length, 'd');

	while (
		$rental.end_date.isBetween(
			dayjs('2025-12-14'),
			dayjs('2026-01-07'),
			'day',
			'(]',
		)
	) {
		$rental.end_date = $rental.end_date.subtract(1, 'd');
	}

	$rental.start_date_hour = { value: '10:30', label: '10:30 AM' };
	$rental.end_date_hour = { value: '10:30', label: '10:30 AM' };

	let menu = [],
		menu_open = false;

	menu = [
		{ label: $_(`global.header.menu.rental`), link: '/rental' },
		{
			label: $_(`global.header.menu.articles`),
			link: '/info',
			mega: true,
			expand: false,
		},

		{ label: $_(`global.header.menu.help`), link: '/help' },
		{ label: $_(`global.header.menu.about`), link: '/about' },
	];

	const load_menu = () => {
		setTimeout(() => {
			menu = [
				{ label: $_(`global.header.menu.rental`), link: '/rental' },
				{
					label: $_(`global.header.menu.articles`),
					link: '/info',
					mega: true,
					expand: false,
				},

				{ label: $_(`global.header.menu.help`), link: '/help' },
				{ label: $_(`global.header.menu.about`), link: '/about' },
			];
		}, 50);
	};

	let daily_hour = (full_day = false) => {
		let tmp = [];

		let min = Number(options_get('calendar.min_pickup_hour')),
			max = Number(options_get('calendar.max_pickup_hour'));

		if (full_day) {
			min = 0;
			max = 24;
		}

		for (let index = min; index < max + 1; index++) {
			tmp.push({
				value: (index < 10 ? '0' : '') + index + ':00',
				label: (index < 10 ? '0' : '') + index + ':00',
			});

			if (index < max) {
				tmp.push({
					value: (index < 10 ? '0' : '') + index + ':30',
					label: (index < 10 ? '0' : '') + index + ':30',
				});
			}
		}
		return tmp;
	};

	const handleFormSubmit = (e) => {
		if ($page.route.id.includes('[code]')) e.preventDefault();
	};

	/* ─── Helpers para normalizar locality → shape Combobox ─── */

	const parse_jsonb = (v) => {
		if (!v) return {};
		if (typeof v === 'string') {
			try {
				return JSON.parse(v);
			} catch {
				return {};
			}
		}
		return v;
	};

	const localize_locality_name = (row) => {
		const alt = parse_jsonb(row.alt_name);
		return alt[$locale] || row.name || '';
	};

	/**
	 * Carga localidades desde Supabase y las normaliza al shape que usa el Combobox.
	 * Shape: { Name, Desc, Code, Loc, type, hours, ...rawRow }
	 */
	const load_locations = async (_supplier = 224) => {
		console.log('Getting Localities from Supabase...');
		locations = [];

		try {
			const rows = await get_localities(_supplier);

			rows.forEach((row) => {
				const name = localize_locality_name(row);
				const address = row.address || '';

				locations.push({
					...row,
					Name: name,
					Desc: address && address !== name ? address : '',
					Code: row.location || String(row.id),
					Loc: row.location || '',
					type: row.type || 'L',
					hours: !!row.isFullHours,
				});
			});
		} catch (error) {
			console.error('Error loading localities:', error);
		}
	};

	const load_blog = async () => {
		const { data: info_list, error } = await data.supabase
			.from('website_info')
			.select(
				`id, author, permalink, title, media, language, public, menu, frontpage`,
			)
			.eq('public', true)
			.eq('menu', true)
			.eq('language', $locale)
			.order('id', { ascending: true })
			.limit(5);
		blog_list = await info_list;
	};

	const load_calendar = () => {
		let loc = 'de-DE',
			other = 'Tage';

		switch ($locale) {
			case 'en':
				loc = 'en-US';
				other = 'days';
				break;
			case 'es':
				loc = 'es-ES';
				other = 'días';
				break;
			default:
				loc = 'de-DE';
				other = 'Tage';
		}

		try {
			picker = new easepick.create({
				element: select_date,
				css: ['/styles/calendar.css'],
				autoApply: !options_get('calendar.auto_apply'),
				zIndex: 99999999,
				format: 'DD MMM YYYY',
				lang: loc,
				locale: {
					cancel: $_('global.cancel'),
					apply: $_('global.apply'),
				},
				grid: 3,
				calendars: 3,
				plugins: [RangePlugin, LockPlugin],
				RangePlugin: {
					locale: {
						other: other,
					},
					startDate: $rental.start_date.toDate(),
					endDate: $rental.end_date.toDate(),
					tooltipNumber(num) {
						return num - 1;
					},
				},
				setup(picker) {
					picker.on('select', (e) => {
						if (
							dayjs('2025-12-14').isBetween(
								dayjs(e.detail.start),
								dayjs(e.detail.end),
								'day',
								'(]',
							)
						) {
							console.log('Date Select Error');

							picker.clear();
							picker.setDateRange(
								$rental.start_date.toDate(),
								$rental.end_date.toDate(),
							);
							return false;
						}

						$rental.start_date = dayjs(e.detail.start);
						$rental.end_date = dayjs(e.detail.end);
					});
				},
				LockPlugin: {
					minDate: dayjs().add($rental.start_buffer, 'd').toDate(),
					minDays: $rental.range_buffer + 1,
					maxDays: $rental.data?.notes?.MXD
						? Number($rental.data?.notes?.MXD) + 1
						: Number(options_get('calendar.default_max_length')) +
							1,
					selectForward: true,
					filter(date) {
						if (
							dayjs(date).isBetween(
								dayjs('2025-12-14'),
								dayjs('2026-01-07'),
								'day',
								'(]',
							)
						)
							return true;
					},
				},
			});
		} catch (error) {}
	};

	const checkIfRental = () => {
		if (v.route.id == '/(www)/[[lang]]/rental') $rental.data = null;
	};

	onMount(async () => {
		load = true;

		load_blog();

		page.subscribe(async (v) => {
			_locations = false;

			setTimeout(async () => {
				// Cargamos localidades filtrando por supplier del rental (si aplica)
				// o por el supplier principal de la config.
				await load_locations(
					$rental.data?.supplier_id ||
						$rental.data?.agency?.supplier ||
						224,
				);

				// Compatibilidad: selecciones guardadas viejas (TourPlan) con type "P".
				// Intentamos resolverlas a la primera localidad con el mismo Code.
				if ($rental.trip_loc_departure?.type === 'P') {
					const match = locations.find(
						(l) => l.Code === $rental.trip_loc_departure.Code,
					);
					$rental.trip_loc_departure = match || '';
				}
				if (!$rental.round && $rental.trip_loc_return?.type === 'P') {
					const match = locations.find(
						(l) => l.Code === $rental.trip_loc_return.Code,
					);
					$rental.trip_loc_return = match || '';
				}

				_locations = true;
			}, 2000);
		});

		locale.subscribe(async (val) => {
			setTimeout(() => {
				load_menu();
				load_calendar();
				load_blog();
			}, 250);
		});

		drawer.subscribe((_v) => {
			if (_v.search && _v.menu)
				document.documentElement.style.overflow = 'auto';
			if (!_v.search || !_v.menu)
				document.documentElement.style.overflow = 'hidden';
		});

		CookieBanner();

		let temp_date = $page.url.searchParams.get('dates');
		if (temp_date) {
			let tmp = temp_date.split('-');

			let tmp_start_date = dayjs(tmp[0].trim());
			let tmp_end_date = dayjs(tmp[1].trim());

			$rental.start_date = tmp_start_date;
			$rental.end_date = tmp_end_date;
		}

		let dep = $page.url.searchParams.get('departure');
		if (dep) {
			let d = locations.filter((obj) => obj.Code === dep)[0];
			if (d) $rental.trip_loc_departure = d;
		}
	});

	const capitalize = (s) => {
		return s[0].toUpperCase() + s.slice(1);
	};

	const cleanup_text = (text) => {
		if (!text) return '';

		text = text
			.toLowerCase()
			.normalize('NFD')
			.replace(/\p{Diacritic}/gu, '');

		return text;
	};

	const query_locale = (query) => {
		query = query
			.toLowerCase()
			.normalize('NFD')
			.replace(/\p{Diacritic}/gu, '');

		query = query.replaceAll('havann', 'haban');
		query = query.replaceAll('hav', 'hab');

		return query;
	};

	const combo_search = (query) => {
		if (query.length < 2) return [];
		query = query_locale(query);

		let temp_results = locations.filter((obj) => {
			let res = cleanup_text(obj.Name).includes(query);
			let res1 = cleanup_text(obj?.Desc).includes(query);
			if (res) return res;
			if (res1) return res1;
		});

		return temp_results;
	};

	const calculate_extra_ageRestriction = () => {
		if (!$rental.data?.rates) return false;

		if (!$rental.age_restriction) {
			$rental.extras_price_age = 0;
		} else {
			let val = 0;
			val = $rental.data.rates.extras.filter(
				(obj) => obj.name === cfg.amenities.diff_age,
			)[0]?.value;

			if (val) $rental.extras_price_age = val * $rental.trip_length;
		}
	};

	$: route = $page.route.id.replace('/(www)/[[lang]]', '');
</script>

<input
	bind:this={select_date}
	class="absolute invisible mt-4 border left-1/4 max-w-24 sm:mt-56"
/>

<nav
	class="sm:relative sm:z-auto fixed top-0 z-50 flex h-12 {!route
		? 'sm:h-[80vh]'
		: $page.route.id.includes('rental/[code]/confirm')
			? 'sm:h-[100px]'
			: 'sm:h-[320px]'} w-full flex-col items-center justify-between sm:rounded-lg bg-custom-main text-black duration-500 transition-all shadow-xl sm:shadow-none"
>
	<div
		class="absolute -translate-y-3 top-0 left-0 w-full h-20 bg-gradient-to-b from-custom-main z-10"
	></div>
	<div
		class="absolute z-0 hidden w-full h-full overflow-hidden sm:flex sm:rounded-lg -translate-y-10"
	>
		<enhanced:img
			alt="Rotes Auto Strand Gepaeck"
			src={front_picture}
			class="object-contain"
			fetchpriority="high"
			loading="eager"
		/>
	</div>
	<div
		class="absolute h-full w-full border-b-2 border-b-custom-error bg-gradient-to-t from-custom-main to-transparent sm:rounded-b-lg sm:border-b-0 sm:to-[270px]"
	></div>

	<!-- Header Menu-->
	<div
		class="z-10 flex items-center justify-between w-full gap-2 px-3 text-sm sm:pt-2"
	>
		<div class="flex items-center w-full min-h-12 sm:mt-0 sm:h-auto">
			<a
				href="/"
				class="flex items-center ml-1 text-xl font-bold sm:text-lg"
			>
				<span
					class="flex items-center justify-center gap-2 rounded-lg border-custom-accent fill-custom-accent"
				>
					<img
						width="48px"
						height="48px"
						src="/logo_128.webp"
						class="hidden shadow-xl aspect-square sm:flex"
						alt="Main logo"
					/>
					<img
						width="24px"
						height="24px"
						src="/logo_128.webp"
						class="flex shadow-xl aspect-square sm:hidden"
						alt="Main logo"
					/>

					<span class="flex flex-col sm:pt-2">
						<h1 class="!text-xl text-white min-w-max">
							{@html $_(`global.site.title`)}
						</h1>
						<h2
							class="hidden gap-1 ml-3 -mt-1 !text-sm font-normal sm:flex text-white/75"
						>
							{@html $_(`global.header.subtitle`)}
						</h2>
					</span>
				</span>
			</a>

			<menu
				class="hidden h-6 gap-5 ml-10 text-sm font-bold max-w-96 sm:flex"
			>
				{#each menu as m}
					{#if m.mega}
						<button
							class:active={route.includes(m.link)}
							on:click={() => {
								if (!m.mega) return false;
								m.expand ^= true;
							}}
							class="flex items-center gap-1 text-black duration-500 border-b border-transparent hover:text-gray-700"
						>
							<div class="flex items-center gap-2 text-sm">
								<div
									class="flex items-center gap-1 font-bold cursor-pointer"
								>
									<span class="capitalize">{m.label}</span>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										viewBox="0 0 24 24"
										class="w-5"
										><path
											fill="currentColor"
											d="M7.41 8.58L12 13.17l4.59-4.59L18 10l-6 6l-6-6z"
										/></svg
									>
								</div>

								<Dropdown
									class="overflow-hidden min-w-52"
									classContainer="dark:bg-white dark:text-black dark:border dark:border-slate-200 overflow-hidden ml-12"
								>
									{#each blog_list as a, i}
										<DropdownItem
											href={'/info/' + a.permalink}
											defaultClass="font-medium py-2 px-4 text-sm dark:hover:bg-slate-200 text-left "
										>
											<div class="line-clamp-1">
												{a.title}
											</div>
										</DropdownItem>
									{/each}

									<a
										href="/info"
										class="flex justify-center w-full py-1 font-normal capitalize bg-slate-100 hover:bg-slate-200"
									>
										{@html $_(
											`global.header.menu.more_articles`,
										)}
									</a>
								</Dropdown>
							</div>
						</button>
					{:else}
						<a
							href={'/' +
								($locale != 'en' ? $locale : '.') +
								m.link}
							class:active={route.includes(m.link)}
							on:click={() => {
								if (!m.mega) return false;
								m.expand ^= true;
							}}
							class="flex items-center gap-1 text-black capitalize duration-500 border-b border-transparent hover:text-gray-700"
						>
							{m.label}
						</a>
					{/if}
				{/each}
			</menu>
		</div>

		<div class="flex items-center gap-3 text-white sm:hidden">
			<a
				href="#menu"
				on:click|preventDefault={() => {
					$drawer.menu = false;
				}}
			>
				<span class="flex w-6 h-6 text-white">
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
						><path
							fill="currentColor"
							d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"
						/>
					</svg>
				</span>
			</a>
		</div>

		<div class="items-center hidden gap-2 sm:flex">
			<Offices />
			<Language />
			<Currency />

			{#if cfg.site.users}
				<div class="relative flex items-center gap-2 text-white group">
					<a href="/login" class="capitalize"
						>{@html $_(`global.user.login`)}</a
					>
					<a
						class="flex items-center h-10 px-3 py-1 font-bold text-black capitalize bg-white rounded-lg"
						href="/signup"
					>
						{@html $_(`global.user.signup`)}
					</a>
				</div>
			{/if}
		</div>
	</div>

	<!-- Main -->
	<div
		class="mb-3 {$page.route.id.includes('rental/[code]/confirm')
			? 'hidden'
			: 'hidden sm:flex'} w-full flex-col items-center justify-center text-white"
	>
		<div class="flex justify-between w-full">
			<h1
				class="mb-2 ml-5 flex min-w-max justify-start rounded-lg px-5 !text-lg font-bold tracking-tight backdrop-blur-sm [text-shadow:_1px_1px_2px_rgb(0_0_0_/_90%)] sm:!text-5xl"
			>
				{$_(`global.header.welcome_message`)}
			</h1>
			<div class="items-end hidden px-10 mb-1 text-xs min-w-max sm:flex">
				<div
					class="flex items-center gap-1 px-2 bg-black rounded-lg bg-opacity-20 backdrop-blur-sm"
				>
					{@html $_(`global.header.powered_by`)}
					<a
						href="https://aventoura.de/"
						target="_blank"
						class="text-lg duration-500 hover:text-custom-accent"
						>avenTOURa</a
					>
				</div>
			</div>
		</div>
		<form
			class="w-full px-5"
			action="/rental"
			method="GET"
			disabled={true}
			on:submit={handleFormSubmit}
		>
			<div class="relative w-full"></div>

			<fieldset>
				<div
					class="relative h-full z-[9999] w-full {$rental.disabled
						? 'overflow-hidden'
						: ''} rounded-lg bg-white px-5 pt-5 text-gray-500"
				>
					{#if $rental.disabled}
						<div
							class="absolute left-0 top-0 z-50 h-full w-full backdrop-blur-[1px] backdrop-saturate-0"
						></div>
					{/if}
					<div
						class="flex flex-col items-center justify-between w-full gap-5 sm:flex-row"
					>
						<div class="flex flex-col w-full gap-5 sm:flex-row">
							<div class="flex flex-col w-full duration-500">
								<label
									for="form_departure"
									class="flex justify-between w-full px-2 text-xs font-bold text-black capitalize"
								>
									{@html $_(`global.header.travel.departure`)}
									<button
										class="flex items-center h-6 gap-2 -mt-1 text-xs"
										on:click|preventDefault={() => {
											if ($rental.round)
												$rental.round = false;
											else $rental.round = true;
											$rental.trip_loc_return =
												$rental.trip_loc_departure;

											$rental.end_date_fullhour =
												$rental.start_date_fullhour;
										}}
									>
										{@html $_(
											`global.header.travel.round_trip`,
										)}
										<Icon
											icon={$rental.round
												? 'mdi:toggle-switch'
												: 'mdi:toggle-switch-off-outline'}
											class="text-4xl text-custom-main"
										/>
									</button>
									<Tooltip type="light" class="normal-case">
										{@html $_(
											`global.header.tooltip.one_way_charges`,
										)}
									</Tooltip>
								</label>

								<div class="relative mt-1 text-gray-100">
									<input
										name="departure"
										bind:value={
											$rental.trip_loc_departure.Code
										}
										type="hidden"
									/>

									<Combobox
										placeholder={_locations
											? $_(
													`global.header.travel.combobox_placeholder`,
												)
											: 'Retrieving locations...'}
										disabled={!_locations}
										icon="mdi:search"
										name="departure_loc"
										items={locations}
										filter={combo_search}
										query={$rental.trip_loc_departure}
										clear={() => {
											$rental.trip_loc_departure = '';

											if ($rental.round)
												$rental.trip_loc_return = '';
										}}
										sel={(q) => {
											$rental.trip_loc_departure = q;
											if (q?.hours)
												$rental.start_date_fullhour = true;
											else
												$rental.start_date_fullhour = false;

											if ($rental.round) {
												$rental.trip_loc_return =
													$rental.trip_loc_departure;
												if (q?.hours)
													$rental.end_date_fullhour = true;
												else
													$rental.end_date_fullhour = false;
											}
										}}
									/>
								</div>
							</div>
							<div
								class="{$rental.round
									? 'w-0 overflow-hidden opacity-0 h-0 sm:h-16 duration-200 -mb-5'
									: 'w-full opacity-100 duration-500 h-16 '} flex flex-col"
							>
								<label
									for="form_departure"
									class="flex justify-between w-full px-2 text-xs font-bold text-black capitalize"
								>
									{@html $_(`global.header.travel.return`)}
								</label>
								<div class="relative mt-2 text-gray-100">
									<input
										name="return"
										bind:value={
											$rental.trip_loc_return.Code
										}
										type="hidden"
									/>
									<Combobox
										placeholder={_locations
											? $_(
													`global.header.travel.combobox_placeholder`,
												)
											: 'Retrieving locations...'}
										disabled={!_locations}
										icon="mdi:search"
										name="return_loc"
										left="-translate-x-[372px]"
										filter={combo_search}
										query={$rental.trip_loc_return}
										clear={() => {
											$rental.trip_loc_return = '';
										}}
										sel={(q) => {
											$rental.trip_loc_return = q;

											if (q?.hours)
												$rental.end_date_fullhour = true;
											else
												$rental.end_date_fullhour = false;
										}}
									/>
								</div>
							</div>
						</div>
						<div
							class="flex w-full flex-col gap-5 sm:mt-0 sm:w-[40%] sm:flex-row"
						>
							<div class="flex flex-col w-full">
								<label
									for="form_departure"
									class="flex justify-between w-full px-2 text-xs font-bold text-black"
								>
									{@html $_(
										`global.header.travel.pickup_date`,
									)}
								</label>
								<div
									class="flex items-center justify-center mt-2 text-xs font-bold text-black duration-500 bg-gray-100 border rounded min-w-max hover:border-gray-500"
								>
									<button
										id="hour_form"
										on:click|preventDefault={() => {
											picker.element = select_date;
											picker.show();
										}}
										class="group flex h-10 w-full min-w-24 cursor-pointer items-center justify-center gap-2 rounded text-base capitalize duration-500 hover:!bg-gray-200"
									>
										<Icon
											icon="mdi:calendar"
											class="text-xl duration-500 text-custom-main text-opacity-80 group-hover:text-opacity-100"
										/>
										{#key $locale}
											{$rental.start_date
												.locale($locale)
												.format('MMM D')}
										{/key}
									</button>
									<div
										class="h-[50%] w-[1px] border-l border-gray-300"
									></div>
									<div
										class="flex items-center gap-2 min-w-max"
									>
										<Select
											class="!bg-red-5 !w-full !min-w-28 !border-transparent !bg-transparent duration-500 hover:!bg-gray-200"
											showChevron={true}
											clearable={false}
											id="start_date_select"
											label="Start Date Select"
											name="start_date_select"
											items={daily_hour(
												$rental.start_date_fullhour,
											)}
											value={$rental.start_date_hour}
											on:change={(e) => {
												$rental.start_date_hour =
													e.detail;
												$rental.end_date_hour =
													e.detail;
											}}
										>
											<div
												slot="selection"
												class="-me-5 !bg-transparent text-sm"
												let:selection
											>
												{selection.label}
											</div>
											<div
												slot="item"
												class="flex items-center h-full text-xs"
												let:item
											>
												{item.label}
											</div>
										</Select>
									</div>
								</div>
							</div>
							<div class="flex flex-col w-full">
								<label
									for="form_departure"
									class="flex justify-between w-full px-2 text-xs font-bold text-black"
								>
									{@html $_(
										`global.header.travel.return_date`,
									)}
								</label>
								<div
									class="relative flex items-center justify-center mt-2 text-base font-bold text-black duration-500 bg-gray-100 border rounded min-w-max hover:border-gray-500"
								>
									<button
										id="hour_form"
										on:click|preventDefault={() => {
											picker.element = select_date;
											picker.show();
										}}
										class="group flex h-10 w-full min-w-24 cursor-pointer items-center justify-center gap-2 rounded capitalize duration-500 hover:!bg-gray-200"
									>
										<Icon
											icon="mdi:calendar"
											class="text-xl duration-500 text-custom-main text-opacity-80 group-hover:text-opacity-100"
										/>
										{#key $locale}
											{$rental.end_date
												.locale($locale)
												.format('MMM D')}
										{/key}
									</button>
									<div
										class="h-[50%] w-[1px] border-l border-gray-300"
									></div>
									<div
										class="flex items-center gap-2 min-w-max"
									>
										<Select
											class="!bg-red-5 !w-full !min-w-24 !border-transparent !bg-transparent duration-500 hover:!bg-gray-200"
											showChevron={true}
											id="end_date_select"
											name="end_date_select"
											label="End Date Select"
											clearable={false}
											items={daily_hour(
												$rental.end_date_fullhour,
											)}
											value={$rental.end_date_hour}
											on:change={(e) => {
												$rental.end_date_hour =
													e.detail;
											}}
										>
											<div
												slot="selection"
												class="-me-5 !bg-transparent text-sm"
												let:selection
											>
												{selection.label}
											</div>
											<div
												slot="item"
												class="flex items-center h-full text-xs"
												let:item
											>
												{item.label}
											</div>
										</Select>
									</div>
								</div>
							</div>
						</div>
						<Popover
							defaultClass="py-2 px-3 bg-amber-100 text-sm font-light rounded-lg border border-amber-400 shadow-xl text-amber-700"
							class="w-[700px] overflow-hidden border-0 !bg-transparent"
							transition={fade}
							placement="top"
							triggeredBy="#hour_form"
						>
							<div class="flex items-center gap-3 text-xs">
								<Icon
									icon="mdi:warning-circle"
									class="text-7xl"
								/>
								<span>
									<div
										class="mb-1 text-xl font-bold text-amber-700"
									>
										{@html $_(
											`global.header.tooltip.important`,
										)}
									</div>
									{@html $_(
										`global.header.tooltip.min_rental_period`,
									)}
								</span>
							</div>
						</Popover>
					</div>

					<div
						class="flex flex-col justify-between w-full gap-5 px-5 py-2 mt-2 sm:flex-row"
					>
						<div class="flex items-center h-10 gap-2 text-sm">
							<input
								type="checkbox"
								name="age"
								id="age_confirm"
								bind:checked={trip_age}
								on:change={(e) => {
									if (e.target.checked)
										$rental.age_restriction = false;
									else $rental.age_restriction = true;

									calculate_extra_ageRestriction();
								}}
								class="accent-custom-main"
							/>
							<label
								for="age_confirm"
								class="relative pt-0.5 flex items-center gap-2 transition-all cursor-pointer hover:text-black duration-500 {trip_age
									? 'w-full opacity-100'
									: '!w-[0%] opacity-0'}"
							>
								<span class="flex items-center gap-2 min-w-max">
									{@html $_(
										`global.header.travel.driver_age`,
									)}

									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="w-6 text-black"
										viewBox="0 0 24 24"
										><path
											fill="currentColor"
											d="M11 9h2V7h-2m1 13c-4.41 0-8-3.59-8-8s3.59-8 8-8s8 3.59 8 8s-3.59 8-8 8m0-18A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2m-1 15h2v-6h-2z"
										/></svg
									>

									<Popover
										defaultClass="py-2 px-3 w-[700px] bg-amber-100 text-sm font-light rounded-lg border border-amber-400 shadow-xl text-amber-700"
										class="overflow-hidden border-0 !bg-transparent"
										transition={fade}
										placement="bottom"
										triggeredBy="#info_age"
									>
										<div
											class="flex items-center gap-3 text-xs"
										>
											<Icon
												icon="mdi:warning-circle"
												class="text-7xl"
											/>
											<span>
												<div
													class="mb-1 text-xl font-bold text-amber-700"
												>
													{@html $_(
														`global.header.tooltip.important`,
													)}
												</div>
												{@html $_(
													`global.header.travel.driver_tooltip`,
												)}
											</span>
										</div>
									</Popover>
								</span>
							</label>
							<div
								class="flex gap-2 items-center duration-500 {!trip_age
									? 'opacity-100'
									: 'opacity-0 hidden '}"
							>
								<Input
									type="number"
									name="age"
									min={18}
									max={99}
									value={$rental.age}
									id="age_mod_input"
									change={(e) => {
										let age = e.target.value;
										if (e < 18 || e > 99) return;
										$rental.age = age;
									}}
									placeholder={$_(
										`global.header.travel.driver_set_placeholder`,
									)}
									def_class=" !pl-[8px] h-8 {$rental.data
										?.adult_from &&
									$rental.data?.adult_to &&
									$rental.age_restriction_enforced
										? '!ring-custom-accent !border-custom-accent !bg-custom-accent !text-white'
										: ''}"
								/>
								<span class="text-xs text-gray-500 min-w-max">
									{@html $_(
										`global.header.travel.driver_set_age`,
									)}
								</span>
							</div>
						</div>
						<button
							class="flex items-center justify-between h-12 gap-1 px-3 text-white duration-300 rounded-lg bg-custom-main hover:bg-custom-secondary sm:h-10"
						>
							{@html $_(`global.header.travel.search_button`)}
							<Icon
								icon="mdi:arrow-right-thin"
								class="text-2xl sm:text-base"
							/>
						</button>
					</div>
				</div>
			</fieldset>
		</form>
	</div>
</nav>

{#if $rental.discount}
	<div
		class="flex justify-center w-full gap-1 py-1 mt-5 text-sm border rounded bg-custom-success/20 text-custom-success border-custom-success"
	>
		{@html $_(`general.promo.discount_pre`)}
		<strong>{$rental.discount_percent}%</strong>
		{@html $_(`general.promo.discount_post`)}
		<strong class="uppercase">{$rental.discount_promo}</strong>.
	</div>
{/if}

<div class="flex h-12 sm:hidden"></div>

{#if load}
	<button
		on:click={() => {
			$drawer.search = false;
		}}
		disabled={$rental.disabled}
		transition:fly={{ y: -200, duration: 500, delay: 200 }}
		class="flex min-h-12 w-full items-center justify-center border-b border-b-custom-accent bg-white px-3 uppercase shadow-xl disabled:blur-[1px] sm:hidden"
	>
		{#if !$rental.trip_loc_departure}
			<span
				class="flex min-w-max border-b border-custom-error border-opacity-30 text-[3.5vw] font-bold text-custom-error"
			>
				{$_('messages.rental.missing_location')}
			</span>
		{:else}
			<div class="flex flex-col w-full mt-1">
				<div class="flex w-full justify-between text-[9px]">
					<div class="flex w-[30%] justify-start text-slate-500">
						{@html $_(`global.header.travel.departure`)}
					</div>
					<div
						class="flex w-[40%] flex-col items-center justify-center text-xs font-bold"
					>
						<div class="flex">
							{$rental.trip_length}
							{@html $_(`rental.listings.days_total`)}
						</div>
						{#if $rental.data?.code}
							<div
								class="absolute flex items-end mt-20 text-custom-accent"
							>
								<span class="text-xl"
									>{@html $rental.data?.rates?.symbol}
								</span>

								<span
									class="-mb-0.5 ms-0.5 flex h-full items-end text-3xl font-bold"
								>
									{#key $rental.extras_price}
										{Math.round(
											Number(
												$rental.data?.rates.value *
													$rental.trip_length +
													($rental.extras_price +
														$rental.extras_price_age +
														$rental.extras_price_airport),
											),
										)}
									{/key}
								</span>
							</div>
						{/if}
					</div>
					<div class="flex w-[30%] justify-end text-slate-500">
						{@html $_(`global.header.travel.return`)}
					</div>
				</div>

				<div class="flex justify-between w-full mb-1">
					<div
						class="flex h-full w-[40%] items-center justify-start text-[12px]"
					>
						<span
							class="flex justify-start font-bold tracking-tighter text-left"
						>
							{$rental.trip_loc_departure.Name}
						</span>
					</div>
					<div
						class="flex h-full w-[40%] items-center justify-end text-[12px]"
					>
						<span
							class="flex justify-end font-bold tracking-tighter text-right"
						>
							{$rental.trip_loc_return.Name}
						</span>
					</div>
				</div>
				<div class="flex justify-between w-full mb-1 text-slate-400">
					<div
						class="flex h-full w-[40%] items-center justify-start text-[10px]"
					>
						<span class="flex justify-start text-left">
							{$rental.start_date.format('dddd, MMM D, YYYY')}
							<br />
							{$rental.start_date_hour.label}
						</span>
					</div>
					<div
						class="flex h-full w-[40%] items-center justify-end text-[10px]"
					>
						<span class="flex justify-end text-right">
							{$rental.end_date.format('dddd, MMM D, YYYY')}
							<br />
							{$rental.end_date_hour.label}
						</span>
					</div>
				</div>
			</div>
			<div class="absolute flex justify-center w-full"></div>
		{/if}
	</button>
{:else}
	<div class="flex min-h-12"></div>
{/if}

{#if route && !$page.route.id.includes('rental/[code]/confirm')}
	{@const rou = route.split('/')}

	<div class="flex items-center gap-1 px-5 py-4 text-xs sm:mt-0">
		<a href="/">
			<span class="w-0 ml-2 uppercase min-w-max"
				>{@html $_('global.home')}</span
			>
		</a>

		{#each rou as r}
			{#if r != ''}
				<Icon icon="mdi:chevron-right" class="text-xl text-slate-300" />
				<div class="uppercase text-slate-500">
					{#if !r.includes('[')}
						{#if rou.length > 2}
							<a href={'/' + r}>{r.replace('/', '')}</a>
						{:else}
							{r.replace('/', '')}
						{/if}
					{:else if r == '[code]'}
						{$page.params.code}
					{:else if r == '[permalink]'}
						{$page.params.permalink.replaceAll('-', ' ')}
					{/if}
				</div>
			{/if}
		{/each}
	</div>
{/if}

<!-- Menu Drawer -->
<Drawer
	placement="right"
	transitionType="fly"
	bind:hidden={$drawer.menu}
	transitionParams={menuTransitionParams}
	id="menuDrawer"
	bgColor="backdrop-blur-sm bg-gray-900"
	class="!h-[100lvh] !w-[90%] !bg-white !px-0 !py-0"
>
	<div
		class="flex h-[calc(100dvh)] flex-col justify-between transition-all duration-200"
		use:swipe={{
			timeframe: 300,
			minSwipeDistance: 100,
			touchAction: 'pan-y',
		}}
		on:swipe={() => {
			$drawer.menu = true;
		}}
	>
		<div>
			<div
				class="flex items-center justify-between w-full px-5 py-5 mb-5 shadow-xl min-h-10 text-custom-main"
			>
				<a
					href="/"
					on:click={() => {
						$drawer.menu = true;
					}}
					class="text-xl font-bold text-custom-main"
					>{@html $_(`global.site.title`)}</a
				>
				<button
					on:click={() => {
						$drawer.menu = true;
					}}
				>
					<Icon
						icon="mdi:close"
						class="rounded-lg bg-custom-main p-0.5 text-3xl text-white"
					/>
				</button>
			</div>

			<div class="flex flex-col gap-2 px-3 text-lg font-bold">
				{#each menu as m}
					<button
						on:click={() => {
							if (m.mega) return false;
							goto(m.link);
							$drawer.menu = true;
						}}
						class="flex w-full flex-col items-start justify-center rounded-lg border px-2 text-left {route.includes(
							m.link,
						) && !m.mega
							? ' bg-custom-main text-white'
							: ''}"
					>
						<span class="flex items-center capitalize min-h-10"
							>{m.label}</span
						>
						{#if m.mega}
							<div
								class="flex flex-col gap-2 ml-2 -mt-1 text-sm font-normal"
							>
								{#each blog_list as a, i}
									<button
										on:click={() => {
											goto('/info/' + a.permalink);
											$drawer.menu = true;
										}}
										class="min-h-8 border-b text-left last:border-b-0 {$page
											.params?.permalink == a.permalink
											? 'text-custom-main font-bold'
											: ''}"
									>
										{a.title}
									</button>
								{/each}
							</div>
						{/if}
					</button>
				{/each}
			</div>
		</div>
		<div class="flex flex-col px-5 mb-5">
			<Offices />
			<div class="flex justify-end gap-3 my-3">
				<button
					class="font-medium text-xs gap-2 flex {$rental.locale
						.currency === 'EUR'
						? 'bg-custom-main text-white'
						: 'hover:bg-slate-100 focus:bg-slate-200'} rounded-full"
					on:click={() => {
						$rental.locale.currency = 'EUR';
						$rental.locale.currency_symbol = '€';
						$rental.locale.currency_symbol_text = '&euro;';
						$rental.locale.rateYoN = 'Y';
					}}
				>
					<div
						class="flex w-full gap-1 items-center justify-between px-2 text-xs [&>img]:aspect-[1.3/1] [&>img]:w-6 [&>img]:rounded"
					>
						<div class="text-xl font-bold">&euro;</div>
						EURO
					</div>
				</button>
				<button
					class="font-medium text-xs gap-2 flex {$rental.locale
						.currency === 'USD'
						? 'bg-custom-main text-white'
						: 'hover:bg-slate-100 focus:bg-slate-200'} rounded-full"
					on:click={() => {
						$rental.locale.currency = 'USD';
						$rental.locale.currency_symbol = '$';
						$rental.locale.currency_symbol_text = '&dollar;';
						$rental.locale.rateYoN = 'n';
					}}
				>
					<div
						class="flex w-full gap-1 items-center justify-between px-2 text-xs [&>img]:aspect-[1.3/1] [&>img]:w-6 [&>img]:rounded"
					>
						<div class="text-xl font-bold">&dollar;</div>
						USD
					</div>
				</button>
			</div>
			<div class="flex justify-end">
				{#each site.languages as l}
					<button
						class="font-medium py-2 text-sm {$locale === l.id
							? 'bg-custom-main text-white'
							: 'hover:bg-slate-100 focus:bg-slate-200'} rounded-full"
						on:click={() => {
							$locale = l.id;
							$cookie.create('site_lang', l.id);
						}}
					>
						<div
							class="flex w-full items-center justify-between px-2 [&>img]:aspect-[1.3/1] [&>img]:w-6 [&>img]:rounded"
						>
							{#if l.id === 'es'}
								<img
									alt="Spanish Flag"
									src="/images/flags/es.svg"
								/>
							{:else if l.id === 'en'}
								<img
									alt="English Flag"
									src="/images/flags/gb.svg"
								/>
							{:else if l.id === 'de'}
								<img
									alt="German Flag"
									src="/images/flags/de.svg"
								/>
							{/if}
						</div>
					</button>
				{/each}
			</div>
		</div>
	</div>
</Drawer>

<!-- Rental Drawer -->
<Drawer
	placement="top"
	bind:hidden={$drawer.search}
	activateClickOutside={false}
	id="searchDrawer"
	bgColor="backdrop-blur-sm bg-gray-900 !h-[200%]"
	class="!h-[100lvh] !w-screen !bg-white !px-0 !py-0"
>
	<div
		class="flex h-[calc(100dvh)] flex-col justify-between bg-white duration-300"
		use:swipe={{
			timeframe: 300,
			minSwipeDistance: 100,
			touchAction: 'pan-left',
		}}
		on:swipe={() => {
			$drawer.search = true;
		}}
	>
		<div>
			<div
				class="flex items-center justify-between w-full px-5 py-5 uppercase shadow-xl min-h-10 text-custom-main"
			>
				{@html $_(`global.header.travel.departure`)} & {@html $_(
					`global.header.travel.return`,
				)}
				<button
					on:click={() => {
						$drawer.search = true;
					}}
				>
					<Icon
						icon="mdi:close"
						class="rounded-lg bg-custom-main p-0.5 text-3xl text-white"
					/>
				</button>
			</div>

			<form
				class="flex flex-col justify-center w-full gap-2 px-5 mt-5"
				action="/rental"
				method="GET"
				disabled={true}
				on:submit={handleFormSubmit}
			>
				<div class="w-full">
					<span class="ml-2 text-xs capitalize text-slate-500"
						>{@html $_(`global.header.travel.departure`)}</span
					>
					<Combobox
						class="w-full h-10 border rounded shadow-xl border-slate-300"
						placeholder={$_(
							`global.header.travel.combobox_placeholder`,
						)}
						icon="mdi:search"
						name="departure_loc"
						items={locations}
						filter={combo_search}
						query={$rental.trip_loc_departure}
						clear={() => {
							$rental.trip_loc_departure = '';

							if ($rental.round) $rental.trip_loc_return = '';
						}}
						sel={(q) => {
							$rental.trip_loc_departure = q;
							if (q?.hours) $rental.start_date_fullhour = true;
							else $rental.start_date_fullhour = false;

							if ($rental.round) {
								$rental.trip_loc_return =
									$rental.trip_loc_departure;
								if (q?.hours) $rental.end_date_fullhour = true;
								else $rental.end_date_fullhour = false;
								$drawer.search = true;
							}
						}}
					/>
				</div>
				<div class="flex w-full mt-2">
					<div
						class="absolute flex items-center justify-end gap-2 ml-5 text-xs -translate-y-2 right-10"
					>
						<label for="round_trip_toggle" class=""
							>{@html $_(
								`global.header.travel.round_trip`,
							)}</label
						>
						<input
							on:change={(e) => {
								$rental.round = !e.target.checked;
								$rental.trip_loc_return =
									$rental.trip_loc_departure;
								$rental.end_date_fullhour =
									$rental.start_date_fullhour;
							}}
							checked={!$rental.round}
							class="accent-custom-main"
							id="round_trip_toggle"
							type="checkbox"
						/>
					</div>
					{#if !$rental.round}
						<div
							class="w-full"
							transition:fly={{ x: -200, duration: 500 }}
						>
							<div class="flex justify-between w-full pe-5">
								<span class="ml-2 text-xs text-slate-500">
									{@html $_(`global.header.travel.return`)}
								</span>
							</div>
							<Combobox
								placeholder={$_(
									`global.header.travel.combobox_placeholder`,
								)}
								icon="mdi:search"
								name="return_loc"
								filter={combo_search}
								query={$rental.trip_loc_return}
								clear={(e) => {
									$rental.trip_loc_return = '';
								}}
								sel={(q) => {
									$rental.trip_loc_return = q;
									$rental.round = false;

									if (q?.hours)
										$rental.end_date_fullhour = true;
									else $rental.end_date_fullhour = false;
								}}
							/>
						</div>
					{/if}
				</div>
			</form>

			<hr class="h-2 my-5 border-b bg-slate-200" />

			<div
				class="flex justify-between w-full px-5 text-xs text-slate-500"
			>
				<span class="flex justify-start w-full"
					>{@html $_(`global.header.travel.pickup_date`)}</span
				>
				<span class="flex justify-end w-full"
					>{@html $_(`global.header.travel.return_date`)}</span
				>
			</div>

			<div class="relative flex justify-between gap-2 px-5">
				<div
					class="flex flex-col items-center justify-center w-1/2 mt-2 text-xs font-bold text-black duration-500 border rounded min-w-max hover:border-gray-500"
				>
					<a
						id="hour_form"
						href={'#'}
						on:click={() => {
							picker.show();
						}}
						class="group flex h-1/2 w-full min-w-32 cursor-pointer items-center gap-2 border-b border-b-slate-300 pl-5 text-xl capitalize duration-500 hover:!bg-gray-200 sm:h-10"
					>
						<Icon
							icon="mdi:calendar"
							class="text-2xl duration-500 text-custom-main text-opacity-80 group-hover:text-opacity-100"
						/>
						{#key $locale}
							{$rental.start_date.locale($locale).format('MMM D')}
						{/key}
					</a>

					<div
						class="flex items-center justify-center w-full py-2 h-1/2 sm:min-w-max"
					>
						<Select
							class="!flex !w-full !justify-center !border-transparent !bg-transparent text-center accent-custom-main duration-500 hover:!bg-gray-200"
							clearable={false}
							searchable={false}
							id="start_date_select"
							name="start_date_select"
							label="Start Date Select"
							items={daily_hour($rental.start_date_fullhour)}
							value={$rental.start_date_hour}
							on:change={(e) => {
								$rental.start_date_hour = e.detail;
								$rental.end_date_hour = e.detail;
							}}
						>
							<div
								slot="selection"
								class="ml-1 !flex !h-full !w-full items-center gap-2 !bg-transparent"
								let:selection
							>
								<Icon
									icon="mdi:clock"
									class="text-2xl duration-500 text-custom-main text-opacity-80 group-hover:text-opacity-100"
								/>
								<span>{selection.label}</span>
							</div>
							<div
								slot="item"
								class="flex items-center h-full text-xs"
								let:item
							>
								{item.label}
							</div>
						</Select>
					</div>
				</div>
				<div
					class="flex flex-col items-center justify-center w-1/2 mt-2 text-xs font-bold text-black duration-500 border rounded hover:border-gray-500"
				>
					<a
						id="hour_form"
						href={'#'}
						on:click={() => {
							picker.show();
						}}
						class="group flex h-1/2 w-full min-w-32 cursor-pointer items-center justify-end gap-2 border-b border-b-slate-300 pe-5 pl-5 text-xl capitalize duration-500 hover:!bg-gray-200 sm:h-10"
					>
						{#key $locale}
							{$rental.end_date.locale($locale).format('MMM D')}
						{/key}
						<Icon
							icon="mdi:calendar"
							class="text-2xl duration-500 text-custom-main text-opacity-80 group-hover:text-opacity-100"
						/>
					</a>

					<div
						class="flex items-center justify-end w-full py-2 h-1/2 sm:min-w-max"
					>
						<Select
							class="!flex !w-full !justify-end !border-transparent !bg-transparent !px-0 duration-500 hover:!bg-gray-200"
							clearable={false}
							searchable={false}
							id="end_date_select"
							name="end_date_select"
							label="End Date Select"
							items={daily_hour($rental.end_date_fullhour)}
							value={$rental.end_date_hour}
							on:change={(e) => {
								$rental.end_date_hour = e.detail;
							}}
						>
							<div
								slot="selection"
								class="ml-[26px] !flex !h-full w-32 items-center justify-end gap-2"
								let:selection
							>
								<span>{selection.label}</span>
								<Icon
									icon="mdi:clock"
									class="text-2xl duration-500 text-custom-main text-opacity-80 group-hover:text-opacity-100"
								/>
							</div>
							<div
								slot="item"
								class="flex items-center h-full text-xs"
								let:item
							>
								{item.label}
							</div>
						</Select>
					</div>
				</div>
			</div>

			<hr class="h-2 mt-5 mb-5 border-b bg-slate-200" />

			<div class="flex items-center justify-center w-full gap-1 text-sm">
				<input
					type="checkbox"
					name="age"
					id="age_confirm_drawer"
					bind:checked={trip_age}
					on:change={(e) => {
						if (e.target.checked) $rental.age_restriction = false;
						else $rental.age_restriction = true;

						calculate_extra_ageRestriction();
					}}
					class="accent-custom-main"
				/>
				<label
					for="age_confirm_drawer"
					class="mt-0.5 flex items-center gap-2 transition-all duration-500"
				>
					{@html $_(`global.header.travel.driver_age`)}
				</label>
			</div>
		</div>
		<div
			class="flex items-center justify-end w-full px-3 border-t min-h-16"
		>
			<button
				class="flex items-center justify-between gap-1 px-3 text-white rounded-lg min-h-12 bg-custom-main sm:h-10"
				on:click={() => {
					$drawer.search = true;
				}}
			>
				{@html $_(`global.header.travel.search_button`)}
				<Icon
					icon="mdi:arrow-right-thin"
					class="text-2xl sm:text-base"
				/>
			</button>
		</div>
	</div>
</Drawer>

<style type="postcss">
	.active {
		@apply text-black border-black font-bold;
	}
</style>
