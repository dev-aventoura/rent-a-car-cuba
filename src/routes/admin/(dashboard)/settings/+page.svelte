<script>
	import { page } from '$app/stores';
	import { get_rentals, get_suppliers } from '$lib/hooks/tourplan/index.js';
	import { options_get } from '$lib/store/options.js';
	import Icon from '@iconify/svelte';
	import dayjs from 'dayjs';
	import { Tooltip } from 'flowbite-svelte';
	import { onMount } from 'svelte';
	import { toast } from 'svelte-french-toast';
	import Select from 'svelte-select/Select.svelte';
	import { fade } from 'svelte/transition';

	export let data;

	let disabled = false,
		show_help = false,
		loading = true,
		tabs = {
			active: $page.url.hash ? $page.url.hash.replace('#', '') : 'global',
		};

	// console.log($page

	const updateOption = async (key, value) => {
		console.log(key, value);

		const { error } = await data.supabase
			.from('options')
			.update({ value: value })
			.eq('code', key);
		if (error) console.log(error);
	};

	const handleFormSubmit = async (form) => {
		const formData = new FormData(form);

		let newData = { data: [] };
		for (let field of formData) {
			let [key, value] = field;

			if (key == 'website.frontpage_rentals') {
				let _temp = JSON.parse(value);
				value = '';
				_temp.forEach((e) => {
					value += e.value + ', ';
				});
				value = value.slice(0, -2);
				updateOption(key, value);
				// return;
			}

			if (key == 'integration.main_supplier') {
				value = JSON.parse(value).value;
			}

			updateOption(key, value);
		}

		toast.success(`Option updated`, {
			position: 'bottom-right',
			duration: 5000,
		});
	};

	const parseMultipleItems = (value) => {
		let _res = [];
		let _temp = value.split(',');

		_temp.forEach((e) => {
			_res = [..._res, { value: e, label: e }];
		});

		console.log(_res);
		return _res;
	};

	// default config
	let forms = {
		global: {
			name: 'General',
			id: 'global',
			icon: 'mdi:cog',
			form: null,
			options: {
				separator_line1: { name: 'Rental Options' },
				rental_amount: {
					name: 'Rental list amount',
					desc: 'The amount to list in rentals (default: 10)',
					type: 'rentals',
					size: 100,
					value: options_get('global.rental_amount'),
					o_value: options_get('global.rental_amount'),
					method: 'number',
				},
				rental_amount_increment: {
					name: 'Rental list amount increment',
					desc: 'The amount to increment in rentals (default: 10)',
					type: 'rentals',
					size: 100,
					value: options_get('global.rental_amount_increment'),
					o_value: options_get('global.rental_amount_increment'),
					method: 'number',
				},
			},
		},
		integration: {
			name: 'Integration',
			id: 'integration',
			icon: 'mdi:connection',
			form: null,
			options: {
				separator_line1: { name: 'Integration default' },
				main_supplier: {
					name: 'Main Supplier ID/Name',
					desc: 'The main supplier ID or Name from tourPLAN',
					type: 'supplier',
					value: options_get('integration.main_supplier'),
					o_value: options_get('integration.main_supplier'),
					items: [],
					onchange: (e) => {
						updateOption(
							'integration.main_supplier',
							e.detail.value
						);
					},
					method: 'select',
				},
				separator_line2: { name: 'Pricing Defaults' },
				usd_price_code: {
					name: 'USD Price Code',
					desc: 'The USD price code to use in tourPLAN',
					size: 100,
					value: options_get('integration.usd_price_code'),
					o_value: options_get('integration.usd_price_code'),
					items: [],
					onchange: (e) => {
						updateOption(
							'integration.usd_price_code',
							e.detail.value
						);
					},
				},
				eur_price_code: {
					name: 'EUR Price Code',
					desc: 'The EURO price code to use in tourPLAN',
					size: 100,
					value: options_get('integration.eur_price_code'),
					o_value: options_get('integration.eur_price_code'),
					items: [],
					onchange: (e) => {
						updateOption(
							'integration.eur_price_code',
							e.detail.value
						);
					},
				},
				separator_line2: { name: 'Extra Default' },
				extra_max: {
					name: 'Extra max amount global',
					desc: 'Every extras from tourplan max number',
					type: 'number',
					value: options_get('integration.extra_max'),
					o_value: options_get('integration.extra_max'),
					items: [],
					onchange: (e) => {
						updateOption('integration.extra_max', e.detail.value);
					},
					method: 'number',
				},
				separator_line3: { name: 'Rentals' },
				decimal_separation: {
					name: 'Separate decimal with comma or dot',
					desc: 'If active, the separation with comma or dot is enabled',
					type: 'switch',
					size: 100,
					value: options_get('integration.decimal_separation'),
					o_value: options_get('integration.decimal_separation'),
					method: 'switch',
				},
			},
		},
		calendar: {
			name: 'Calendar',
			id: 'calendar',
			form: null,
			icon: 'mdi:calendar',
			options: {
				separator_line1: { name: 'Calendar Defaults' },
				start_buffer: {
					name: 'Default Trip Lenght',
					desc: 'The default length of a trip (default: 7)',
					type: 'days',
					size: 100,
					value: options_get('calendar.start_buffer'),
					o_value: options_get('calendar.start_buffer'),
					method: 'number',
				},
				range_buffer: {
					name: 'Minimun Range of Days',
					desc: 'The minimun days range that is allowed to rent (default: 3)',
					type: 'days',
					size: 100,
					value: options_get('calendar.range_buffer'),
					o_value: options_get('calendar.range_buffer'),
					method: 'number',
				},
				default_trip_length: {
					name: 'Buffer Days from Today',
					desc: 'The minimun days from today that the client is allowed to rent (default: 7)',
					type: 'days',
					size: 100,
					value: options_get('calendar.default_trip_length'),
					o_value: options_get('calendar.default_trip_length'),
					method: 'number',
				},
				default_max_length: {
					name: 'Max days allowed to rent',
					desc: 'The maximum amount of days allowed to reserv (default: 90)',
					type: 'days',
					size: 100,
					value: options_get('calendar.default_max_length'),
					o_value: options_get('calendar.default_max_length'),
					method: 'number',
				},
				auto_apply: {
					name: 'Show apply/cancel buttons',
					desc: 'The calendar will show the cancel/apply buttons and wait for user input',
					type: 'switch',
					size: 100,
					value: options_get('calendar.auto_apply'),
					o_value: options_get('calendar.auto_apply'),
					method: 'switch',
				},
				separator_line2: { name: 'Pickup/DropOff times' },
				min_pickup_hour: {
					name: 'Minimum Pickup/DropOff Hour',
					desc: 'The minimun hour available for Pickup/DropOff',
					type: 'hour',
					size: 100,
					value: options_get('calendar.min_pickup_hour'),
					o_value: options_get('calendar.min_pickup_hour'),
					method: 'number',
				},
				max_pickup_hour: {
					name: 'Maximun Pickup/DropOff Hour',
					desc: 'The maximun hour available for Pickup/DropOff',
					type: 'hour',
					size: 100,
					value: options_get('calendar.max_pickup_hour'),
					o_value: options_get('calendar.max_pickup_hour'),
					method: 'number',
				},
				auto_pickup_hour: {
					name: 'Automatically assign Pickup/DropOff hour',
					desc: 'The sistem check for tourPLAN pickup/dropoff hours',
					type: 'hour',
					size: 100,
					value: options_get('calendar.auto_pickup_hour'),
					o_value: options_get('calendar.auto_pickup_hour'),
					method: 'switch',
				},
			},
		},
		website: {
			name: 'Website / SEO',
			id: 'website',
			icon: 'mdi:web',
			options: {
				separator_line1: { name: 'SEO' },
				site_title: {
					name: 'Site Title',
					desc: 'Default site title to defer when loading.',
					type: 'text',
					value: options_get('website.site_title'),
					o_value: options_get('website.site_title'),
				},
				site_tagline: {
					name: 'Site Tagline',
					desc: 'Default site tagline to defer when loading.',
					type: 'text',
					value: options_get('website.site_tagline'),
					o_value: options_get('website.site_tagline'),
				},
				site_title_separator: {
					name: 'Title separator',
					desc: 'Default site title separator_line to defer when loading.',
					type: 'checkbox',
					checkbox_value: '-:.*|~<>',
					size: 100,
					value: options_get('website.site_title_separator'),
					o_value: options_get('website.site_title_separator'),
					method: 'checkbox',
				},
				site_description: {
					name: 'Site Description',
					desc: 'Default site description to defer when loading.',
					type: 'text',
					value: options_get('website.site_description'),
					o_value: options_get('website.site_description'),
					method: 'textarea',
				},
				site_keywords: {
					name: 'Site Keywords',
					desc: 'Default site keywords to defer when loading.',
					type: 'text',
					value: options_get('website.site_keywords'),
					o_value: options_get('website.site_keywords'),
					method: 'textarea',
				},
				cloud_address: {
					name: 'Cloud address',
					desc: 'The point address of the cloud bucket.',
					type: 'text',
					size: 500,
					value: options_get('website.cloud_address'),
					o_value: options_get('website.cloud_address'),
				},
				separator_line2: { name: 'Newsletter' },
				newsletter: {
					name: 'Newsletter Module',
					desc: 'Activate / Desactivate the newsletter',
					type: 'switch',
					size: 100,
					value: options_get('website.newsletter'),
					o_value: options_get('website.newsletter'),
					method: 'switch',
				},
				separator_line3: { name: 'Articles' },
				articles_ratings: {
					name: 'Articles Ratings Module',
					desc: 'The ratings module for the articles',
					type: 'switch',
					size: 100,
					value: options_get('website.articles_ratings'),
					o_value: options_get('website.articles_ratings'),
					method: 'switch',
				},
				separator_line3: { name: 'Front-Page' },
				frontpage_rentals: {
					name: 'Frontpage Rentals',
					desc: 'The main supplier ID or Name from tourPLAN',
					type: 'rentals',
					value: [],
					items: [],
					multiple: true,
					onchange: (e) => {},
					method: 'select',
				},
			},
		},

		email: {
			name: 'Email',
			id: 'email',
			icon: 'mdi:email',
			form: null,
			options: {
				separator_line1: { name: 'Email recipients' },
				greetings_cco: {
					name: 'Greetings email CCO address',
					desc: 'Separated comma list for the Greetings email CCO recipients',
					type: 'email',
					value: options_get('email.greetings_cco'),
					o_value: options_get('email.greetings_cco'),
				},
				separator_line2: { name: 'SMTP Settings' },
				smtp_host: {
					name: 'SMTP server',
					desc: 'IP address of the SMTP hostserver',
					type: 'ip address',
					size: 200,
					value: options_get('email.smtp_host'),
					o_value: options_get('email.smtp_host'),
				},
				smtp_port: {
					name: 'SMTP port',
					desc: 'port of the SMTP host server',
					type: 'port',
					value: options_get('email.smtp_port'),
					o_value: options_get('email.smtp_port'),
					method: 'number',
				},
				smtp_secure: {
					name: 'SMTP secure',
					desc: 'Security of the SMTP server',
					type: 'boolean',
					value: options_get('email.secure'),
					o_value: options_get('email.secure'),
					method: 'switch',
				},
				smtp_user: {
					name: 'SMTP auth username',
					desc: 'Username for the SMTP server',
					type: 'username',
					size: 200,
					value: options_get('email.smtp_user'),
					o_value: options_get('email.smtp_user'),
				},
				smtp_password: {
					name: 'SMTP auth password',
					desc: 'Password for the SMTP server',
					type: 'password',
					size: 200,
					value: options_get('email.smtp_password'),
					o_value: options_get('email.smtp_password'),
				},
			},
		},
		security: {
			name: 'Security',
			id: 'security',
			icon: 'mdi:lock',
			form: null,
			options: {
				separator_line1: { name: 'Rental process verification' },
				recapcha_form: {
					name: 'Recaptcha verification process',
					desc: 'Pass the recaptcha process to complete the rental process',
					type: 'switch',
					value: options_get('security.recapcha_form'),
					o_value: options_get('security.recapcha_form'),
					method: 'switch',
				},
				credit_car_form: {
					name: 'Credit card requirements',
					desc: 'Ask for a valid credit car to complete the rental process',
					type: 'switch',
					value: options_get('security.credit_card_form'),
					o_value: options_get('security.credit_card_form'),
					method: 'switch',
				},
			},
		},
		danger: {
			name: 'Danger Zone',
			id: 'danger',
			icon: 'mdi:warning-box',
			options: {
				maintenance: {
					name: 'Maintenance Mode',
					desc: 'Put the site in maintenance mode, enabling debug and only visible to registered users',
					type: 'switch',
					value: options_get('danger.maintenance'),
					o_value: options_get('danger.maintenance'),
					method: 'switch',
				},
			},
		},
	};

	// let danger_form,
	// 	calendar_form = {
	// 		name: 'Calendar',
	// 		form: null,
	// 		start_buffer: options_get('calendar.start_buffer'),
	// 		range_buffer: options_get('calendar.range_buffer'),
	// 		default_trip_length: options_get('calendar.default_trip_length'),
	// 	},
	// 	global_form = {
	// 		name: 'General',
	// 		form: null,
	// 		main_supplier: options_get('integration.main_supplier'),
	// 		main_supplier_list: [],
	// 	},
	// 	website_form = {
	// 		name: 'Website',
	// 		form: null,
	// 		rentals: [],
	// 		rentals_list: [],
	// 	},
	// 	email_form = {
	// 		name: 'Email',
	// 		form: null,
	// 		greetings_cco: options_get('email.greetings.cco'),
	// 	};

	onMount(async () => {
		const _promise = new Promise(async (resolve, reject) => {
			// Loading suppliers
			let _suppliers = await get_suppliers();
			let _temp = [];
			_suppliers.forEach((e) => {
				_temp = [
					..._temp,
					{
						value: e.SupplierCode + ':' + e.SupplierId,
						label: e.SupplierCode + ': ' + e.Name,
					},
				];
			});

			// Loading rentals
			let _rentals = await get_rentals(
				7,
				'Y',
				null,
				null,
				dayjs().add(7, 'd').format('YYYY-MM-DD')
			);
			let _rentals_temp = [];

			_rentals.forEach((e) => {
				_rentals_temp = [
					..._rentals_temp,
					{ value: e.Opt, label: e.Opt },
				];
			});

			console.log(_rentals);

			let _temp_rentals = await options_get('website.frontpage_rentals');
			_rentals_temp.forEach((e) => {
				if (_temp_rentals.includes(e.value))
					forms.website.options.frontpage_rentals.value.push(e);
				// = [...forms.website.options.frontpage_rentals.value,
				// 		e,
				// 	];
				// website_form.rentals = [...website_form.rentals, e];
			});

			// forms.website.options.frontpage_rentals.value = _temp_rentals;
			resolve({ _temp, _rentals, _rentals_temp });
		});

		toast.promise(_promise, {
			loading: 'Syncronizing with tourPLAN',
			success: 'Complete',
			error: 'Error accessing tourPLAN',
		});

		_promise.then((_res) => {
			console.log(_res);
			forms.integration.options.main_supplier.items = _res._temp;
			forms.website.options.frontpage_rentals.items = _res._rentals_temp;
		});
	});
</script>

<div class="hidden w-full px-5 sm:block">
	<nav class="flex items-center justify-between space-x-8" aria-label="Tabs">
		<!-- Current: "border-indigo-500 text-indigo-600", Default: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300" -->
		<div class="flex w-full ml-5 -mb-px space-x-2">
			{#each Object.values(forms) as f, i}
				<a
					href={'#' + f.id}
					on:click={() => {
						tabs.active = f.id;
					}}
					class:active={tabs.active === f.id}
					class="group inline-flex items-center gap-2 rounded-t-lg border border-b-0 px-5 py-2 text-sm font-medium text-gray-500 last:border-rose-100 last:bg-rose-50 last:!text-rose-500 hover:border-gray-300 hover:text-gray-700 last:hover:!border-rose-300 last:hover:!text-rose-700"
				>
					<Icon icon={f.icon ? f.icon : 'mdi:cog'} class="text-xl" />

					<span>{f.name}</span>
				</a>
			{/each}
		</div>
		<button
			type="button"
			on:click|preventDefault={() => {
				show_help = !show_help;
			}}
		>
			<Icon
				icon={show_help ? 'mdi:help-circle' : 'mdi:help-circle-outline'}
				class="text-2xl"
			/>
			<Tooltip placement="left" type="light"
				>Show / Hide Information</Tooltip
			>
		</button>
	</nav>
</div>

{#key tabs.active}
	{#if Object.entries(forms[tabs.active].options).length > 0}
		<div
			class={tabs.active == 'danger' ? 'text-rose-600' : 'text-gray-700'}
		>
			<form
				class="w-full"
				bind:this={forms[tabs.active].form}
				on:submit|preventDefault={() => {
					handleFormSubmit(forms[tabs.active].form);
				}}
			>
				<div class="flex w-full px-5 bg-slate-50">
					<div class="w-full bg-white md:col-span-2">
						<div
							class="flex flex-col justify-between w-full h-full pt-5 bg-white border rounded shadow-xl"
						>
							{#each Object.entries(forms[tabs.active].options) as f, i}
								{#if !f[0].includes('separator_line')}
									{@const _id = f[0]}

									<div
										class="flex w-full border-b last:border-b-0 odd:bg-slate-50"
									>
										<div
											class="flex items-center w-full px-4 py-2 pb-2 duration-500 hover:border-b-slate-200 hover:border-t-slate-200 hover:bg-slate-50"
										>
											<label
												for="website.frontpage.rentals"
												class="flex items-center justify-between w-1/4 h-full text-sm font-medium pe-5"
											>
												<div class="flex flex-col">
													{f[1].name}
													{#if show_help}
														<strong
															class="ml-2 text-xs"
														>
															{_id}
														</strong>
													{/if}
												</div>

												<div
													class="flex items-end h-full text-xs"
												>
													<!-- {_id} -->
													<!-- as {f[1].type} -->
												</div>
											</label>

											<div
												class="flex flex-col justify-start w-3/4 mt-1 rounded-md"
											>
												{#if f[1].method === 'number'}
													<input
														type="number"
														min="1"
														class="w-full h-8 px-2 text-sm border rounded focus:border-1 max-w-20 focus:border-custom-accent focus:outline-0"
														name={`${forms[tabs.active].id}.${_id}`}
														bind:value={f[1].value}
													/>
												{:else if f[1].method === 'switch'}
													<button
														type="button"
														on:click={() => {
															if (
																Boolean(
																	f[1].value
																)
															)
																f[1].value = false;
															else
																f[1].value = true;

															updateOption(
																`${forms[tabs.active].id}.${_id}`,
																f[1].value
															);
														}}
													>
														<Icon
															icon={Boolean(
																f[1].value
															)
																? 'mdi:checkbox-marked-outline'
																: 'mdi:checkbox-blank-outline'}
															class="w-12 text-3xl duration-100 hover:scale-110 active:scale-90"
														/>
													</button>
												{:else if f[1].method === 'select'}
													<Select
														class="w-full min-w-80"
														name={`${forms[tabs.active].id}.${_id}`}
														value={f[1].value}
														items={f[1].items}
														clearable={false}
														multiple={f[1].multiple}
														showChevron
														on:change={(e) => {
															f[1].onchange(e);
														}}
													/>
												{:else if f[1].method === 'checkbox'}
													<fieldset
														class="flex gap-2"
													>
														{#each f[1].checkbox_value.split('') as c, i}
															<div>
																<input
																	type="radio"
																	class="hidden peer"
																	name={`${forms[tabs.active].id}.${_id}`}
																	value={c}
																	checked={f[1]
																		.value ==
																		c}
																	id={'check_' +
																		c +
																		i}
																/>
																<label
																	for={'check_' +
																		c +
																		i}
																	class="relative flex items-center justify-center w-10 p-2 border rounded-lg shadow cursor-pointer aspect-square checked:bg-red-500 peer-checked:border-custom-main"
																>
																	<span>
																		{c}
																	</span>
																</label>
															</div>
														{/each}
													</fieldset>
												{:else if f[1].method === 'textarea'}
													<textarea
														name={`${forms[tabs.active].id}.${_id}`}
														bind:value={f[1].value}
														rows="5"
														class="px-2 text-sm border rounded focus:border-custom-accent focus:outline-0"
													></textarea>
												{:else}
													<input
														class="focus:border-1 {f[1]
															.size
															? `w-[${Number(f[1].size)}px]`
															: 'w-full'} h-8 rounded border px-2 text-sm focus:border-custom-accent focus:outline-0"
														name={`${forms[tabs.active].id}.${_id}`}
														bind:value={f[1].value}
													/>
												{/if}
												{#if show_help}
													<span
														class="mt-1 ml-2 text-xs"
														transition:fade={{
															duration: 500,
														}}
													>
														{f[1].desc}
													</span>
												{/if}
											</div>
										</div>
									</div>
								{:else}
									<div
										class="flex items-center px-10 mt-5 text-base tracking-tighter border-b min-h-8 bg-slate-100 text-custom-accent first:mt-0"
									>
										{f[1].name ? f[1].name : ''}
									</div>
								{/if}
							{/each}

							<div
								class="flex items-end justify-end h-full gap-3 py-2 border-t bg-slate-100 pe-10"
							>
								<button
									type="submit"
									class="inline-flex items-center rounded border border-transparent bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-300"
									>Save</button
								>
							</div>
						</div>
					</div>
				</div>
			</form>
		</div>
	{/if}
{/key}

<style type="postcss">
	.active {
		@apply text-custom-accent border-custom-accent;
	}

	.active:last-child {
		@apply text-rose-500 border-rose-500;
	}
</style>
