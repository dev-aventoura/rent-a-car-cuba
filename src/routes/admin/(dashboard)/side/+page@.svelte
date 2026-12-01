<script>
	import Icon from '@iconify/svelte';
	import '../../../../app.css';

	let menu = [
		{
			text: 'Main',
			link: '',
			sub: [
				{
					text: 'Dashboard',
					link: 'asd',
					icon: 'mdi:home',
					active: false,
				},
				{
					text: 'Reports',
					link: 'asd',
					icon: 'mdi:grid',
					active: false,
				},
				{ text: 'Data', link: 'asd', icon: 'mdi:data', active: true },
				{ text: 'Info', link: 'asd', icon: 'mdi:info', active: false },
			],
			icon: 'mdi:view-dashboard',
			isOpen: true,
			active: true,
		},
		{
			text: 'Database',
			link: '',
			sub: '',
			icon: 'mdi:database',
			isOpen: false,
		},
		{
			text: 'Website',
			link: '',
			sub: '',
			icon: 'mdi:world',
			isOpen: false,
		},
	];
</script>

<div
	class="fixed left-0 flex h-screen min-w-52 overflow-hidden bg-gray-800 px-2 py-5 pe-3 text-white duration-300"
>
	<div class="flex w-full flex-col">
		{#each menu as m, i}
			{@const m_open = m.active ? true : m.isOpen}
			<div class="flex w-full flex-col">
				<a
					href={m.link}
					on:click|preventDefault={() => {
						m.isOpen ^= true;
					}}
					class="text-sn flex w-full items-center justify-between rounded-lg p-1 px-2 text-sm text-gray-500 duration-300 hover:bg-gray-700 hover:text-white"
				>
					<div class="flex items-center gap-2">
						<Icon icon={m.icon} class="text-3xl" />
						{m.text}
					</div>

					<Icon
						icon="mdi:chevron-down"
						class="{m.isOpen
							? '-rotate-90'
							: 'rotate-0'} duration-500 text-xl"
					/>
				</a>
				<div
					style="height: {m.isOpen ? 33 * m.sub.length : '0'}px"
					class="relative flex flex-col gap-1 overflow-hidden pl-7 text-sm duration-500"
				>
					<div
						class="absolute left-5 h-[85%] border-l border-dashed border-gray-600"
					></div>
					{#each m.sub as s}
						<a
							href={s.link}
							class="relative flex items-center gap-2 rounded px-1 py-1 pe-2 text-gray-500 hover:bg-gray-700 hover:text-white"
						>
							<span
								class="order-dashed absolute -left-[6px] h-1 w-2 border-b border-gray-600"
							></span>
							<Icon icon={s.icon} class="text-xl" />
							{s.text}
						</a>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>
