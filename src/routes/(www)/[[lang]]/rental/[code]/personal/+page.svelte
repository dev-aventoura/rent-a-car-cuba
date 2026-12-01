<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import SigninBanner from '$components/design/modules/signin_banner.svelte';
	import Steps from '$components/design/modules/steps.svelte';
	import { _, locale } from '$language/i18n';
	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import SideInfo from '../side_info.svelte';
	import PaymentForm from './payment_form.svelte';
	import PersonalForm from './personal_form.svelte';

	export let data;

	let entry_text = '',
		info = [];
	let sections = { travel: true };

	onMount(async () => {
		if (!$rental.data) {
			$rental.steps[0] = 'pending';
			goto($page.url.href.replace('/personal', ''));
		}

		gtag('event', 'add_to_cart', {
			currency: $rental.locale.currency,
			value: $rental.data?.rates.value * $rental.trip_length,
			items: [
				{
					item_id: $page.params.code,
					item_name: $page.params.code,
				},
			],
		});

		const { data: info_list, error } = await data.supabase
			.from('website_info')
			.select()
			.eq('public', false)
			.eq('title', 'entry_info')
			.order('id', { ascending: false });

		info = info_list;

		locale.subscribe((_var) => {
			if (info.length > 0) {
				entry_text = info.filter((obj) => obj.language === $locale)[0]
					.content;
			}
		});
		// console.log(entry_text, info_list, $locale);
	});
</script>

<Steps code={$page.params.code} />

<div
	class="flex flex-col justify-between gap-5 px-5 py-2 sm:mx-5 sm:my-2 sm:flex-row"
>
	<div class="flex flex-col gap-5 pt-5 sm:w-4/6">
		<div class="flex flex-col w-full gap-2 pb-3 text-sm border rounded-lg">
			<div
				class="px-5 py-2 text-xl text-white rounded-t-lg bg-custom-main"
			>
				{@html $_('global.sections.personal_details')}
			</div>
			<PersonalForm />
		</div>
		<SigninBanner />
		<div
			class="flex-col hidden w-full gap-2 pb-3 text-sm border rounded-lg"
		>
			<div
				class="px-5 py-2 text-xl text-white rounded-t-lg bg-custom-main"
			>
				{@html $_('global.sections.payment_details')}
			</div>
			<PaymentForm />
		</div>
		<div
			class="relative flex flex-col w-full py-5 text-sm border rounded-lg"
		>
			<div
				class="absolute top-0 flex w-[95%] -translate-y-1/2 items-center justify-between"
			>
				<span
					class="ml-3 sm:text-xl font-bold px-1 bg-white {sections.travel
						? ''
						: 'animate-pulse'}"
				>
					{@html $_('global.sections.travel_requirements')}</span
				>

				<button
					on:click={() => {
						sections.travel ^= true;
					}}
				>
					<Icon
						icon="mdi:chevron-down"
						class="{sections.travel
							? ''
							: '-rotate-90'} text-2xl duration-300 bg-white rounded-full"
					/>
				</button>
			</div>

			<div
				class="{sections.travel
					? ''
					: 'hidden'} mx-5 mt-2 mb-5 max-h-[50vh] overflow-y-auto rounded-l-xl border border-custom-main px-5 sm:p-5 shadow [&>strong]:mt-2 [&>strong]:ml-3 [&>strong]:block [&>a]:text-custom-main [&>a]:font-bold [&>hr]:my-3"
			>
				{@html entry_text}
			</div>
		</div>
	</div>
	<div class="flex flex-col sm:w-2/6">
		<div class="flex flex-col gap-5 pt-5">
			{#if $rental.data}
				<SideInfo car={true} />
			{/if}
		</div>
	</div>
</div>

<div class="mb-10 -mt-5">
	<Steps code={$page.params.code} bottom={true} />
</div>
