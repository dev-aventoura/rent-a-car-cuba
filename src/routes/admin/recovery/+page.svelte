<script>
	import { goto } from '$app/navigation';
	import '@fontsource/roboto';

	import '$root/app.css';
	import { onMount } from 'svelte';
	// import * as cfg from '../config/global.js';

	export let data;
	export let form;

	let password,
		c_password,
		validation = true,
		validation_msg = '* Passwords does not match';

	function validatePassword(e) {
		validation = true;
		if (password.value != c_password.value) {
			validation_msg = '* Passwords does not match';
			validation = false;
			e.preventDefault();
			return false;
		}

		if (password.value.length <= 6) {
			validation_msg = '* Passwords must be 6 or more characters';
			validation = false;
			e.preventDefault();
			return false;
		}
		console.log(password.value, c_password.value);
		return true;
	}

	onMount(() => {
		if ((form && form.success === true) || (!data?.token && !form)) {
			setTimeout(() => {
				goto('/admin');
			}, 3000);
		}
	});
</script>

<form
	method="POST"
	action="?/new_password"
	on:submit={(e) => {
		validatePassword(e);
	}}
>
	<div class="h-screen">
		<div
			class="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8"
		>
			<div
				class="flex flex-col items-center justify-center sm:mx-auto sm:w-full sm:max-w-md"
			>
				<div
					class="flex flex-col items-center justify-center sm:mx-auto sm:w-full sm:max-w-md"
				>
					<h2 class="text-xs font-bold tracking-tight text-gray-900">
						Admin for
					</h2>
					<h2 class="text-5xl font-bold tracking-tight text-gray-900">
						Rent-a-car-Cuba
					</h2>
					<h2 class="text-base tracking-tight text-gray-900">
						by avenTOURa
					</h2>
				</div>
			</div>

			<div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
				<div class="bg-white px-4 py-8 shadow sm:rounded-lg sm:px-10">
					<fieldset
						disabled={!data?.token ? 'disabled' : ''}
						class="space-y-6"
					>
						<div>
							<input
								type="text"
								name="username"
								value=""
								autocomplete="username"
								hidden
							/>
							<label
								for="email"
								class="block text-xs font-medium text-gray-700"
								>New password</label
							>
							<div class="mt-1">
								<input
									bind:this={password}
									type="password"
									name="password"
									id="password"
									autocomplete="new-password"
									required
									class="block w-full appearance-none rounded-md {!validation
										? 'ring-2 ring-red-500'
										: ''} border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
								/>
							</div>
						</div>

						<div>
							<label
								for="password"
								class="flex text-sm font-medium text-gray-700"
							>
								<span class="flex min-w-max text-xs"
									>Confirm password</span
								>
								{#if !validation}
									<span
										class="mt-2 flex w-full justify-end text-xs text-red-500"
									>
										{validation_msg}
									</span>
								{/if}
							</label>
							<div class="mt-1">
								<input
									bind:this={c_password}
									type="password"
									name="confirm_password"
									id="confirm_password"
									autocomplete="new-password"
									required
									class="block w-full appearance-none rounded-md {!validation
										? 'ring-2 ring-red-500'
										: ''} border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
								/>
							</div>
						</div>

						<div>
							<button
								type="submit"
								class="flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-slate-500"
								>Entrar</button
							>
						</div>
						<div
							class="flex w-full flex-col items-center justify-center text-sm"
						>
							{#if form && form.success === true}
								<p class="text-indigo-500">
									Your password was changed.
								</p>
								<p class="text-xs text-slate-400">
									Redirecting in 3 seconds...
								</p>
							{/if}

							{#if form && form.success === false}
								<p>Could not change password.</p>
							{/if}

							{#if !data?.token && !form}
								<p class="text-red-500">
									Your session is invalid or has expired.
								</p>
								<p class="text-xs text-slate-400">
									Redirecting in 3 seconds...
								</p>
							{/if}
						</div>
					</fieldset>
				</div>
				<div
					class="mt-4 flex w-full flex-col items-center justify-center text-sm text-slate-500"
				>
					<span>Copyright 2023 @ Aventoura Inc.</span>
				</div>
			</div>
		</div>
	</div>
</form>
