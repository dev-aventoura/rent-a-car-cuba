<script>
	import '$root/app.css';
</script>

<section class="flex h-screen items-center justify-center">
	<!-- <div
		class="absolute -z-10 flex h-full w-full bg-gradient-to-tr from-custom-accent to-transparent opacity-20"
	></div> -->
	<div class="mx-auto my-auto px-4">
		<div class="mx-auto max-w-md text-center">
			<a class="inline-block" href="/">
				<img src="/logo_128.webp" class="w-32 rounded-xl" alt="" />
			</a>
			<h2
				class="font-heading tracking-px-n mb-4 text-center text-4xl font-bold leading-tight md:text-5xl"
			>
				Welcome Back
			</h2>
			<p class="mb-12 text-lg font-medium leading-normal text-gray-600">
				We are gratefull of have you back with us. Login to continue
				using the benefits of a returning user.
			</p>

			<label class="mb-5 block">
				<input
					class="w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 text-gray-500 placeholder-gray-500 outline-none focus:ring focus:ring-indigo-300"
					id="signInInput2-1"
					type="text"
					placeholder="Email address"
				/>
			</label>
			<div class="relative mb-5 flex flex-col items-end justify-end">
				<input
					class="w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 font-medium text-gray-500 placeholder-gray-500 outline-none focus:ring focus:ring-indigo-300"
					id="signInInput2-2"
					type="password"
					placeholder="Password"
				/>
				<div
					class="mx-5 mt-2 cursor-pointer text-xs text-custom-accent"
				>
					Forgot password?
				</div>
			</div>

			<button
				class="shadow-4xl hover:bg-custom-accent-light focus:ring-custom-accent-dark mb-8 w-full rounded-xl border border-custom-accent bg-custom-accent px-9 py-4 font-semibold text-white transition duration-200 ease-in-out focus:ring"
				type="button">Sign In</button
			>
			<p class="font-medium">
				<span>Don’t have an account?</span>
				<a
					class="hover:text-custom-accent-light text-custom-accent"
					href="/signup">Signup for free</a
				>
			</p>
		</div>
	</div>
</section>
