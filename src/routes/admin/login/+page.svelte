<script>
	// @ts-nocheck
	import { enhance } from '$app/forms';
	import '@fontsource/roboto';

	import '$root/app.css';
	import Icon from '@iconify/svelte';
	export let form;
	let view_password = false;
</script>

<svelte:head>
	<title>Admin - Rent-a-car-Cuba</title>
</svelte:head>

<form method="post" use:enhance>
	<div class="h-screen">
		<div
			class="relative flex flex-col items-center justify-center min-h-full py-12 sm:px-6 lg:px-8"
		>
			<div
				class="z-50 w-full max-w-md px-5 py-10 bg-white border shadow-xl rounded-xl"
			>
				<div
					class="flex flex-col items-center justify-center sm:mx-auto sm:w-full sm:max-w-md"
				>
					<!-- <div class="mx-auto mb-2 text-indigo-500">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="w-12 h-12 fill-current flex-no-shrink"
						viewBox="0 0 400 400"
					>
						<path
							fill-rule="evenodd"
							d="M185.156 1.43c-6.786 2.254-8.158 3.156-31.447 20.669-12.122 9.115-22.555 16.893-23.185 17.284-.631.392-14.064 3.073-29.851 5.96-50.012 9.143-52.09 11.339-59.322 62.709l-3.957 28.108-15.455 22.35C.548 189.445 0 190.56 0 203.125c0 13.156.954 15.006 22.718 44.083l17.239 23.031 5.026 27.576c6.415 35.194 6.983 36.91 15.015 45.33 8.927 9.359 12.125 10.396 47.857 15.509l28.4 4.063 19.177 13.313c33.581 23.312 34.889 23.97 47.633 23.97 13.224 0 15.041-.935 44.143-22.718l23.031-17.239 27.576-5.026c51.774-9.436 53.487-11.211 60.852-63.044l4.001-28.157 13.338-19.213C399.345 210.982 400 209.681 400 196.935c0-13.227-.932-15.037-22.746-44.18l-17.266-23.067-4.96-27.149c-6.522-35.7-7.453-38.448-15.715-46.395-8.947-8.606-12.842-9.815-47.469-14.742l-27.921-3.972-24.167-16.713C225.72 11.011 213.714 3.274 211.115 2.26c-6.266-2.444-19.797-2.877-25.959-.83m35.547 58.428c114.853 17.059 161.423 158.063 79.32 240.165-73.868 73.869-198.699 45.297-233.911-53.539-35.34-99.195 49.957-202.168 154.591-186.626M178.516 72.58C98.944 87.288 52.004 166.403 77.884 242.188c26.563 77.781 119.44 110.969 189.886 67.851 64.962-39.761 81.095-127.903 34.581-188.929-28.212-37.013-78.829-56.85-123.835-48.53m1.9 75.882c19.384 7.44 23.843 34.941 7.332 45.219l-3.512 2.185 4.245 2.396c17.269 9.746 16.918 37.443-.627 49.546-7.832 5.402-9.209 5.588-43.909 5.913l-31.445.295V145.997l31.445.268c31.25.266 31.477.28 36.471 2.197m89.897 6.616v5.078h-42.969V150h42.969v5.078M137.5 176.585v12.666l14.648-.337c20.784-.477 24.415-2.377 24.415-12.778 0-9.911-3.183-11.489-24.024-11.912l-15.039-.305v12.666m125.391-3.024c15.784 5.144 24.549 19.781 24.603 41.087l.006 2.54h-57.031v1.811c0 16.352 21.308 25.071 32.604 13.341l3.307-3.434h19.663l-.544 1.758c-10.031 32.443-64.736 29.117-73.365-4.461-9.077-35.321 17.935-63.337 50.757-52.642m-21.908 15.407c-5.017 2.279-9.733 8.996-9.733 13.862v1.858H266.609l-.397-3.53c-1.186-10.521-14.617-17.01-25.229-12.19M137.5 221.036v14.902h13.921c22.803 0 28.202-3.314 27.345-16.781-.682-10.709-4.108-12.428-25.446-12.769l-15.82-.253v14.901"
						/>
					</svg>
				</div> -->
					<!-- <img class="w-auto h-12 mx-auto text-red-500 fill-violet-400" src={logo} alt="Your Company" /> -->

					<span
						class="text-xs font-bold tracking-tight text-gray-900"
					>
						Admin for
					</span>
					<span
						class="text-5xl font-bold tracking-tight text-gray-900"
					>
						Rent-a-car-Cuba
					</span>
					<span class="text-base tracking-tight text-gray-900">
						by avenTOURa
					</span>
				</div>

				<div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
					<div class="px-4 py-8 bg-white sm:px-10">
						<form class="space-y-6" action="#" method="POST">
							<div>
								<label
									for="email"
									class="block text-sm font-medium text-gray-700"
									>Email address</label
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
								<label
									for="password"
									class="block text-sm font-medium text-gray-700"
									>Password</label
								>
								<div class="relative mt-1">
									<input
										id="password"
										name="password"
										type={view_password
											? 'text'
											: 'password'}
										autocomplete="current-password"
										required
										class="block w-full px-3 py-2 placeholder-gray-400 border border-gray-300 rounded-md shadow-sm appearance-none focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
									/>
									<button
										class="absolute right-5 top-1/3"
										type="button"
										on:click={() => {
											view_password ^= true;
										}}
										><Icon
											icon={!view_password
												? 'mdi:eye'
												: 'mdi:eye-off'}
											class="text-slate-400 hover:text-black"
										/></button
									>
								</div>
								<span class="flex justify-end w-full mt-2">
									<a
										href="/admin/forgot"
										class="text-xs text-indigo-700 hover:text-indigo-500"
										>Forgot the password?</a
									>
								</span>
							</div>

							<div>
								<button
									type="submit"
									class="flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
									>Login</button
								>
							</div>
							<div
								class="flex flex-col items-center justify-center w-full space-y-5"
							>
								{#if form?.success === false}
									<div class="text-xs text-red-500">
										{form.message}
									</div>
								{/if}
							</div>
						</form>
					</div>
				</div>
			</div>
			<div
				class="z-50 flex flex-col items-center justify-center w-full mt-4 text-sm"
			>
				<!-- Switch to
					<a
						href="/business"
						class="px-3 py-1 text-white rounded bg-emerald-500"
						>Business login</a
					><br /> -->
				<span>Copyright 2025 @ Aventoura Inc.</span>
				<!-- <span class="text-xs"
						>v{cfg.ver.version} / {cfg.ver.lastUpdate}</span
					> -->
			</div>
		</div>
		<div
			class="absolute bottom-0 z-0 flex h-[50vh] w-screen border-t-2 border-purple-600 bg-gradient-to-tr from-sky-500 to-purple-500"
		></div>
	</div>
</form>
