<script>
	import { _ } from '$language/i18n';
	import { onMount } from 'svelte';
	import enhance from 'svelte-captcha-enhance';
	export let handle_form = () => {};

	let verified = false,
		checking = false,
		captcha_result = null,
		captcha_button;

	onMount(() => {
		// captcha_button.click();
	});
</script>

<svelte:head>
	<script
		src="https://www.google.com/recaptcha/api.js?render=6Le0s04qAAAAADVEPN0CSl6HENAgT7z3DU-40Ieu"
		async
		defer
	></script>
</svelte:head>

<form
	method="post"
	on:submit|preventDefault={(e) => {}}
	use:enhance={{
		type: 'recaptcha',
		sitekey: '6Le0s04qAAAAADVEPN0CSl6HENAgT7z3DU-40Ieu',
		submit:
			({ formData }) =>
			({ result }) => {
				setTimeout(() => {
					if (result.type == 'success') {
						handle_form();
						checking = false;
						verified = true;
					}
					captcha_result = result.type;
				}, 1000);
			},
	}}
>
	<button
		class="group min-h-12 rounded border {verified &&
		captcha_result == 'success'
			? 'border-0 bg-transparent duration-0'
			: 'border-slate-200 bg-slate-50'}  px-5 text-sm duration-500 hover:border-custom-main hover:border-opacity-30"
		bind:this={captcha_button}
		on:click={(e) => {
			if (verified && captcha_result == 'success') {
				e.preventDefault();
				return;
			}
			checking = true;
		}}
	>
		{#if checking}
			<span class="flex items-center gap-2">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					class="w-6 text-custom-main"
					><path
						fill="none"
						stroke="currentColor"
						stroke-dasharray="16"
						stroke-dashoffset="16"
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M12 3c4.97 0 9 4.03 9 9"
						><animate
							fill="freeze"
							attributeName="stroke-dashoffset"
							dur="0.2s"
							values="16;0"
						/><animateTransform
							attributeName="transform"
							dur="1.5s"
							repeatCount="indefinite"
							type="rotate"
							values="0 12 12;360 12 12"
						/></path
					></svg
				>
				{$_('captcha.checking')}
			</span>
		{:else if verified && captcha_result == 'success'}
			<span class="flex items-center gap-2">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="w-6 text-custom-success"
					viewBox="0 0 24 24"
					><path
						fill="currentColor"
						d="M21 7L9 19l-5.5-5.5l1.41-1.41L9 16.17L19.59 5.59z"
					/></svg
				>
				{$_('captcha.verified')}
			</span>
		{:else if verified && captcha_result != 'success'}
			<span class="flex items-center gap-2">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="w-6 text-custom-error"
					viewBox="0 0 24 24"
					><path
						fill="currentColor"
						d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12z"
					/></svg
				>
				Failed, try again
			</span>
		{:else}
			<span class="flex items-center gap-2">
				<div
					class="h-6 w-6 rounded border bg-white duration-300 group-hover:border-custom-main"
				></div>
				{$_('captcha.message')}
			</span>
		{/if}
	</button>
</form>
<!-- <button
	class="g-recaptcha"
	data-sitekey="6Le0s04qAAAAADVEPN0CSl6HENAgT7z3DU-40Ieu"
	data-callback="onSubmit"
	data-action="submit">Submit</button
> -->
