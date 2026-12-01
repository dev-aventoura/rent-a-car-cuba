<script>
	import { site } from '$config/config';
	import '$root/app.css';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';
</script>

<svelte:head>
	<title>{site.site_title} - Register</title>
</svelte:head>

<section class="relative h-screen overflow-hidden bg-white">
	<div class="relative z-10 -m-8 h-full flex-wrap sm:flex">
		<div class="relative hidden w-full p-8 sm:flex md:w-1/2">
			<!-- <div
				class="absolute -z-10 flex h-full w-full bg-gradient-to-tr from-custom-accent to-transparent opacity-20"
			></div> -->
			<div class="container mx-auto px-4">
				<div class="flex flex-wrap">
					<div class="w-full">
						<div class="mx-auto pt-16 md:max-w-lg md:pb-32">
							<a class="mb-2 flex gap-2" href="/">
								<img
									src="/logo_24.webp"
									alt="Admin Logo"
									class="w-6 rounded opacity-100 duration-300 group-hover:opacity-0"
								/>
								<div class="flex items-center gap-1">
									<Icon
										icon="mdi:arrow-left-thin"
										class="text-2xl"
									/>
									Rent a car Cuba
								</div>
								<Tooltip type="light">Go to homepage</Tooltip>
							</a>

							<h2
								class="font-heading tracking-px-n mb-32 text-6xl font-bold leading-tight md:text-6xl"
							>
								Create an account & get started.
							</h2>
							<h3
								class="font-heading mb-9 text-xl font-bold leading-normal"
							>
								Why should you join us?
							</h3>
							<ul class="md:max-w-xs">
								<li class="mb-5 flex flex-wrap">
									<Icon
										icon="mdi:check-circle"
										class="mr-2 h-[26px] w-[25px] text-xl text-custom-accent"
									/>

									<span
										class="flex-1 font-medium leading-relaxed"
										>Obtain specials discounts, news and
										much more.</span
									>
								</li>
								<li class="mb-5 flex flex-wrap">
									<Icon
										icon="mdi:check-circle"
										class="mr-2 h-[26px] w-[25px] text-xl text-custom-accent"
									/>
									<span
										class="flex-1 font-medium leading-relaxed"
										>Keep track of all your records,
										documents and history.</span
									>
								</li>
								<li class="mb-5 flex flex-wrap">
									<Icon
										icon="mdi:check-circle"
										class="mr-2 h-[26px] w-[25px] text-xl text-custom-accent"
									/>
									<span
										class="flex-1 font-medium leading-relaxed"
										>24/7 Support of our dedicated, highly
										professional team.</span
									>
								</li>
							</ul>
						</div>
					</div>
				</div>
			</div>
		</div>
		<div class="w-full p-8 md:w-1/2">
			<!-- <div
				class="absolute -z-10 flex h-full w-full bg-gradient-to-tl from-custom-accent to-transparent opacity-20"
			></div> -->

			<a class="m-5 mb-2 flex gap-2 sm:hidden" href="/">
				<img
					src="/logo_24.webp"
					alt="Admin Logo"
					class="w-6 rounded opacity-100 duration-300 group-hover:opacity-0"
				/>
				<div class="flex items-center gap-1">
					<Icon icon="mdi:arrow-left-thin" class="text-2xl" />
					Rent a car Cuba
				</div>
				<Tooltip type="light">Go to homepage</Tooltip>
			</a>

			<div
				class="bg-blueGray-100 flex h-full flex-col justify-center p-4 py-16"
			>
				<form class="mx-auto md:max-w-lg">
					<label class="mb-4 block">
						<p
							class="mb-2 font-semibold leading-normal text-gray-900"
						>
							Full Name *
						</p>
						<input
							class="w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 font-medium text-gray-400 placeholder-gray-400 outline-none focus:ring focus:ring-indigo-300"
							id="signUpInput1-1"
							type="text"
							placeholder="First & last name"
						/>
					</label>
					<label class="mb-4 block">
						<p
							class="mb-2 font-semibold leading-normal text-gray-900"
						>
							Email Address *
						</p>
						<input
							class="w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 font-medium text-gray-400 placeholder-gray-400 outline-none focus:ring focus:ring-indigo-300"
							id="signUpInput1-2"
							type="text"
							placeholder="Enter email address"
						/>
					</label>
					<label class="mb-5 block">
						<p
							class="mb-2 font-semibold leading-normal text-gray-900"
						>
							Password *
						</p>
						<input
							class="w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 font-medium text-gray-400 placeholder-gray-400 outline-none focus:ring focus:ring-indigo-300"
							id="signUpInput1-3"
							type="password"
							placeholder="********"
						/>
					</label>
					<div class="mb-4 flex flex-wrap justify-between">
						<div class="w-full">
							<div class="flex items-center">
								<input
									class="h-4 w-4"
									id="default-checkbox"
									type="checkbox"
									value=""
								/>
								<label
									class="ml-2 text-sm font-medium text-gray-900"
									for="default-checkbox"
								>
									<span>By signing up, I agree to the</span>
									<a
										class="text-custom-accent-darker hover:text-custom-accent-dark font-bold"
										href={'/terms-of-use'}
										>Terms & Conditions</a
									>
									<span>of Flaro</span>
								</label>
							</div>
						</div>
					</div>
					<button
						class="shadow-4xl hover:bg-custom-accent-light mb-8 w-full rounded-xl bg-custom-accent px-9 py-4 font-semibold text-white transition duration-200 ease-in-out focus:ring focus:ring-indigo-300"
						type="button">Sign Up</button
					>
					<p
						class="mb-5 text-center text-sm font-medium text-gray-500"
					>
						- Or -
					</p>
					<div class="-m-2 flex flex-wrap justify-center">
						<div class="w-auto p-2">
							<button
								class="flex items-center rounded-lg border bg-white p-4 transition duration-200 ease-in-out hover:bg-gray-50"
							>
								<Icon
									icon="devicon:google"
									class="mr-3 text-2xl"
								/>
								<span class="font-semibold leading-normal"
									>Sign in with Google</span
								>
							</button>
						</div>
						<div class="w-auto p-2">
							<button
								class="flex items-center rounded-lg border bg-white p-4 transition duration-200 ease-in-out hover:bg-gray-50"
							>
								<Icon
									icon="logos:facebook"
									class="mr-3 text-2xl"
								/>
								<span class="font-semibold leading-normal"
									>Sign in with Facebook</span
								>
							</button>
						</div>
					</div>
				</form>
			</div>
		</div>
	</div>
</section>
