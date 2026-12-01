<script>
	import '$root/app.css';
	// Stores
	import { dev } from '$app/environment';
	import { page } from '$app/stores';
	import * as cfg from '$config/config';
	import { options, options_get } from '$lib/store/options';
	// Components
	import Footer from '$components/design/footer.svelte';
	import Header from '$components/design/header.svelte';
	import '@fontsource/roboto';

	import { _, locale, locales, translation } from '$language/i18n';
	import { capitalizeFirstLetter, date_diff, discounts } from '$lib';
	import cookie from '$lib/cookies.js';

	import { rental } from '$lib/store/rental';

	import Meta from '$components/framework/meta.svelte';
	import getCountryInfo from '$lib/data/countryInfo.js';
	import { meta } from '$lib/store/meta';
	import { onMount } from 'svelte';

	export let data;

	let route = null,
		load = true;

	$meta.separator = ' ' + options_get('website.site_title_separator') + ' ';

	$locale = $page.params.lang ? $page.params.lang : 'de';

	// Initialize Language
	const detect_language = (_checkCookie = true) => {
		let userLang, cookie_lang;

		if ($page.params?.lang && locales.includes($page.params?.lang))
			return $page.params?.lang;

		if (_checkCookie) {
			userLang = navigator.language || navigator.userLanguage;
			cookie_lang = $cookie.read('site_lang');
		}

		if (cookie_lang && _checkCookie) return cookie_lang;
		if (locales.includes(userLang)) return userLang;

		return $locale;
	};

	let ret = { en: {}, es: [], de: [] };
	data._lang.forEach((v) => {
		ret['en'][v.code] = v.en ? v.en : null;
		ret['es'][v.code] = v.es ? v.es : null;
		ret['de'][v.code] = v.de ? v.de : null;
	});

	$translation = ret;
	// $locale = detect_language(false);

	if (!$page.route.id.includes('info')) {
		$meta.title = $_('seo.title') + $meta.separator + $_('seo.tagline');
		$meta.desc = $_('seo.description');
		$meta.keywords = $_('seo.keywords');
	}

	const reloadTitle = (p) => {
		setTimeout(() => {
			$meta.title = $_('seo.title') + $meta.separator + $_('seo.tagline');
			$meta.desc = $_('seo.description');
			$meta.keywords = $_('seo.keywords');

			let r = p.route.id.replace('/(www)/[[lang]]', '');
			let _route;
			if (r == '') {
				_route = '';
				return;
			}

			if (r.includes('[code]')) {
				_route = p.params.code;
				return;
			}

			if (!r.includes('[permalink]')) {
				if (load) {
					_route = capitalizeFirstLetter(
						r.replace('/', '').replaceAll('-', ' ')
					);
				} else {
					_route = $_('seo.page.' + r.replace('/', ''));

					// Check for meta description in language
					let _meta_description = $_(
						'seo.page.' + r.replace('/', '') + '_description'
					);
					if (_meta_description != '') $meta.desc = _meta_description;

					// Check for meta keywords in language
					let _meta_keywords = $_(
						'seo.page.' + r.replace('/', '') + '_keywords'
					);
					if (_meta_keywords != '') $meta.keywords = _meta_keywords;
				}
				//, $_('config.meta.description'));
			} else
				_route = capitalizeFirstLetter(
					p?.params?.permalink.replaceAll('-', ' ')
				);

			$meta.title = _route + $meta.separator + $_('seo.title');
		}, 100);
	};

	// Populating options
	$rental.start_buffer = Number(options_get('calendar.start_buffer'));
	$rental.range_buffer = Number(options_get('calendar.range_buffer'));
	$rental.trip_length = Number(options_get('calendar.default_trip_length'));

	onMount(async () => {
		//Welcome Message
		console.log(
			`%c\r\n                        ___________________   ____ _____________         \r\n_____ ___  __ ____   ___\\__    ___\/\\_____  \\ |    |   \\______   \\_____   \r\n\\__  \\\\  \\\/ \/\/ __ \\ \/    \\|    |    \/   |   \\|    |   \/|       _\/\\__  \\  \r\n \/ __ \\\\   \/\\  ___\/|   |  \\    |   \/    |    \\    |  \/ |    |   \\ \/ __ \\_\r\n(____  \/\\_\/  \\___  >___|  \/____|   \\_______  \/______\/  |____|_  \/(____  \/\r\n     \\\/          \\\/     \\\/      v0.2         \\\/Rent-a-car-Cuba\\\/      \\\/ `,
			`font-family:monospace; color: #dd0000`
		);

		if ($page.url.searchParams.get('promo')) {
			let _p = $page.url.searchParams.get('promo');

			let _d = discounts.filter(
				(obj) => obj.code.toLowerCase() == _p.toLowerCase()
			)[0];

			// console.log(_d, e.target.value);
			if (_d) {
				$rental.discount = _d.value;
				$rental.discount_percent = _d.real_value;
				$rental.discount_promo = _d.code;
			}
		}
		$locale = detect_language();
		load = false;

		let _timezone = 'Europe/Berlin';
		_timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
		if ($page.url.searchParams.get('timezone'))
			_timezone = $page.url.searchParams.get('timezone');

		$rental.locale = await getCountryInfo(_timezone);

		if (dev) console.log('layout/', $rental, $options);

		// Hidration Zone
		page.subscribe((_var) => {
			if (!$page.route.id.includes('/info/[permalink]'))
				reloadTitle(_var);
		});

		locale.subscribe(() => {
			if (!$page.route.id.includes('/info/[permalink]'))
				reloadTitle($page);
		});

		rental.subscribe((_var) => {
			let plus = 0;

			if (_var.start_date_hour.value < _var.end_date_hour.value) {
				_var.trip_overtime = true;
				plus = 1;
			} else {
				_var.trip_overtime = false;
				plus = 0;
			}

			// if (val.start_date) {
			// }
			let diff = date_diff(_var.start_date, _var.end_date) + plus;
			if (diff >= _var.range_buffer) _var.trip_length = diff;

			// Calculate airport extra
			_var.extras_price_airport = 0;
			let airport_extra = _var.extras.filter(
				(obj) => obj.code == cfg.amenities.airport_pickup.slice(0, 2)
			)[0];

			if (airport_extra) {
				if (!_var.trip_loc_departure.airport) {
					airport_extra.active = false;
					// val.extras_price_airport = 0;
				} else {
					airport_extra.active = true;
					_var.extras_price_airport = airport_extra.cost;
				}
			}

			// Age Restriction Enforced
			if (
				(_var.age && _var.age > $rental.data?.adult_to) ||
				(_var.age && _var.age < $rental.data?.adult_from)
			) {
				// if ($page.params.code && _var.data.adult_from && _var.data.adult_to)
				_var.age_restriction_enforced = true;
			} else _var.age_restriction_enforced = false;
			// if ($rental.data?.notes?.OMA && $rental.age) {
			// 	if (Number($rental.data.notes?.OMA) <= $rental.age) {
			// 		$rental.age_restriction_enforced = true;
			// 	} else $rental.age_restriction_enforced = false;
			// }
		});
	});
</script>

<svelte:head>
	<title>{$meta.title}</title>

	<Meta />
	<!-- Google tag (gtag.js) -->
	<script
		async
		src="https://www.googletagmanager.com/gtag/js?id=G-FCQQLVCRWM"
	></script>

	<script>
		window.dataLayer = window.dataLayer || [];
		function gtag() {
			dataLayer.push(arguments);
		}
		gtag('js', new Date());
		gtag('config', 'G-FCQQLVCRWM', { debug_mode: true });
	</script>
</svelte:head>

<!-- <Banners /> -->

<div class="flex justify-center w-full min-h-screen bg-gray-200 sm:px-2">
	<div
		class="flex flex-col justify-between w-full h-full bg-white shadow max-w-7xl sm:p-2"
	>
		<Header {data} />

		<slot />

		<Footer />
	</div>
</div>

<!-- <Chatbot {data} /> -->
<!-- <Feedback {data} /> -->
