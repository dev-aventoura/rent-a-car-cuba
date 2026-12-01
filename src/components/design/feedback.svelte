<script>
	import { page } from '$app/stores';
	import Icon from '@iconify/svelte';
	import { Popover } from 'flowbite-svelte';
	import { fade } from 'svelte/transition';
	import Modal from '../framework/modal.svelte';

	export let data;

	let modal = false,
		submitting = false,
		enabled = true,
		feedback_active = null,
		feedback_message = '',
		feedback = [
			{
				text: 'Very bad',
				icon: 'mdi:face-angry-outline',
				selected: false,
				style: 'color: rgb(255,140,90)',
			},
			{
				text: 'Bad',
				icon: 'mdi:face-sad-outline',
				selected: false,
				style: 'color: rgb(255,178,52)',
			},
			{
				text: 'OK',
				icon: 'mdi:face-neutral-outline',
				selected: false,
				style: 'color: rgb(255,217,52)',
			},
			{
				text: 'Good',
				icon: 'mdi:face-happy-outline',
				selected: false,
				style: 'color: rgb(173,214,51)',
			},
			{
				text: 'Excelent',
				icon: 'mdi:face-excited-outline',
				selected: false,
				style: 'color: rgb(160,193,90)',
			},
		];

	const handleSubmit = async () => {
		submitting = true;
		let fb = {
			rating: feedback_active,
			message: feedback_message,
			location: $page.url.pathname,
		};

		await data.supabase.from('feedback_list').insert(fb);

		setTimeout(() => {
			submitting = false;
			enabled = false;
		}, 3000);
	};
</script>

<!-- <div class="fixed bottom-[15%] right-0 bg-red-50"> -->
<div class="bottom-0 left-[5%] z-50 hidden sm:fixed sm:flex">
	<button
		on:click={() => {
			modal = true;
		}}
		class="flex items-center justify-end gap-2 rounded-t-lg bg-custom-accent px-2 pt-1 text-white duration-300 hover:bg-custom-accent-dark"
	>
		<Icon icon="mdi:feedback" class="text-2xl" />
		<span class="">Feedback</span>
	</button>
</div>

<Modal
	{modal}
	close={() => {
		modal = false;
	}}
>
	<h1 slot="title">Website feedback</h1>
	<div class="flex h-full w-full flex-col justify-between">
		<div class="flex flex-col px-5 pt-5 text-sm">
			<span
				>Is our site easy to use? Is it clear? Does everything work
				perfectly?</span
			>
			<span
				>Whatever you think of our website, whether it’s good or bad,
				we’d love to know!</span
			>
		</div>

		<div class="flex h-full flex-col p-5">
			<div>Overall rating:</div>

			<fieldset>
				<div class="mt-2 flex gap-5">
					{#each feedback as f, i}
						<div class="flex aspect-square w-full flex-col text-xs">
							<input
								type="radio"
								id={'feedback_' + i}
								name="feedback"
								class="peer hidden"
								checked={f.selected}
								on:change={() => {
									f.selected = true;
									feedback_active = i + 1;
								}}
							/>
							<label
								for={'feedback_' + i}
								class="flex aspect-square w-full cursor-pointer select-none flex-col items-center justify-center gap-2 rounded-lg border border-transparent text-custom-accent duration-300 peer-checked:border-custom-accent peer-checked:bg-custom-accent peer-checked:bg-opacity-10"
							>
								<Icon
									icon={f.icon}
									class="text-3xl"
									style={f.style}
								/>
								<span class="text-base">{f.text}</span>
							</label>
						</div>
					{/each}
				</div>
			</fieldset>
		</div>
		<div class="mb-5 flex flex-col px-5">
			<span class="mb-1 text-sm"
				>Why did you give this rating? (optional)</span
			>
			<textarea
				class="min-h-24 w-full border p-2 text-sm"
				id="feedback_message"
				bind:value={feedback_message}
			></textarea>
			<span class="mt-2 text-xs">
				Please don’t enter any personal information or booking details.
				<br />This is just for feedback about our website.
			</span>
		</div>
		<div
			class="flex w-full items-center justify-between border-t bg-gray-100 px-5 py-2 text-sm"
		>
			<div class="flex items-center gap-1">
				Location:
				<span
					class="max-w-[350px] cursor-pointer overflow-clip text-clip text-pretty text-xs font-bold text-custom-accent"
					>{$page.url.pathname}</span
				>
				<Popover transition={fade} placement="bottom"
					>{$page.url.pathname}</Popover
				>
			</div>
			<button
				on:click={() => {
					handleSubmit();
					// modal = false;
				}}
				disabled={!feedback_active || !enabled}
				class="rounded bg-custom-accent px-2 py-1 font-bold text-white disabled:bg-opacity-50"
			>
				{#if submitting}
					<Icon icon="line-md:loading-twotone-loop" class="text-xl" />
				{:else if !enabled}
					Submitted
				{:else}
					Submit
				{/if}
			</button>
		</div>
	</div>
</Modal>
