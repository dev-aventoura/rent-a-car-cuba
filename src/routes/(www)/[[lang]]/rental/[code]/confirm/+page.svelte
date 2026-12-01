<script>
	import { dev } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { _, locale } from '$language/i18n';
	import {
		add_service,
		add_service_extra,
	} from '$lib/hooks/tourplan/index.js';
	import { rental } from '$lib/store/rental';
	import { onMount } from 'svelte';

	export let data;

	let booking = null,
		error = false;

	const publish_info = async () => {
		let personal = structuredClone($rental.personal); // Reading personal data
		delete personal.valid; // Deleting unused values

		let booking = {
			client: personal.email,
			// ref: tourplan.
			start_date: $rental.start_date.format('YYYY-MM-DD'),
			start_hour: $rental.start_date_hour.value,
			end_date: $rental.end_date.format('YYYY-MM-DD'),
			end_hour: $rental.end_date_hour.value,
			code: $rental.data.code,
			category: $rental.data.cat,
			vendor: $rental.data.vendor,
			car_type: $rental.data.type,
			trip_length: $rental.trip_length,
			trip_loc_departure: $rental.trip_loc_departure,
			trip_loc_return: $rental.trip_loc_return,
			data: $rental.data,
			extras: $rental.extras,
		};

		// Composed variables for service
		personal.language = $locale;
		booking.currency = $rental.locale.currency;
		booking.discount = $rental.discount;
		booking.price = Math.round(
			booking.trip_length * booking.data.rates.value
		);

		let tourplan = await add_service(
			booking,
			personal,
			$rental.locale.rateYoN
		);

		let price;
		if (tourplan.Ref) {
			booking.ref = tourplan.Ref;

			if (dev) console.log(tourplan, booking, personal);

			// Get PAX AGE from TourPLAN
			let _tp_age = Number(
				tourplan.Services.Service.RoomConfigs.RoomConfig.PaxList
					.PaxDetails.Age
			);
			let _person_id = Number(
				tourplan.Services.Service.RoomConfigs.RoomConfig.PaxList
					.PaxDetails.PersonId
			);
			// Extracting price from tourplan
			booking.price = Number(tourplan.Services.Service.LinePrice) / 100;
			personal.full_name = `${personal.salutation} ${personal.name} ${personal.surname}`;
			let info = {
				personal: personal,
				booking: booking,
				language: $locale,
				voucher: [],
				voucher_html: '',
			};

			// Inserting extras to TourPLAN
			let _extras_entry_card = booking.extras.find(
				(obj) => obj.code == 'En' && obj.active == true
			);

			// Inserting extras to TourPLAN
			let _extras_road_map = booking.extras.find(
				(obj) => obj.code == 'Ro' && obj.active == true
			);

			//Defining voucher
			info.voucher.push({
				code: booking.code,
				name: booking.vendor + ' - ' + booking.car_type,
				days: booking.trip_length,
				price: booking.price,
				amount: 1,
			});

			booking.extras.forEach((e) => {
				if (e.active) {
					info.voucher.push({
						code: 'Extra: ' + e.code,
						name: e.name,
						days: e.daily ? booking.trip_length : '',
						price: e.daily ? booking.trip_length * e.cost : e.cost,
						amount: e.amount,
					});
				}
			});

			info.voucher_html = `<div class="container mx-auto" style="width: 100%; margin-left: auto; margin-right: auto;">
			<table
				class="min-w-full table-auto"
				style="text-indent: 0px; border-color: inherit; border-collapse: collapse; min-width: 100%; table-layout: auto; border: 1px solid #ddd;">
				<thead>
					<tr
						class="text-white bg-gray-800"
						style="background: #333; color:white;">
						<th class="px-4 py-2" style="padding: 0.5rem 1rem;">Code</th>
						<th class="px-4 py-2" style="padding: 0.5rem 1rem;">Name</th>
						<th class="px-4 py-2" style="padding: 0.5rem 1rem;">Price</th>
						<th class="px-4 py-2" style="padding: 0.5rem 1rem;">Amount</th>
						
					</tr>
				</thead>
				<tbody>
            `;

			info.voucher.forEach((e) => {
				info.voucher_html += ` <tr class="text-center border-b" style="border-bottom-width: 1px; text-align: center;">
						<td class="px-4 py-2" style="padding: 0.5rem 1rem;">${e.code}</td>
						<td class="px-4 py-2" style="padding: 0.5rem 1rem;">${e.name}</td>
						<td class="px-4 py-2" style="padding: 0.5rem 1rem;">${e.price == 0 ? 'Free' : e.price}</td>
						<td class="px-4 py-2" style="padding: 0.5rem 1rem;">${e.amount}</td>
						
					</tr>`;
			});

			info.voucher_html += `</tbody>
			</table>
		</div>`;

			// console.log(info.voucher, info.voucher_html);
			if (!dev) {
				// Inserting entry card into tourplan
				if (_extras_entry_card) {
					if (dev)
						console.log(
							'Registering extra rental (Entry Visa) x' +
								_extras_entry_card.amount
						);

					for (
						let index = 1;
						index <= _extras_entry_card.amount;
						index++
					) {
						add_service_extra(
							booking.ref,
							'CUBOTEMBALEVISA',
							_person_id,
							$rental.start_date.format('YYYY-MM-DD'),
							1,
							$rental.locale.rateYoN
						);
					}
				}

				// Inserting road map into tourplan
				if (_extras_road_map) {
					if (dev) console.log('Registering extra rental (Road Map)');
					add_service_extra(
						booking.ref,
						_extras_road_map.destination == 'home'
							? 'CUBOTAVENTHROADMD'
							: 'CUBOTAVENTHROADM',
						_person_id,
						$rental.start_date.format('YYYY-MM-DD'),
						1,
						$rental.locale.rateYoN
					);
				}

				// Inserting to Website Database
				const { error_personal } = await data.supabase
					.from('site_clients')
					.insert(personal);
				if (error_personal) console.log(error_personal);

				const { error_booking } = await data.supabase
					.from('site_rental')
					.insert(booking);
				if (error_booking) console.log(error_booking);

				// if (dev) console.log('Sending confirmation email...');
				let res = await fetch('/api/email', {
					method: 'POST',
					body: JSON.stringify(info),
				});

				// Setting google event
				gtag('event', 'purchase', {
					transaction_id: tourplan.Ref,
					value: $rental.data?.rates.value * $rental.trip_length,
					currency: $rental.locale.currency,
					coupon: 'NONE',
					items: [
						{
							item_id: $page.params.code,
							item_name: $page.params.code,
						},
					],
				});
			} else {
				console.log('Email Sent as DEV');
				let res = await fetch('/api/email', {
					method: 'POST',
					body: JSON.stringify(info),
				});
			}
		} else {
			error = true;
		}

		return { result: true, data: tourplan };
	};

	onMount(() => {
		if ($rental.personal.valid) {
			//Execute Tourplan Booking Function
			booking = publish_info();
		} else {
			console.log($page);
			if ($page.url.search == '?test') {
			} else goto('/rental');
		}
	});
</script>

<svelte:head>
	<title>{$_('global.thank_you')} - {$_('global.site.title')}</title>
</svelte:head>

{#if error}
	<div
		class="relative mt-10 flex h-[600px] w-full flex-col items-center justify-center text-gray-500 sm:mt-0"
	>
		<div>
			There is an error accessing our database, please try again soon.
		</div>
	</div>
{:else}
	<div
		class="relative mt-10 flex h-[600px] w-full flex-col items-center justify-center text-gray-500 sm:mt-0"
	>
		<div class="text-xl font-extrabold text-center text-black sm:text-3xl">
			{@html $_('global.thank_you')}! <br />
			<span class="text-xl sm:text-5xl"
				>{@html $_('rental.confirm.rental_complete')}</span
			>
		</div>

		<div class="flex flex-col items-center justify-center">
			<span
				class="mt-5 flex flex-col px-3 text-center text-xs sm:w-[700px] sm:px-0 sm:text-sm"
			>
				{@html $_('rental.confirm.thanks')}
			</span>
		</div>

		<a
			data-sveltekit-reload
			href="/"
			class="px-4 py-2 mt-5 mb-32 text-white duration-300 rounded-lg bg-custom-main hover:bg-black"
		>
			{@html $_('rental.confirm.done_button')}
		</a>
		{#if dev}
			<button
				class="px-1 py-2 border"
				on:click={() => {
					publish_info();
				}}>Reload</button
			>
		{/if}

		<div class="flex flex-col items-center justify-center">
			<span class="mt-5 text-xs text-center sm:mx-32">
				{@html $_('rental.confirm.help_0')}
				<a
					class="font-bold text-custom-main hover:underline"
					href="tel:{$_('global.footer.phone')}"
				>
					{@html $_('global.footer.phone')}
				</a>. <br />
				{@html $_('rental.confirm.help_1')}
			</span>
		</div>
	</div>
{/if}
