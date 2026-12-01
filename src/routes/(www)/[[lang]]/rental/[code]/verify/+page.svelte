<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import Steps from '$components/design/modules/steps.svelte';
	import { _ } from '$language/i18n';
	import { options_get } from '$lib/store/options';
	import { rental } from '$lib/store/rental';
	import relativeTime from 'dayjs/plugin/relativeTime';
	import { Checkbox } from 'flowbite-svelte';
	import { onMount } from 'svelte';
	import InfoPersonal from './info_personal.svelte';
	import InfoRental from './info_rental.svelte';
	import Recaptcha from './recaptcha.svelte';

	import { dev } from '$app/environment';
	import { discounts } from '$lib';
	import dayjs from 'dayjs';
	import Input from '../../../../../../components/framework/form/input.svelte';
	dayjs.extend(relativeTime);

	let rental_c = false,
		personal_c = false,
		confirm = false,
		captcha_c = false;

	// throw redirect('300', $page.url.href.replace('/verify', '/personal'));
	onMount(() => {
		if (!$rental.data) {
			$rental.steps[0] = 'pending';
			goto($page.url.href.replace('/verify', '/personal'));
		}

		gtag('event', 'begin_checkout', {
			currency: $rental.locale.currency,
			value: $rental.data?.rates.value * $rental.trip_length,
			items: [
				{
					item_id: $page.params.code,
					item_name: $page.params.code,
				},
			],
		});

		$rental.steps[2] = 'active';
		$rental.disabled = true;

		let _age = dayjs().diff(dayjs($rental.personal.birthdate), 'y');
		$rental.personal.age = _age;
		$rental.age = _age;

		if (dev) console.log('/verify', $rental);
	});

	const scroll_top = (a, b, c) => {
		if (!a || !b) {
			$rental.steps[2] = 'active';
			confirm = false;
			return null;
		}

		if (options_get('security.recapcha_form') && !c) {
			$rental.steps[2] = 'active';
			confirm = false;
			return null;
		}

		$rental.steps[2] = 'complete';
		confirm = true;
		window.scrollTo({ top: 320, left: 0, behavior: 'smooth' });
	};

	$: scroll_top(rental_c, personal_c, captcha_c);
</script>

<Steps code={$page.params.code} />

<div class="flex flex-col justify-between gap-5 px-5 py-2 sm:mx-5 sm:my-2">
	<div class="flex flex-col w-full gap-5 mx-auto mt-5 xl:flex-row max-w-7xl">
		<div
			class="group flex h-full w-full flex-col justify-between gap-2 overflow-hidden rounded-lg border {rental_c
				? 'bg-gradient-to-t from-emerald-100 to-transparent to-20%'
				: ''} text-sm"
		>
			<div>
				<div
					class="flex items-center justify-center w-full py-2 text-xl text-white duration-500 bg-custom-main bg-opacity-90 group-hover:bg-opacity-100"
				>
					{@html $_('rental.verify.rental_overview')}
				</div>
				<InfoRental />
			</div>
			<div
				class="mt-5 flex w-full justify-center border-t px-2 pb-3 pt-3 {rental_c
					? ''
					: 'bg-custom-main bg-opacity-20'}"
			>
				<Checkbox
					class="cursor-pointer text-xs font-bold !text-black accent-custom-main"
					on:change={(e) => {
						rental_c = e.target.checked;
					}}
				>
					{@html $_('rental.verify.rental_confirm')}
				</Checkbox>
			</div>
		</div>
		<div
			class="group flex w-full flex-col justify-between gap-2 overflow-hidden rounded-lg border {personal_c
				? 'bg-gradient-to-t from-emerald-100 to-transparent to-20%'
				: ''} text-sm"
		>
			<div>
				<div
					class="flex items-center justify-center w-full py-2 text-xl text-white duration-500 bg-custom-main bg-opacity-90 group-hover:bg-opacity-100"
				>
					{@html $_('rental.verify.personal_overview')}
				</div>
				<InfoPersonal />
			</div>
			<div
				class="mt-5 flex w-full justify-center px-2 border-t {personal_c
					? ''
					: 'bg-custom-main bg-opacity-20'} pb-3 pt-3"
			>
				<Checkbox
					class="cursor-pointer text-xs font-bold !text-black accent-custom-main"
					on:change={(e) => {
						personal_c = e.target.checked;
					}}
				>
					{@html $_('rental.verify.personal_confirm')}
				</Checkbox>
			</div>
		</div>
	</div>

	<div class="flex justify-center">
		{#if $rental.discount}
			<div
				class="flex justify-center w-full gap-1 py-1 text-sm border rounded bg-custom-success/20 text-custom-success border-custom-success"
			>
				{@html $_(`general.promo.discount_pre`)}
				<strong>{$rental.discount_percent}%</strong>
				{@html $_(`general.promo.discount_post`)}
				<strong class="uppercase">{$rental.discount_promo}</strong>.
			</div>
		{:else}
			<div
				class="flex w-full max-w-2xl p-5 border border-custom-success rounded-xl"
			>
				<Input
					value={$rental.discount}
					label={$_('general.promo.label')}
					change={(e) => {
						let _d = discounts.filter(
							(obj) =>
								obj.code.toLowerCase() ==
								e.target.value.toLowerCase()
						)[0];

						console.log(_d, e.target.value);
						if (!_d) return null;

						$rental.discount = _d.value;
						$rental.discount_percent = _d.real_value;
						$rental.discount_promo = _d.code;
					}}
				/>
			</div>
		{/if}
	</div>
	<div class="flex justify-center">
		{#if options_get('security.recapcha_form')}
			<Recaptcha
				handle_form={() => {
					setTimeout(() => {
						captcha_c = true;
					}, 500);
				}}
			/>
		{/if}
	</div>
</div>

<div
	class="mx-10 mb-5 mt-5 sm:mt-0 rounded-xl border border-custom-main p-5 text-sm text-gray-500 shadow-xl [&>a]:text-custom-main [&>a]:font-bold hover:[&>a]:underline [&>a]:capitalize"
>
	<div class="text-base font-bold text-custom-main">
		{@html $_('rental.verify.on_request')}
	</div>
	<div>{@html $_('rental.verify.on_request_info')}</div>
</div>

<div
	class="flex flex-col gap-1 p-5 mx-10 text-sm text-gray-500 border shadow-xl rounded-xl"
>
	<div class="text-base font-bold text-custom-main">
		{@html $_('rental.verify.important')}
	</div>

	<div>
		{@html $_('rental.verify.prepaid_info')}
	</div>
	<div class="[&>a]:text-custom-main [&>a]:font-bold hover:[&>a]:underline">
		{@html $_('rental.verify.confirm_text')}
	</div>
	<!-- <ul class="flex flex-col gap-2 mx-10 my-5 list-disc">
		<li>
			{@html $_('rental.verify.prepaid_text_1')}
		</li>
		<li>
			{@html $_('rental.verify.prepaid_text_2')}
		</li>
		<li>
			{@html $_('rental.verify.prepaid_text_3')}
		</li>
	</ul> -->

	<hr class="" />
	<div class="flex w-full my-3">
		<Checkbox
			class="gap-2 text-sm !text-gray-600"
			on:change={(e) => {
				if (e.target.checked)
					$rental.newsletter.email = $rental.personal.email;
				else $rental.newsletter.email = null;
			}}
		>
			{@html $_('rental.verify.newsletter_sign')}
		</Checkbox>
	</div>
	<!-- <hr class="mb-5" /> -->
</div>

<!-- <div
	class="flex items-center justify-end w-full px-2 py-2 my-5 text-xs border-t border-b bg-custom-main bg-opacity-5"
>
	<div class="flex items-center justify-end w-full mx-10 text-sm">
		<div class="flex items-center">
			<button
				disabled={!confirm}
				on:click={goto('/rental/' + $page.params.code + '/confirm')}
				class="flex flex-col items-center px-10 pt-2 pb-1 ml-2 text-xl text-white rounded-lg min-w-52 bg-custom-main disabled:animate-pulse disabled:bg-gray-300"
			>
				<span class="-mb-3 -mt-2 text-[12px] text-white text-opacity-80"
					>Continue to</span
				>
				Confirm
			</button>
		</div>
	</div>
</div> -->

<div class="my-10 sm:mb-10">
	<Steps code={$page.params.code} bottom={true} />
</div>
