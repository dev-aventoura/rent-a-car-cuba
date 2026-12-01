<script>
	import { dev } from '$app/environment';
	// import { Select } from 'svelte-select/Select.svelte';
	import { goto } from '$app/navigation';
	import Button from '$components/framework/form/button.svelte';
	import Input from '$components/framework/form/input.svelte';
	//import DropdownButton from '$components/UI/Dropdown_button.svelte';
	import TinyMce from '$components/framework/form/tinyMCE.svelte';
	import { log } from '$lib/log.js';
	import { Tooltip } from 'flowbite-svelte';
	import { copy } from 'svelte-copy';
	import toast from 'svelte-french-toast';
	import { sineIn } from 'svelte/easing';
	import { booking_ref, personal_ref } from '../../reference.js';

	export let data;

	if (dev) console.log(data);
	let info = {
		author: data.session.user.email,
		title: data.data.info[0].title,
		content: data.data.info[0].content,
		code: data.data.info[0].code,
	};

	let gallery_drawer = true,
		media_visible = false;

	let transitionParamsBottom = {
		y: 320,
		duration: 200,
		easing: sineIn,
	};

	const handle_submit = async (publish = true) => {
		// info.public = publish;

		// const { error } = await data.supabase
		// 	.from('website_templates')
		// 	.insert(info);

		const { error } = await data.supabase
			.from('website_templates')
			.update(info)
			.eq('id', data.data.info[0].id);
		//let error = false;
		if (error) console.log(error);

		log(data.supabase, data.session.user.email, 'edit', 'templates', {
			old: data.data.info[0],
			new: info,
		});

		if (!error) {
			toast.success('Template added successfully', {
				position: 'bottom-right',
				duration: 5000,
			});
			goto('/admin/website/templates');
		}
	};
</script>

<div class="flex max-h-[88vh] w-full p-5 pt-0">
	<!--  Content -->
	<div class="flex w-3/4 p-5">
		<div class="flex w-full flex-col gap-5">
			<Input
				placeholder="Insert Title"
				icon="mdi:format-text-variant-outline"
				value={info.title}
				change={(e) => {
					info.title = e.target.value;
				}}
			/>
			<TinyMce bind:value={info.content} backend={data.supabase} />
		</div>
	</div>
	<!--  Sidebar -->
	<div class="flex w-1/4 flex-col gap-5 border-l p-5">
		<div class="flex max-h-10 w-full justify-end gap-2">
			<!-- <Button
				label="Save"
				icon="mdi:floppy"
				over_class="!bg-white !text-black !border-slate-200 hover:bg-slate-50"
				disabled={info.title.length > 5 ? false : true}
				onClick={() => {
					handle_submit(false);
				}}>Save</Button
			>
			<Tooltip type="light">Save without publishing</Tooltip> -->

			<Button
				label="Save"
				icon="mdi:floppy"
				disabled={info.title.length > 5 ? false : true}
				onClick={() => {
					handle_submit();
				}}>Save</Button
			>
		</div>

		<div>
			<Input
				label="Code"
				bind:value={info.code}
				change={(e) => {
					info.code = e.target.value;
				}}
			/>
		</div>
		<!-- <div>
			<Input
				label="Author"
				bind:value={info.author}
				change={(e) => {
					info.author = e.target.value;
				}}
			/>
		</div> -->

		<ul class="relative rounded-lg border pt-5 text-xs">
			<span
				class="absolute top-0 mb-2 ml-2 -translate-y-1/2 bg-white px-2 text-base font-bold"
				>Booking</span
			>
			<div
				class="flex h-[100px] flex-col gap-1 overflow-y-hidden p-2 duration-500 hover:h-[100%]"
			>
				{#each booking_ref as b, i}
					<li
						class="flex w-full justify-between border-b pb-0.5 last:border-b-0"
					>
						<span>{b.name}:</span>
						<button
							use:copy={b.code}
							on:svelte-copy={(e) => {
								console.log(e);
								toast.success(
									'"' + e.detail + '" copied to clipboard!',
									{
										position: 'bottom-right',
										duration: 5000,
									}
								);
							}}
							class="font-bold hover:text-slate-500"
						>
							{b.code}
						</button>
						<Tooltip
							type="light"
							class="z-50 w-full"
							placement="left">{@html b.tooltip}</Tooltip
						>
					</li>
				{/each}
			</div>
		</ul>

		<ul class="relative rounded-lg border pt-5 text-xs">
			<span
				class="absolute top-0 mb-2 ml-2 -translate-y-1/2 bg-white px-2 text-base font-bold"
				>Personal</span
			>
			<div
				class="flex h-[100px] flex-col gap-1 overflow-y-hidden p-2 duration-500 hover:h-[100%]"
			>
				{#each personal_ref as b, i}
					<li
						class="flex w-full justify-between border-b pb-0.5 last:border-b-0"
					>
						<span>{b.name}:</span>
						<button
							use:copy={b.code}
							on:svelte-copy={(e) => {
								console.log(e);
								toast.success(
									'"' + e.detail + '" copied to clipboard!',
									{
										position: 'bottom-right',
										duration: 5000,
									}
								);
							}}
							class="font-bold hover:text-slate-500"
						>
							{b.code}
						</button>
						<Tooltip
							type="light"
							class="z-50 w-full"
							placement="left">{@html b.tooltip}</Tooltip
						>
					</li>
				{/each}
			</div>
		</ul>

		<div class="mt-5 flex h-full w-full items-end justify-end">
			<Button
				label="Cancel"
				icon="mdi:close-circle"
				over_class="bg-white !text-rose-500 hover:bg-rose-500 hover:!text-white border-0"
				onClick={() => {
					goto('/admin/website/templates');
				}}>Cancel</Button
			>
		</div>
	</div>
</div>
