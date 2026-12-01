<script>
	import Icon from '@iconify/svelte';
	import dayjs from 'dayjs';
	import { renderChart } from 'svelte-chart-apex';

	import { onMount } from 'svelte';
	import { chart_1, chart_2 } from './data.js';

	export let data;
	// console.log(data);
	const get_data = async (table, where = null) => {
		const _info = await data.supabase
			.from(table)
			.select('*', { count: 'exact', head: true });

		// if (_error) console.log(_error);
		return _info.count;
	};

	const get_last_clients = async (table) => {
		const { data: _info, error } = await data.supabase
			.from(table)
			.select('name, surname, created_at, country')
			.order('id', { ascending: false });

		// console.log(_info);
		if (error) console.log(error);
		return _info;
	};

	let _stats = [[]],
		_loading = false;

	const getRandomUser = async (_total = 1) => {
		const _data_raw = await fetch(
			'https://randomuser.me/api/?results=' + _total
		);
		const _data = await _data_raw.json();

		if (_data_raw.ok) {
			return _data;
		} else {
			throw new Error(_data);
		}
	};

	let main_info = [
		{
			title: 'Unique clients',
			value: get_data('site_clients'),
			icon: 'mdi:user-group-outline',
		},
		{
			title: 'Unique reservations',
			value: get_data('site_rental'),
			icon: 'mdi:receipt-text-clock-outline',
		},
		{ title: '', value: '' },
		{ title: '', value: '' },
		{ title: '', value: '' },
	];

	onMount(async () => {
		_stats = [
			[
				// {
				// 	title: 'Total Views',
				// 	value: '$3,456K',
				// 	icon: 'mdi:eye-outline',
				// 	change: 0.43,
				// },
				// {
				// 	title: 'Total Profit',
				// 	value: '$45,2K',
				// 	icon: 'mdi:cart-outline',
				// 	change: 4.35,
				// },
				{
					title: 'Total Bookings',
					value: await get_data('site_rental'),
					icon: 'mdi:shopping',
					change: 0,
				},
				{
					title: 'Total Clients',
					value: await get_data('site_clients'),
					icon: 'mdi:person-group',
					change: 0,
				},
			],
		];
	});
</script>

{#if !_loading}
	<div class="flex flex-col gap-5 px-10">
		<div class="flex flex-wrap w-full gap-5 xl:flex-nowrap">
			{#each _stats[0] as _s, _s_id}
				<div
					class="flex flex-col justify-between h-40 p-5 duration-300 bg-white border rounded-lg xl:w-1/4 hover:shadow-xl"
				>
					<div
						class="flex items-center justify-center w-12 h-12 rounded-full bg-custom-main/20 text-custom-main"
					>
						<Icon icon={_s.icon} class="w-6 h-6" />
					</div>
					<div class="flex flex-col">
						<div class="text-2xl font-bold tracking-tight">
							{_s.value}
						</div>
						<div
							class="flex items-center justify-between w-full text-sm text-slate-500"
						>
							<span>{_s.title}</span>

							{#if _s.change > 0}
								<span
									class="flex items-center gap-1 text-emerald-500"
								>
									{_s.change}%
									<Icon icon="mdi:arrow-up" />
								</span>
							{:else}
								<span
									class="flex items-center gap-1 text-rose-500"
								>
									{_s.change}%
									<Icon icon="mdi:arrow-down" />
								</span>
							{/if}
						</div>
					</div>
				</div>
			{/each}
		</div>

		<div
			class="relative flex flex-wrap w-full gap-5 2xl:flex-nowrap min-h-80"
		>
			<div
				class="absolute top-0 left-0 z-20 flex items-center justify-center w-[101%] h-full bg-white/5 backdrop-blur-sm"
			>
				<div class="px-2 py-1 bg-white border rounded shadow-xl">
					This charts are not live yet
				</div>
			</div>
			<div class="flex flex-col w-full h-full bg-white border rounded-lg">
				<div class="flex justify-between w-full">
					<div class="flex gap-5 px-5 mt-5">
						<a
							href={'#'}
							class="flex items-center gap-4 px-2 border border-transparent hover:border-slate-200 rounded-xl"
						>
							<div
								class="w-3 h-3 rounded-full bg-sky-500 outline-sky-500 outline-double"
							></div>
							<div>
								<div class="font-bold text-sky-500">
									Total Revenue
								</div>
								<div class="text-xs text-slate-500">
									{dayjs()
										.subtract(1, 'M')
										.format('DD.MM.YYYY')}
									-
									{dayjs().format('DD.MM.YYYY')}
								</div>
							</div>
						</a>
						<a
							href={'#'}
							class="flex items-center gap-4 px-2 border border-transparent hover:border-slate-200 rounded-xl"
						>
							<div
								class="w-3 h-3 rounded-full bg-emerald-500 outline-emerald-500 outline-double"
							></div>
							<div>
								<div class="font-bold text-emerald-500">
									Total Sales
								</div>
								<div class="text-xs text-slate-500">
									{dayjs()
										.subtract(1, 'M')
										.format('DD.MM.YYYY')}
									-
									{dayjs().format('DD.MM.YYYY')}
								</div>
							</div>
						</a>
					</div>
					<div class="flex items-center m-5">
						<div
							class="flex gap-5 px-2 py-1 text-xs rounded-lg bg-slate-100"
						>
							<a
								href={'#day'}
								class="px-2 py-1 border border-transparent rounded-lg hover:bg-white hover:border-slate-200 hover:shadow"
							>
								Day
							</a>
							<a
								href={'#week'}
								class="px-2 py-1 border border-transparent rounded-lg hover:bg-white hover:border-slate-200 hover:shadow"
							>
								Week
							</a>
							<a
								href={'#month'}
								class="px-2 py-1 bg-white border rounded-lg shadow"
							>
								Month
							</a>
						</div>
					</div>
				</div>
				<div
					class="flex justify-center w-full"
					use:renderChart={chart_1}
				/>
			</div>
			<div class="w-full bg-white border rounded-lg 2xl:w-2/4">
				<div class="flex items-center justify-between w-full h-10 p-10">
					<div class="font-bold">Profit this Week</div>
					<a
						href={'#'}
						class="flex items-center gap-2 px-2 py-1 text-xs border border-transparent rounded hover:border-slate-200 text-slate-500"
					>
						<span>This week</span>
						<Icon icon="mdi:chevron-down" class="w-4 h-4" />
					</a>
				</div>
				<div
					class="flex justify-center w-full h-full"
					use:renderChart={chart_2}
				/>
			</div>
		</div>
		<div class="flex flex-wrap w-full gap-5 border xl:flex-nowrap min-h-80">
			<div class="w-[70%] p-10 bg-white border rounded-lg">
				<div class="font-bold">Top Bookings</div>

				<div class="flex flex-col">
					<div
						class="grid grid-cols-3 rounded-sm bg-gray-2 dark:bg-meta-4 sm:grid-cols-5"
					>
						<div class="p-2.5 xl:p-5">
							<h5
								class="text-sm font-medium uppercase xsm:text-base"
							>
								Service
							</h5>
						</div>
						<div class="p-2.5 text-center xl:p-5">
							<h5
								class="text-sm font-medium uppercase xsm:text-base"
							>
								Visitors
							</h5>
						</div>
						<div class="p-2.5 text-center xl:p-5">
							<h5
								class="text-sm font-medium uppercase xsm:text-base"
							>
								Revenues
							</h5>
						</div>
						<div class="hidden p-2.5 text-center sm:block xl:p-5">
							<h5
								class="text-sm font-medium uppercase xsm:text-base"
							>
								Sales
							</h5>
						</div>
						<div class="hidden p-2.5 text-center sm:block xl:p-5">
							<h5
								class="text-sm font-medium uppercase xsm:text-base"
							>
								Conversion
							</h5>
						</div>
					</div>

					<!-- {#each main_menu[0].submenu_data.items as _service, _service_id}
					<div
						class="grid grid-cols-3 duration-300 border-b border-stroke dark:border-strokedark sm:grid-cols-5 hover:bg-slate-50"
					>
						<div class="flex items-center gap-3 p-2.5 xl:p-5">
							<div class="flex-shrink-0 w-4 h-4">
								{#if _service.svg}
									{@html _service.svg}
								{:else}
									<Icon icon={_service.icon} />
								{/if}
							</div>
							<p
								class="hidden font-medium text-black dark:text-white sm:block"
							>
								{_service.label}
							</p>
						</div>

						<div
							class="flex items-center justify-center p-2.5 xl:p-5"
						>
							<p class="font-medium text-black dark:text-white">
								{Intl.NumberFormat().format(
									getRandomInt(5, 100)
								)}K
							</p>
						</div>

						<div
							class="flex items-center justify-center p-2.5 xl:p-5"
						>
							<p class="font-medium text-meta-3">
								${Intl.NumberFormat().format(
									getRandomInt(10000, 50000)
								)}
							</p>
						</div>

						<div
							class="hidden items-center justify-center p-2.5 sm:flex xl:p-5"
						>
							<p class="font-medium text-black dark:text-white">
								{getRandomInt(100, 999)}
							</p>
						</div>

						<div
							class="hidden items-center justify-center p-2.5 sm:flex xl:p-5"
						>
							<p class="font-medium text-meta-5">
								{getRandomInt(10, 99) / 10}%
							</p>
						</div>
					</div>
				{/each} -->
				</div>
			</div>
			<div class="w-[30%] p-10 bg-white border rounded-lg">
				<div class="font-bold">Last Clients</div>
				<div class="flex flex-col justify-around h-full">
					<!-- {void console.log(get_last_clients('site_clients')) || ''} -->
					{#await get_last_clients('site_clients') then _u}
						<!-- {void console.log(_u)} -->
						{#each _u as item, item_id}
							<a
								href="messages.html"
								class="flex items-center gap-5 px-5 py-3 hover:bg-slate-100"
							>
								<div class="relative rounded-full h-14 w-14">
									<img
										src={`https://ui-avatars.com/api/?background=random&name=${item.name}+${item.surname}`}
										alt="User"
										class="border rounded-full"
									/>
								</div>

								<div
									class="flex items-center justify-between flex-1"
								>
									<div>
										<h5 class="font-medium">
											{item.name}
											{item.surname}
										</h5>
										<div>
											<div
												class="text-xs font-medium text-slate-500"
											>
												{item.country}
											</div>
											<div class="text-xs">
												{dayjs(item.created_at).format(
													'MMM DD'
												)}
											</div>
										</div>
									</div>
								</div>
							</a>
						{/each}
					{/await}
				</div>
			</div>
		</div>
	</div>
{/if}
