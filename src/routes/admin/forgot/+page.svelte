<script>
	import '@fontsource/roboto';

	import '$root/app.css';

	export let form;
</script>

<svelte:head>
	<title>Forgot Password</title>
</svelte:head>

<form method="POST" action="?/forgot_password" class="flex flex-col gap-2">
	<div class="h-screen">
		<div
			class="flex flex-col justify-center min-h-full py-12 sm:px-6 lg:px-8"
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

			<div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
				<div class="flex justify-center py-2 text-sm">
					Forgot the password?
				</div>
				<div class="px-4 py-8 bg-white shadow sm:rounded-lg sm:px-10">
					<div class="space-y-6" action="#" method="POST">
						<div>
							<label
								for="email"
								class="block text-xs font-medium text-gray-700"
								>We'll send a recovery link to</label
							>
							<div class="mt-1">
								<input
									id="email"
									name="email"
									type="email"
									autocomplete="email"
									required
									class="block w-full px-3 py-2 placeholder-gray-400 border border-gray-300 rounded-md shadow-sm appearance-none focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
								/>
							</div>
						</div>

						<div>
							<button
								type="submit"
								class="flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
								>Recover password</button
							>
						</div>
						<div class="flex justify-center w-full text-xs">
							{#if form && form.success === true}
								<p class="text-indigo-500">
									Check your email for the reset-password
									email from Rent-a-car-Cuba
								</p>
							{/if}
							{#if form && form.success === false}
								<p class="text-red-500">{form.message}</p>
							{/if}
						</div>
					</div>
				</div>
				<div
					class="flex flex-col items-center justify-center w-full mt-4 text-sm text-slate-500"
				>
					<span>Copyright 2025 @ Aventoura Inc.</span>
				</div>
			</div>
		</div>
	</div>
</form>
