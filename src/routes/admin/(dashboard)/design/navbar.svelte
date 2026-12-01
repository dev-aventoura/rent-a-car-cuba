<script>
	import { Dropdown, DropdownItem, Tooltip } from 'flowbite-svelte';

	import Input from '$components/framework/form/input.svelte';
	import { getProfileInfo } from '$lib';
	import { log } from '$lib/log';
	import { CloseButton, Drawer } from 'flowbite-svelte';
	import toast from 'svelte-french-toast';
	import { sineIn } from 'svelte/easing';
	import Button from '../../../../components/framework/form/button.svelte';

	let password_drawer = true,
		new_password = ['', ''],
		errorList = [];
	let transitionParams = {
		x: 320,
		duration: 200,
		easing: sineIn,
	};

	export let data;

	const pass_error = (ps) => {
		let ret = [];
		if (ps[0].length < 8)
			ret = [...ret, 'Passwords must have 8 or more characters'];
		if (ps[0] != ps[1]) ret = [...ret, 'Passwords does not match'];

		return ret;
	};

	const change_password = async (n_pass) => {
		const { data: user, error } = await data.supabase.auth.updateUser({
			password: n_pass[0],
		});
		if (error) errorList[0] = String(error).replace('AuthApiError: ', '');

		if (!error) {
			new_password = ['', ''];
			password_drawer = true;

			log(
				data.supabase,
				data.session.user.email,
				'update',
				'admin/password'
			);

			toast.success('Password Changed!', {
				position: 'bottom-right',
				duration: 5000,
			});
		}
	};

	$: errorList = pass_error(new_password);
</script>

<navbar
	class="mb-4 flex h-12 items-center justify-center border-b pl-3 text-xs shadow-lg"
>
	<div class="relative">
		<input
			class="min-h-8 w-60 rounded border pe-10 ps-3 shadow duration-300 focus:w-96"
			placeholder="Search in the dashboard"
		/>
		<span
			class="absolute right-2 top-1/2 w-6 -translate-y-1/2 text-slate-300"
		>
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
				<path
					fill="currentColor"
					d="M18 16h-.58l-.81-.81A7.07 7.07 0 0 0 18 11c0-3.87-3.13-7-7-7c-1.5 0-3 .5-4.21 1.4c-3.09 2.32-3.72 6.71-1.4 9.8s6.71 3.72 9.8 1.4l.81.81V18l5 5l2-2zm-7 0c-2.76 0-5-2.24-5-5s2.24-5 5-5s5 2.24 5 5s-2.24 5-5 5M3 6L1 8V1h7L6 3H3zm18-5v7l-2-2V3h-3l-2-2zM6 19l2 2H1v-7l2 2v3z"
				/>
			</svg>
		</span>
	</div>

	<button class="absolute right-5">
		<img
			class="hidden h-10 w-10 rounded-full border-2 sm:block"
			src={getProfileInfo(data.session.user.email, true)}
			alt=""
		/>
		<Tooltip placement="left">{data.session.user.email}</Tooltip>
	</button>

	<Dropdown
		inline
		placement="bottom-start"
		color="dark"
		classContainer="min-w-[150px]"
	>
		<DropdownItem
			on:click={async () => {
				password_drawer = false;
			}}>Change Password</DropdownItem
		>

		<DropdownItem slot="footer">
			<a href="/admin/logout">Logout</a>
		</DropdownItem>
	</Dropdown>
</navbar>

<Drawer
	transitionType="fly"
	placement="right"
	class="bg-white"
	activateClickOutside={false}
	divClass="overflow-y-auto z-50 p-4 bg-white dark:bg-white"
	{transitionParams}
	bind:hidden={password_drawer}
	id="password"
>
	<div class="flex items-center">
		<h5
			id="drawer-label"
			class="mb-4 inline-flex items-center text-base font-semibold text-gray-500 dark:text-gray-700"
		>
			Choose a new password
		</h5>
		<CloseButton
			on:click={() => (password_drawer = true)}
			class="mb-4 dark:text-black"
		/>
	</div>
	<form class="flex h-[94%] flex-col justify-between">
		<div class="mt-2 flex flex-col gap-5">
			<Input
				type="password"
				change={(e) => {
					new_password[0] = e.target.value;
				}}
				label="New password"
				autocomplete="new-password"
			/>
			<Input
				change={(e) => {
					new_password[1] = e.target.value;
				}}
				type="password"
				label="Repeat password"
				autocomplete="new-password"
			/>

			<div class="-mt-2 flex flex-col gap-2 text-xs text-red-500">
				{#each errorList as p}
					<div>{p}</div>
				{/each}
			</div>
		</div>

		<div class="flex w-full justify-end">
			<Button
				size="sm"
				onClick={() => {
					change_password(new_password);
				}}
				disabled={errorList.length != 0}>Change Password</Button
			>
		</div>
	</form>
</Drawer>
