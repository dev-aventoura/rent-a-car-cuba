<script>
	import dayjs from 'dayjs';
	import dayOfYear from 'dayjs/plugin/dayOfYear';
	import utc from 'dayjs/plugin/utc';
	import weekday from 'dayjs/plugin/weekday';
	import Modal from '../../framework/modal.svelte';

	import { _, locale } from '$language/i18n';
	import { Tooltip } from 'flowbite-svelte';

	let menu = false,
		modals = { hav: false, ger: false };

	dayjs.extend(utc);
	dayjs.extend(weekday);
	dayjs.extend(dayOfYear);

	let offices = [];

	const check_if_open = (office) => {
		let now = dayjs().utcOffset(office.utc);
		let wd = now.weekday();
		let hour = now.hour();

		// Check day
		if (wd == 0 || wd == 6) return false;

		// Check hour
		if (hour < office.schedule[0] || hour >= office.schedule[1])
			return false;

		return true;
	};

	console.log();
	$: if ($locale)
		offices = [
			{
				location: 'ger',
				name: $_('static.header.freiburg_office.name'),
				address: $_('static.header.freiburg_office.address'),
				phone: '0 761 - 21 16 99-0',
				fax: '0 761 - 21 16 99-9',
				email: 'info@aventoura.de',
				schedule: [9, 17],
				utc:
					dayjs().dayOfYear() >= 90 && dayjs().dayOfYear() <= 300
						? 2
						: 1,
			},
			{
				location: 'hav',
				name: $_('static.header.havana_office.name'),
				address: $_('static.header.havana_office.address'),
				phone: '+53 7 80 11 413',
				email: 'info@aventoura.cu',
				schedule: [9, 16],
				utc: -4,
			},
		];
</script>

<div class="flex min-w-[180px] flex-col rounded border bg-white text-xs">
	{#each offices as o}
		{@const open = check_if_open(o)}
		<button
			class="flex items-center justify-between w-full px-2 py-1 first:border-b hover:bg-slate-100"
			on:click={() => {
				modals[o.location] = true;
			}}
		>
			<span>{o.name}</span>
			{#if open}
				<span class="text-xs font-bold text-emerald-700">
					{$_('office.status.open')}
				</span>
			{:else}
				<span class="text-xs font-bold text-rose-700">
					{$_('office.status.closed')}
				</span>
			{/if}
		</button>

		<Modal
			modal={modals[o.location]}
			close={() => {
				modals[o.location] = false;
			}}
		>
			<div slot="title" class="flex justify-between text-3xl">
				{o.name}
			</div>
			<div
				class="flex h-full w-full min-w-[700px] flex-col-reverse justify-between gap-5 p-5 sm:flex-row sm:gap-0"
			>
				<div
					class="flex w-1/2 flex-col text-xs [&>div]:border-b [&>div]:w-full [&>div]:justify-between [&>div]:flex gap-1"
				>
					<div>
						Phone:
						<span class="text-sm font-bold">
							{o.phone}
						</span>
					</div>
					{#if o.fax}
						<div>
							Fax:
							<span class="text-sm font-bold">
								{o.fax}
							</span>
						</div>
					{/if}
					<div>
						{$_('personal.forms.email')}
						<span class="text-sm font-bold">
							<a
								class="text-custom-main hover:text-custom-secondary"
								href={'mailto:' + o.email}>{o.email}</a
							>
						</span>
					</div>
					<div>
						{$_('personal.forms.address')}
						<span class="font-bold text-right">
							{o.address}
						</span>
					</div>
				</div>
				<div class="flex flex-col w-1/3 gap-2 text-xs">
					<div class="flex w-full gap-2">
						<div>
							{$_('office.status.open')}:
							<span class="text-sm font-bold"
								>{o.schedule[0] < 10
									? '0' + o.schedule[0]
									: o.schedule[0]}:00</span
							>
						</div>
						<div>
							{$_('office.status.close')}:
							<span class="text-sm font-bold"
								>{o.schedule[1]}:00</span
							>
						</div>
					</div>
					<div>
						{$_('office.status.local_time')}:
						<span class="text-sm font-bold">
							{dayjs()
								.utcOffset(o.utc)
								.format('h:mm a, MMMM D YYYY ')}
						</span>
					</div>
					<div>
						{$_('office.status.status')}:
						{#if open}
							<span class="text-sm font-bold text-emerald-700"
								>{$_('office.status.open')}</span
							>
						{:else}
							<span class="text-sm font-bold text-rose-700"
								>{$_('office.status.closed')}</span
							>
						{/if}
					</div>
				</div>
			</div>
		</Modal>
	{/each}
</div>
<Tooltip type="light">{$_('office.status.tooltip')}</Tooltip>
