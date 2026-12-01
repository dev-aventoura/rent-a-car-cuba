<script>
	import Input from '$components/framework/form/input.svelte';
	import Icon from '@iconify/svelte';
	import { getCreditCardNameByNumber, isValid } from 'creditcard.js';

	let card_type = null;
</script>

<div class="flex flex-col justify-center w-full gap-5 p-3 mt-2">
	<div class="flex items-center gap-2 px-5">
		<Icon icon="mdi:shield-lock" class="text-3xl text-custom-accent" />
		All credit card information is transmitted fully encrypted and protected
	</div>

	<form action="https://localhost/">
		<div
			class="flex flex-col p-5 border rounded-t-lg shadow-xl border-custom-error bg-custom-error bg-opacity-5"
		>
			<div class="flex items-center justify-between w-full p-2 pl-5">
				Credit card <span class="flex items-center gap-2">
					<Icon
						icon="logos:mastercard"
						class="h-8 w-16 rounded-lg border  p-1 {card_type ===
						'Mastercard'
							? ' border-custom-accent'
							: ' saturate-0'}"
					/>
					<Icon
						icon="logos:visa"
						class="h-8 w-16 rounded-lg border p-1 {card_type ===
						'Visa'
							? ' border-custom-accent'
							: ' saturate-0'}"
					/>
					<Icon
						icon="logos:discover"
						class="h-8 w-16 rounded-lg border p-1 {card_type ===
						'Discover'
							? ' border-custom-accent'
							: ' saturate-0'}"
					/>
				</span>
			</div>
			<div class="flex flex-col gap-5 my-2">
				<div>
					<Input
						label="Card Number"
						icon="mdi:credit-card"
						height="h-12"
						required={false}
						change={(e) => {
							if (!isValid(e.target.value)) {
								card_type = null;
								e.target.setCustomValidity('Invalid field.');
							} else {
								card_type = getCreditCardNameByNumber(
									e.target.value
								);
								e.target.setCustomValidity('');
							}
						}}
					/>
				</div>
				<div class="flex gap-2">
					<Input label="First Name" height="h-12" />
					<Input label="Last Name" height="h-12" />
				</div>

				<div class="relative flex gap-2">
					<label
						for="misc"
						class="absolute mb-1 ml-3 -translate-y-[45%] rounded-full bg-gradient-to-t from-transparent to-white to-70% px-1 text-xs text-custom-accent"
						>Expiration date
					</label>
					<div
						class="flex w-1/2 overflow-hidden rounded-lg border focus-within:border-custom-accent [&>select]:w-full px-10 bg-white"
					>
						<select
							placeholder="Month"
							class="flex justify-center h-12 pl-5"
						>
							<option selected disabled>Month</option>
							{#each Array(12) as a, i}
								<option>
									{i + 1 < 10 ? '0' + (i + 1) : i + 1}
								</option>
							{/each}
						</select>
						<select class="flex justify-center pl-5">
							<option selected disabled>Year</option>
							{#each Array(11) as a, i}
								{@const year = new Date().getFullYear()}
								<option>{year + i}</option>
							{/each}
						</select>
					</div>

					<div class="flex items-center w-1/2 gap-2">
						<Input label="Security Code" height="h-12" />
						<!-- <Icon
							icon="mdi:credit-card-lock"
							class="text-3xl text-custom-accent"
						/> -->
						<svg
							viewBox="0 0 65 30"
							width="60px"
							class="svglogo__Svg-sc-1n513gp-0 eenmK"
							role="img"
							><path
								fill="#ccc"
								d="M41 2a2 2 0 0 0-2-2H2a2 2 0 0 0-2 2v26c0 1.1.9 2 2 2h37a2 2 0 0 0 2-2V2Z"
							></path><path fill="#000" d="M0 4h41v5.5H0z"
							></path><path fill="#f4f4f4" d="M3 12.25h25v5.5H3z"
							></path><path
								fill="#ccc"
								d="m30 15.22 6.74-3.55a14.11 14.11 0 0 1 3.52-6.5 13.45 13.45 0 0 1 19.37-.22c5.4 5.43 5.5 14.33.21 19.89a13.45 13.45 0 0 1-19.37.21 14.05 14.05 0 0 1-3.45-5.73L30 15.22Z"
							></path><path
								fill="#f4f4f4"
								d="M38.78 23a14.04 14.04 0 0 1-1.76-3.68L30 15.22l6.74-3.55A14.1 14.1 0 0 1 38.8 7h22.53a14.39 14.39 0 0 1 0 16H38.78Z"
							></path><path
								fill="#c10013"
								d="m42.72 12.5-1.53.8c-.16.08-.16.08-.22.08-.05 0-.1-.04-.19-.2l-.38-.61c-.07-.11-.09-.16-.09-.21 0-.06.05-.1.18-.2l2.76-1.85h1.03c.25 0 .3.04.3.3v7.77h1.05c.28 0 .3.03.3.3v.71c0 .27-.02.3-.3.3h-4.3c-.27 0-.31-.05-.31-.3v-.71c0-.25.04-.3.3-.3h1.4V12.5Zm9.9 2.6c-.42.46-.46.47-1.82 1.51-.72.55-.97.97-.99 1.55h3.25c.25 0 .3.04.3.28v.96c0 .25-.05.29-.3.29h-5c-.14 0-.2-.06-.2-.2v-.1c0-1.14.1-1.66.44-2.27.4-.73.75-1.05 2.22-2.18.95-.7 1.25-1.2 1.25-1.96 0-.74-.42-1.15-1.14-1.15-.68 0-1.03.3-1.4 1.16-.06.14-.13.2-.2.2a.62.62 0 0 1-.16-.02l-.9-.33c-.1-.04-.16-.1-.16-.2a2.87 2.87 0 0 1 2.99-2.32c1.67 0 2.64.95 2.64 2.6 0 .88-.27 1.59-.82 2.19m6.43 3.87c-.6.5-1.24.7-2.13.7-.73 0-1.51-.14-2.16-.43-.3-.14-.38-.2-.38-.3 0-.04 0-.07.02-.13l.27-.96a.16.16 0 0 1 .15-.12.3.3 0 0 1 .13.04c.73.35 1.26.5 1.83.5.95 0 1.49-.53 1.49-1.43 0-.92-.53-1.34-1.7-1.34h-.4c-.24 0-.28-.04-.28-.28v-.88c0-.24.04-.28.28-.28h.43c.49 0 .77-.06.98-.22.3-.22.47-.62.47-1.03 0-.67-.44-1.1-1.1-1.1-.45 0-.82.2-1.2.67-.09.1-.14.14-.18.14-.04 0-.08-.03-.12-.06l-.74-.66c-.04-.04-.07-.08-.07-.14 0-.09.1-.24.28-.45a2.8 2.8 0 0 1 2.13-.9c1.58 0 2.64.95 2.64 2.37 0 .96-.39 1.56-1.27 1.98 1.04.34 1.58 1.11 1.58 2.27 0 .85-.3 1.5-.95 2.04"
							></path><path
								fill="none"
								stroke="#777"
								d="m30 15.22 6.74-3.55a14.11 14.11 0 0 1 3.52-6.5 13.45 13.45 0 0 1 19.37-.22c5.4 5.43 5.5 14.33.21 19.89a13.45 13.45 0 0 1-19.37.21 14.05 14.05 0 0 1-3.45-5.73L30 15.22Z"
							></path></svg
						>
					</div>
				</div>
			</div>
		</div>
	</form>

	<div
		class="flex flex-col gap-4 px-5 py-2 border rounded-lg border-custom-accent bg-custom-accent bg-opacity-20"
	>
		<div class="flex items-center gap-5 font-bold">
			<Icon
				icon="mdi:lightbulb-on-90"
				class="text-3xl text-custom-accent"
			/>
			New payment directive with two-factor authentication (PSD2)
		</div>
		<p class="text-xs text-slate-700">
			In the next step, your credit card company may ask you to enter an
			individual code. This is usually sent to your mobile phone or TAN
			device. This two-factor authentication according to the new payment
			directive PSD2 ensures even greater security for cashless payments.
		</p>
	</div>
</div>
