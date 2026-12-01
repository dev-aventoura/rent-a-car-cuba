<script>
	import Select from '$components/framework/form/select.svelte';
	// import { Select } from 'svelte-select/Select.svelte';
	import { goto } from '$app/navigation';
	import Button from '$components/framework/form/button.svelte';
	import Input from '$components/framework/form/input.svelte';
	//import DropdownButton from '$components/UI/Dropdown_button.svelte';
	import TinyMce from '$components/framework/form/tinyMCE.svelte';
	import { Tooltip } from 'flowbite-svelte';
	import toast from 'svelte-french-toast';

	export let data;
	let faq = {
		title: '',
		content: '',
		section: 'before',
		language: 'en',
		active: true,
	};

	const handle_submit = async (publish = true) => {
		faq.active = publish;

		const { error } = await data.supabase.from('website_faq').insert(faq);
		if (error) console.log(error);

		if (!error) {
			toast.success('FAQ added successfully', {
				position: 'bottom-right',
				duration: 5000,
			});
			goto('/admin/website/cms/FAQ');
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
				change={(e) => {
					faq.title = e.target.value;
					let temp = e.target.value.split(' ');

					// faq.permalink = '';
					// temp.forEach((element, i) => {
					// 	faq.permalink += element.toLowerCase();

					// 	if (i != temp.length - 1) faq.permalink += '-';
					// });
				}}
			/>
			<TinyMce bind:value={faq.content} backend={data.supabase} />
		</div>
	</div>
	<!--  Sidebar -->
	<div class="flex w-1/4 flex-col gap-5 border-l p-5">
		<div class="flex max-h-10 w-full justify-end gap-2">
			<Button
				label="Save"
				icon="mdi:floppy"
				over_class="!bg-white !text-black !border-slate-200 hover:bg-slate-50"
				disabled={faq.title.length > 5 ? false : true}
				onClick={() => {
					handle_submit(false);
				}}>Save</Button
			>
			<Tooltip type="light">Save without publishing</Tooltip>

			<Button
				label="Publish"
				icon="mdi:paper-airplane"
				disabled={faq.title.length > 5 ? false : true}
				onClick={() => {
					handle_submit();
				}}>Publish</Button
			>
		</div>

		<!-- <div>
			<Input
				label="Author"
				bind:value={faq.author}
				change={(e) => {
					faq.author = e.target.value;
				}}
			/>
		</div> -->
		<!-- <div>
			<Input
				label="Permalink"
				bind:value={faq.permalink}
				change={(e) => {
					faq.permalink = e.target.value;
				}}
			/>
		</div> -->
		<!-- <div>
			<Input
				label="Labels"
				placeholder="Labels separated by comma"
				bind:value={faq.labels}
				change={(e) => {
					faq.labels = e.target.value;
				}}
			/>
		</div> -->

		<div>
			<Select
				placeholder="Please select a section"
				clearable={false}
				value={faq.section}
				label="Section"
				change={(e) => {
					faq.section = e.detail.value;
				}}
				items={[
					{ value: 'before', label: 'Before' },
					{ value: 'after', label: 'After' },
				]}
			/>
		</div>

		<div>
			<Select
				placeholder="Please select a language"
				clearable={false}
				value={faq.language}
				label="Language"
				change={(e) => {
					faq.language = e.detail.value;
				}}
				items={[
					{ value: 'en', label: 'English' },
					{ value: 'de', label: 'Deutsch' },
					{ value: 'es', label: 'Español' },
				]}
			/>
		</div>

		<div class="mt-5 flex h-full w-full items-end justify-end">
			<Button
				label="Cancel"
				icon="mdi:close-circle"
				over_class="bg-white !text-rose-500 hover:bg-rose-500 hover:!text-white border-0"
				onClick={() => {
					goto('/admin/website/cms/FAQ');
				}}>Cancel</Button
			>
		</div>
	</div>
</div>
