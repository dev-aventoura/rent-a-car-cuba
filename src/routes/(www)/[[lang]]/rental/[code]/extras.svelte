<script>
	import { _ } from '$language/i18n';
	import { calculate_price } from '$lib';
	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';
	import { fade } from 'svelte/transition';

	const extras_add = () => {
		let _price = 0;
		$rental.extras.forEach((e) => {
			if (e.active && e.code != 'Ai') {
				if (e.amount <= 0) e.amount = 0;
				if (e.daily)
					_price += e.cost * ($rental.trip_length * e.amount);
				else _price += e.cost * e.amount;
			}
		});
		$rental.extras_price = _price;
	};

	const icon_for = (code) => {
		if (code == 'Ro') return 'mdi:road-variant';
		if (code == 'Ad') return 'mdi:account-tie';
		if (code == 'En') return 'mdi:door';
		return 'mdi:puzzle-outline';
	};
</script>

<ul class="flex flex-col gap-3 py-3 sm:px-2">
	{#each $rental.extras as e, i}
		{#if !e.hidden}
			{@const cost = e.daily
				? e.cost * e.amount * $rental.trip_length
				: e.cost * e.amount}
			<li
				class="group relative rounded-lg border bg-white transition-all duration-300 hover:shadow-md
                {e.active ? 'border-custom-main/40' : 'border-slate-200'}"
			>
				<div class="flex items-center justify-between gap-3 px-3 py-3">
					<div class="flex items-center gap-3">
						<span
							class="flex h-9 w-9 items-center justify-center rounded-lg
                            {e.active
								? 'bg-custom-main/10 text-custom-main'
								: 'bg-slate-100 text-slate-500'}"
						>
							<Icon icon={icon_for(e.code)} class="text-lg" />
						</span>
						<div class="flex flex-col">
							<span
								class="text-sm font-semibold
                                {e.active
									? 'text-custom-main'
									: 'text-slate-700'}"
							>
								{e.title}
								{#if e.daily}
									<span
										class="text-[11px] font-normal text-slate-400"
									>
										· {$rental.trip_length}
										{@html $_('global.days')}
									</span>
								{/if}
							</span>
							{#if e.description}
								<span
									class="line-clamp-1 text-[11px] text-slate-400"
									>{e.description}</span
								>
							{/if}
						</div>
					</div>

					<div class="flex items-center gap-3">
						<div class="flex flex-col items-end text-xs">
							{#if e.cost == 0 || !e.cost}
								<span
									class="font-medium capitalize text-slate-400"
								>
									{@html $_('rental.item.free')}
								</span>
							{:else}
								{#if e.daily}
									<span class="text-[10px] text-slate-400">
										<span class="text-custom-main"
											>{@html $rental.data.rates
												.symbol}{e.cost}</span
										>
										{@html $_(
											'rental.listings.per_day_simple',
										)}
									</span>
								{/if}
								<span class="font-bold text-slate-700">
									{@html $rental.data.rates
										.symbol}{calculate_price(cost)}
								</span>
							{/if}
						</div>

						<!-- Toggle -->
						<button
							on:click={() => {
								if (e.active && e.max == 1) e.active = false;
								else if (e.active && e.max !== 1) return;
								else e.active = true;
								extras_add();
							}}
							class="relative flex h-7 items-center rounded-full px-1 transition-colors duration-300
                            {e.active ? 'bg-custom-main' : 'bg-slate-300'}"
							style="min-width: {e.active && e.max !== 1
								? '4.5rem'
								: '3.5rem'}"
						>
							{#if e.active && e.max !== 1}
								<button
									on:click|stopPropagation={() => {
										if (e.amount <= 1) e.active = false;
										if (e.active) e.amount--;
										extras_add();
									}}
									class="absolute left-0.5 flex h-6 w-6 items-center justify-center rounded-full text-lg font-bold text-white hover:bg-white/20"
									>−</button
								>

								<span
									class="mx-auto text-xs font-bold text-white"
									>{e.amount}</span
								>

								{#if e.amount < e.max}
									<button
										on:click|stopPropagation={() => {
											if (e.amount >= e.max) return;
											e.amount++;
											extras_add();
										}}
										class="absolute right-0.5 flex h-6 w-6 items-center justify-center rounded-full text-lg font-bold text-white hover:bg-white/20"
										>+</button
									>
								{/if}
							{:else}
								<span
									class="h-6 w-6 rounded-full bg-white shadow transition-transform duration-300
                                    {e.active
										? 'translate-x-6'
										: 'translate-x-0'}"
								></span>
							{/if}
						</button>
					</div>
				</div>

				{#if i == 0 && e.active}
					<form
						transition:fade={{ duration: 300 }}
						on:change={(r) => (e.destination = r.target.value)}
						class="flex flex-col gap-2 border-t border-slate-100 px-3 py-2 sm:flex-row sm:items-center sm:gap-3"
					>
						<span class="relative flex w-full items-center gap-2 3">
							<input
								name="road_map_deliver"
								class="peer ml-2 accent-custom-main"
								id="deliver_habana"
								type="radio"
								value="habana"
							/>
							<label
								for="deliver_habana"
								class="flex h-8 items-center rounded-lg border px-3 text-xs transition-colors hover:border-custom-secondary peer-checked:border-custom-main peer-checked:bg-custom-main/5"
							>
								{$_('extras.deliver.office')} ({$_(
									'static.about.office_havana',
								)})
							</label>
						</span>
						<span class="relative flex w-full items-center gap-2">
							<input
								name="road_map_deliver"
								class="peer ml-2 accent-custom-main"
								id="deliver_home"
								type="radio"
								value="home"
								checked
							/>
							<label
								for="deliver_home"
								class="flex h-8 items-center rounded-lg border px-3 text-xs transition-colors hover:border-custom-secondary peer-checked:border-custom-main peer-checked:bg-custom-main/5"
							>
								{$_('extras.deliver.home')}
							</label>
						</span>
					</form>
				{/if}
			</li>
		{/if}
	{/each}
</ul>
