<script>
	import Select from '$components/framework/form/select.svelte';
	import MediaManager from './../../../../../components/media/media_manager.svelte';
	// import { Select } from 'svelte-select/Select.svelte';
	import { goto } from '$app/navigation';
	import Button from '$components/framework/form/button.svelte';
	import Input from '$components/framework/form/input.svelte';
	//import DropdownButton from '$components/UI/Dropdown_button.svelte';
	import TinyMce from '$components/framework/form/tinyMCE.svelte';
	import { log } from '$lib/log';
	import { Drawer, Tooltip } from 'flowbite-svelte';
	import toast from 'svelte-french-toast';
	import { sineIn } from 'svelte/easing';

	export let data;

	// console.log(data);
	let info = {
		author: data.session.user.email,
		title: data.data.info[0].title,
		content: data.data.info[0].content,
		permalink: data.data.info[0].permalink,
		labels: data.data.info[0].label,
		media: data.data.info[0].media,
		language: data.data.info[0].language,
		public: data.data.info[0].public,
		menu: data.data.info[0].menu,
		frontpage: data.data.info[0].frontpage,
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

		// const { error } = await data.supabase.from('website_info').insert(info);
		const { error } = await data.supabase
			.from('website_info')
			.update(info)
			.eq('id', data.data.info[0].id);
		//let error = false;
		if (error) console.log(error);

		if (!error) {
			log(
				data.supabase,
				data.session.user.email,
				'edit',
				'website/fino',
				{
					old: data.data.info[0],
					new: info,
				}
			);
			toast.success('Info updated successfully', {
				position: 'bottom-right',
				duration: 5000,
			});
			goto('/admin/website/cms/info');
		}
	};
</script>

<div class="flex min-h-[88vh] w-full p-5 pt-0">
	<!--  Content -->
	<div class="flex w-3/4 p-5">
		<div class="flex w-full flex-col gap-5">
			<Input
				placeholder="Insert Title"
				icon="mdi:format-text-variant-outline"
				bind:value={info.title}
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
			> -->
			<Tooltip type="light">Save without publishing</Tooltip>

			<Button
				label="Save"
				icon="mdi:paper-airplane"
				disabled={info.title.length > 5 ? false : true}
				onClick={() => {
					handle_submit();
				}}>Save</Button
			>
		</div>

		<div>
			<Input
				label="Author"
				bind:value={info.author}
				change={(e) => {
					info.author = e.target.value;
				}}
			/>
		</div>
		<div>
			<Input
				label="Permalink"
				bind:value={info.permalink}
				disabled
				change={(e) => {
					info.permalink = e.target.value;
				}}
			/>
			<Tooltip type="light">You cannot edit the permalink</Tooltip>
		</div>
		<div>
			<Input
				label="Keywords"
				placeholder="Keywords separated by comma"
				bind:value={info.labels}
				change={(e) => {
					info.labels = e.target.value;
				}}
			/>
		</div>

		<div>
			<Select
				placeholder="Please select a language"
				clearable={false}
				value={info.language}
				label="Language"
				change={(e) => {
					info.language = e.detail.value;
				}}
				items={[
					{ value: 'en', label: 'English' },
					{ value: 'de', label: 'Deutsch' },
					{ value: 'es', label: 'Español' },
				]}
			/>
		</div>

		<div>
			<Input
				label="Main Picture"
				button="solar:gallery-wide-bold"
				tooltip_button="Select from gallery"
				action={() => {
					gallery_drawer = false;
				}}
				bind:value={info.media}
				change={(e) => {
					info.media = e.target.value;
				}}
			/>

			{#if info.media}
				<div
					class="mt-2 overflow-hidden rounded-xl border-2 shadow-xl {media_visible
						? 'flex'
						: 'hidden'}"
				>
					<img
						on:load={(e) => {
							media_visible = true;
						}}
						on:error={(e) => {
							media_visible = false;
						}}
						alt="Selected media"
						class="object-cover"
						src={info.media}
					/>
				</div>
			{/if}
		</div>

		<div class="mt-5 flex h-full w-full items-end justify-end">
			<Button
				label="Cancel"
				icon="mdi:close-circle"
				over_class="bg-white !text-rose-500 hover:bg-rose-500 hover:!text-white border-0"
				onClick={() => {
					goto('/admin/website/cms/info');
				}}>Cancel</Button
			>
		</div>
	</div>
</div>

<Drawer
	placement="bottom"
	width="w-full"
	transitionType="fly"
	transitionParams={transitionParamsBottom}
	bind:hidden={gallery_drawer}
	bgColor="bg-white"
	divClass="overflow-y-auto z-50 p-4 bg-white dark:bg-white shadow border-t shadow-2xl max-h-[75vh]"
	id="sidebar8"
>
	<MediaManager
		backend={data.supabase}
		drawer
		action={(e) => {
			gallery_drawer = true;
			info.media = e;
		}}
	/>
</Drawer>
