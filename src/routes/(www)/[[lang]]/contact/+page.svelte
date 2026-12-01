<script>
	import { _ } from '$language/i18n';
	// import nodemailer from 'nodemailer';

	export let data;

	let sent = false,
		_error = null;

	let dataForm = {
		enabled: false,
		name: '',
		surname: '',
		email: '',
		phone: '',
		comments: '',
	};

	const handleFormSent = async (_data) => {
		_data.name = _data.name + ' ' + _data.surname;
		delete _data.enabled;
		delete _data.surname;

		const { error } = await data.supabase
			.from('contact_list')
			.insert(_data);

		await fetch('/api/contact', {
			method: 'POST',
			body: JSON.stringify({ info: _data }),
		});

		console.log('Sending contact email');

		if (await error) {
			_error = error.message;
			return false;
		} else return true;
	};
</script>

{#if !sent}
	<div class="px-6 py-10 bg-white isolate lg:px-8">
		<div
			class="absolute inset-x-0 top-[-10rem] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[-20rem]"
		>
			<div
				class="relative left-1/2 -z-10 aspect-[1155/678] w-[36.125rem] max-w-none -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-40rem)] sm:w-[72.1875rem]"
				style="clip-path: polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)"
			></div>
		</div>
		<div class="max-w-2xl mx-auto text-center">
			<h2
				class="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
			>
				{@html $_('contact.title')}
			</h2>
			<p class="mt-2 text-lg leading-8 text-gray-600">
				{@html $_('contact.sub_title')}
			</p>
		</div>

		<form
			method="POST"
			on:submit|preventDefault={async () => {
				let _res = await handleFormSent(dataForm);
				sent = _res;
			}}
			class="max-w-xl mx-auto mt-16 sm:mt-20"
		>
			<div class="grid grid-cols-1 mb-10 gap-x-8 gap-y-6 sm:grid-cols-2">
				<div>
					<label
						for="first-name"
						class="block text-sm font-semibold leading-6 text-gray-900"
						>{@html $_('personal.forms.name')}</label
					>
					<div class="mt-2.5">
						<input
							type="text"
							name="first-name"
							id="first-name"
							required={true}
							autocomplete="given-name"
							bind:value={dataForm.name}
							class="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 invalid:ring-rose-500 focus:ring-2 focus:ring-inset focus:ring-custom-main sm:text-sm sm:leading-6"
						/>
					</div>
				</div>
				<div>
					<label
						for="surname"
						class="block text-sm font-semibold leading-6 text-gray-900"
						>{@html $_('personal.forms.surname')}</label
					>
					<div class="mt-2.5">
						<input
							type="text"
							name="surname"
							id="surname"
							required={true}
							autocomplete="family-name"
							bind:value={dataForm.surname}
							class="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 invalid:ring-rose-500 focus:ring-2 focus:ring-inset focus:ring-custom-main sm:text-sm sm:leading-6"
						/>
					</div>
				</div>

				<div class="sm:col-span-2">
					<label
						for="email"
						class="block text-sm font-semibold leading-6 text-gray-900"
						>{@html $_('personal.forms.email')}</label
					>
					<div class="mt-2.5">
						<input
							type="email"
							name="email"
							id="email"
							required={true}
							autocomplete="email"
							bind:value={dataForm.email}
							class="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 invalid:ring-rose-500 focus:ring-2 focus:ring-inset focus:ring-custom-main sm:text-sm sm:leading-6"
						/>
					</div>
				</div>
				<div class="sm:col-span-2">
					<label
						for="phone-number"
						class="block text-sm font-semibold leading-6 text-gray-900"
						>{@html $_('personal.forms.phone')}</label
					>
					<div class="relative mt-2.5">
						<input
							type="tel"
							name="phone-number"
							id="phone-number"
							autocomplete="tel"
							bind:value={dataForm.phone}
							class="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-custom-main sm:text-sm sm:leading-6"
						/>
					</div>
				</div>
				<div class="sm:col-span-2">
					<label
						for="message"
						class="block text-sm font-semibold leading-6 text-gray-900"
						>{@html $_('personal.forms.comments')}</label
					>
					<div class="mt-2.5">
						<textarea
							name="comments"
							id="comments"
							rows="4"
							bind:value={dataForm.comments}
							class="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-custom-main sm:text-sm sm:leading-6"
						></textarea>
					</div>
				</div>
				<div class="flex gap-x-4 sm:col-span-2">
					<div class="flex items-center h-6">
						<button
							type="button"
							class="flex w-8 flex-none cursor-pointer rounded-full {dataForm.enabled
								? 'bg-custom-main'
								: 'bg-gray-200'} p-px ring-1 ring-inset ring-gray-900/5 transition-colors duration-200 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
							role="switch"
							aria-checked="false"
							aria-labelledby="switch-1-label"
							id="switch-1-label"
							on:click={() => {
								dataForm.enabled = !dataForm.enabled;
							}}
						>
							<span class="sr-only"
								>{@html $_('contact.agree')}</span
							>

							<span
								class="h-4 w-4 {dataForm.enabled
									? 'translate-x-3.5'
									: 'translate-x-0'} transform rounded-full bg-white shadow-sm ring-1 ring-gray-900/5 transition duration-200 ease-in-out"
							></span>
						</button>
					</div>
					<label
						class="text-sm leading-6 text-gray-600"
						for="switch-1-label"
					>
						{@html $_('contact.agree_text')}
					</label>
				</div>
			</div>
			{#if _error}
				<div class="mb-2 text-xs text-center text-rose-500">
					Error: {_error}
				</div>
			{/if}
			<div>
				<button
					type="submit"
					disabled={!dataForm.enabled}
					class="enabled:hover:bg-custom-main-dark block w-full rounded-md bg-custom-main px-3.5 py-2.5 text-center text-sm font-semibold text-white shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-main disabled:bg-slate-400"
					>{@html $_('contact.button')}</button
				>
			</div>
		</form>
	</div>
{:else}
	<div class="flex flex-col items-center justify-center w-full my-10">
		<div class="text-5xl font-bold">
			{@html $_('global.thank_you')}
		</div>
		<span class="mx-32 mt-20 text-xs text-center">
			{@html $_('rental.confirm.help_0')}
			<a
				class="font-bold text-custom-main hover:underline"
				href="tel:{$_('global.footer.phone')}"
			>
				{@html $_('global.footer.phone')}
			</a>. <br />
			{@html $_('rental.confirm.help_1')}
		</span>
	</div>
{/if}
