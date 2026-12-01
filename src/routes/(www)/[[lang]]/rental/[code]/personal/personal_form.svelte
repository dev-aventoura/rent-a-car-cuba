<script>
	import Input from '$components/framework/form/input.svelte';
	import Select from '$components/framework/form/select.svelte';
	import * as cfg from '$config/config';
	import { _, locale } from '$language/i18n';
	import { capitalizeFirstLetter, countryAPI } from '$lib';
	import { rental } from '$lib/store/rental';
	import dayjs from 'dayjs';
	import { Checkbox, Tooltip } from 'flowbite-svelte';

	import { onMount } from 'svelte';

	let country_list = [],
		personal_form,
		age_restricted = false,
		flight_required = false,
		flight_disabled = false;

	let salutation_list = [];

	onMount(async () => {
		$rental.disabled = false;
		let temp_country_list = await fetch(
			`${countryAPI}countries?fields=name,flags,alpha2code`,
		).then((x) => x.json());

		// country_list = [{ value: 'AA', group: 'Principal' }];
		temp_country_list.forEach((e) => {
			let group = 'Countries';
			if (['DE', 'US', 'CU', 'ES', 'CA'].includes(e.alpha2code))
				group = 'Principal';

			country_list = [
				...country_list,
				{
					value: e.alpha2code,
					label: e.name,
					img: e.flags.png,
					// group: group,
				},
			];
		});

		let temp_sort_country_list = country_list.sort((a, b) => {
			if (a.label < b.label) return -1;
			if (a.label > b.label) return 1;

			return 0;
		});

		salutation_list = create_salutation_list($locale);
		country_list = temp_sort_country_list;
	});

	const validateEmail = (email) => {
		return email.match(
			/^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
		);
	};

	const create_salutation_list = (locale) => {
		let list = $_('personal.forms.salutation_list');
		list = list.split('/');

		let temp_list = [];
		list.forEach((e, i) => {
			let label = e;
			let val = e;
			// if (i == 0) val = '';
			temp_list.push({ label: label, value: val });
		});

		return temp_list;
	};

	const validate_form = (form) => {
		var data = new FormData(form);

		for (var [key, value] of data) {
			if (!value && key != 'title' && key != 'flight') return false;
		}

		if (!$rental.personal.country) return false;
		if (!$rental.personal.nationality) return false;
		if (!$rental.personal.flight && flight_required && !flight_disabled)
			return false;
		if (!validateEmail($rental.personal.email)) return false;

		if (!$rental.personal.birthdate && $rental.steps[1] != 'complete')
			return false;
		return true;
	};

	$: if ($rental.personal)
		$rental.personal.valid = validate_form(personal_form, flight_disabled);

	$: if ($rental.personal.valid) $rental.steps[1] = 'complete';
	else $rental.steps[1] = 'pending';

	$: flight_required = $rental.trip_loc_departure.airport;

	$: if ($locale) salutation_list = create_salutation_list($locale);
</script>

<form bind:this={personal_form}>
	<div class="flex flex-col gap-5 px-5 pb-5">
		<div class="flex items-center justify-between w-full px-5 text-xl">
			<span class="text-xs">{$_('personal.forms.intro')}</span>
			<span>
				{$rental.personal.salutation}
				{$rental.personal.title}
				{$rental.personal.name}
				{$rental.personal.surname}
			</span>
		</div>
		<div class="flex flex-col w-full gap-5 sm:flex-row">
			<div class="min-w-40">
				<Select
					label={$_('personal.forms.salutation')}
					placeholder={$_('personal.forms.select_default')}
					chevron={true}
					value={$rental.personal.salutation}
					items={salutation_list}
					clearable={false}
					required={true}
					showItemsImg={false}
					change={(e) => {
						$rental.personal.salutation = e.detail.value;
					}}
				/>
			</div>

			<!-- <Input
				type="text"
				label={$_('personal.forms.title')}
				name="title"
				value={$rental.personal.title}
				change={(e) => {
					$rental.personal.title = e.target.value;
				}}
			/> -->

			<Input
				type="text"
				label={$_('personal.forms.name')}
				required
				name="name"
				value={$rental.personal.name}
				change={(e) => {
					$rental.personal.name = e.target.value;
				}}
			/>
			<Input
				type="text"
				label={$_('personal.forms.surname')}
				required
				name="surname"
				value={$rental.personal.surname}
				change={(e) => {
					$rental.personal.surname = e.target.value;
				}}
			/>
		</div>

		<div class="flex flex-col gap-5 sm:flex-row">
			<div class="flex gap-5 sm:w-[50%]">
				<Input
					type="text"
					label={$_('personal.forms.address')}
					required
					name="address"
					icon="mdi:address-marker"
					value={$rental.personal.address}
					change={(e) => {
						$rental.personal.address = e.target.value;
					}}
				/>
			</div>
			<div class="flex gap-5 sm:w-[50%]">
				<span class="sm:w-[38%]">
					<Input
						type="text"
						label={$_('personal.forms.postal')}
						required
						name="zipcode"
						value={$rental.personal.zipcode}
						change={(e) => {
							$rental.personal.zipcode = e.target.value;
						}}
					/>
				</span>
				<span>
					<Input
						type="text"
						label={$_('personal.forms.location')}
						required
						name="city"
						icon="mdi:city"
						value={$rental.personal.city}
						change={(e) => {
							$rental.personal.city = e.target.value;
						}}
					/>
				</span>
			</div>
		</div>
		<div class="flex flex-col gap-5 sm:flex-row">
			<!-- <Input type="text" label="Country" required name="country" /> -->
			<Select
				label={$_('personal.forms.country')}
				placeholder={$_('personal.forms.country_select')}
				required
				clearable={false}
				chevron={true}
				value={$rental.personal.country}
				items={country_list}
				showItemsImg={true}
				inputAttributes={{ autocomplete: 'off' }}
				change={(e) => {
					$rental.personal.country = e.detail.label;
				}}
			/>
			<Select
				label={$_('personal.forms.nationality')}
				placeholder={$_('personal.forms.nationality_select')}
				value={$rental.personal.nationality}
				required
				clearable={false}
				chevron={true}
				items={country_list}
				showItemsImg={true}
				inputAttributes={{ autocomplete: 'off' }}
				change={(e) => {
					$rental.personal.nationality = e.detail.label;
				}}
			/>
		</div>

		<div class="flex flex-col gap-5 sm:flex-row">
			<div class="flex sm:w-1/2">
				<Input
					type="date"
					label={capitalizeFirstLetter($_('personal.forms.birthday'))}
					name="birthday"
					required
					icon="mdi:calendar-week"
					value={$rental.personal.birthdate}
					change={(e) => {
						let bd = dayjs(e.target.value);

						let min = cfg.rental.min_age,
							max = cfg.rental.max_age;
						if ($rental.age_restriction) {
							min = cfg.rental.min_age_restricted;
							max = cfg.rental.max_age_restricted;
						}
						if (!bd.isValid()) {
							e.target.setCustomValidity('Invalid field.');
							e.preventDefault();
							$rental.personal.birthdate = null;
							return false;
						}
						let diff = dayjs().diff(bd, 'y');

						if (diff < min || diff > max) {
							e.target.setCustomValidity('Invalid field.');
							e.preventDefault();
							age_restricted = true;
							$rental.personal.birthdate = null;
							return false;
						}

						age_restricted = false;
						$rental.personal.birthdate = e.target.value;
						e.target.setCustomValidity('');
					}}
				/>
				<Tooltip type="light">
					{#if $rental.age_restriction}
						{@html $_('personal.forms.birthday_tooltip_0')}
						{cfg.rental.min_age_restricted}
						{@html $_('global.and')}
						{cfg.rental.max_age_restricted}
					{:else}
						{@html $_('personal.forms.birthday_tooltip_0')}
						{cfg.rental.min_age}
						{@html $_('global.and')}
						{cfg.rental.max_age}
					{/if}
				</Tooltip>
				<!-- {#if age_restricted}
					<span
						class="items-center hidden w-6 text-2xl text-rose-400 sm:-me-3 sm:-ml-4 sm:flex sm:w-12"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 24 24"
							><path
								fill="currentColor"
								d="M13 13h-2V7h2m0 10h-2v-2h2M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2"
							/></svg
						>
					</span>
				{/if} -->
			</div>

			<div class="sm:w-1/2">
				<Input
					type="text"
					label={$_('personal.forms.phone')}
					name="phone"
					required={true}
					icon="mdi:cellphone"
					value={$rental.personal.phone}
					change={(e) => {
						$rental.personal.phone = e.target.value;
					}}
				/>
			</div>
		</div>

		<!-- {#if $rental.data?.code.includes('CUBRCCUBTRC')} -->
		<div class="flex flex-col gap-5 sm:flex-row">
			<span class="w-full">
				<Input
					type="text"
					label={$_('personal.forms.passport')}
					required
					name="passport"
					icon="mdi:passport"
					value={$rental.personal.passport}
					change={(e) => {
						$rental.personal.passport = e.target.value;
					}}
				/>
			</span>
		</div>
		<!-- {/if} -->

		<div class="flex flex-col gap-5 sm:flex-row">
			<span class="sm:w-1/2">
				<Input
					type="text"
					label={$_('personal.forms.email')}
					required
					name="email"
					pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
					icon="mdi:email"
					value={$rental.personal.email}
					change={(e) => {
						$rental.personal.email = e.target.value;
					}}
				/>
			</span>
			<span class="items-center gap-1 sm:w-1/2">
				<Input
					type="text"
					label={$_('personal.forms.flight')}
					required={!flight_disabled ? flight_required : false}
					disabled={flight_required ? flight_disabled : false}
					name="flight"
					icon="mdi:airplane"
					value={$rental.personal.flight}
					change={(e) => {
						$rental.personal.flight = e.target.value;
					}}
				/>
				{#if $rental.trip_loc_departure.hours == true}
					<!-- <Icon
						icon="mdi:information-outline"
						class="text-2xl text-orange-600 duration-300 animate-pulse opacity-80 hover:opacity-100"
					/> -->
					<Tooltip type="light" class="max-w-xl">
						{$_('personal.forms.flight_tooltip')}
					</Tooltip>
					<div class="ml-3 mt-2 !text-xs">
						<Checkbox
							class="text-xs !text-gray-500"
							on:change={(e) => {
								flight_disabled = e.target.checked;
							}}>{$_('personal.forms.flight_checkbox')}</Checkbox
						>
					</div>
				{/if}
			</span>
		</div>

		<div class="relative flex flex-col">
			<label
				for="misc"
				class="absolute mb-1 ml-3 -translate-y-[45%] rounded-full bg-white px-1 text-xs text-custom-main"
				>{$_('personal.forms.comments')}
			</label>
			<textarea
				id="misc"
				class="h-24 p-3 text-xs border rounded-lg focus:outline-custom-main focus:ring-0"
				placeholder={$_('personal.forms.message_placeholder')}
				on:input={(e) => {
					$rental.personal.message = e.target.value;
				}}
			/>
		</div>
	</div>
</form>
