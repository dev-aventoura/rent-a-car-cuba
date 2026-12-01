<script>
	import { _ } from '$language/i18n';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';
</script>

<span class="font-bold tracking-tight sm:text-3xl"
	>{@html $_('static.trusted.header')}</span
>
<!-- <span> Lorem ipsum dolor sit, amet consectetur adipisicing elit.</span> -->

<div
	class="flex flex-col shadow-lg shadow-custom-secondary sm:flex-row sm:h-[120px] w-full gap-2 sm:gap-0 divide-y sm:divide-y-0 sm:w-[90%] overflow-hidden sm:rounded-lg bg-custom-main sm:divide-x divide-custom-secondary [&>*]:select-none [&>*]:sm:py-0 [&>*]:py-5 [&>*]:duration-500 [&>*]:w-full [&>*]:justify-center [&>*]:flex [&>*]:items-center [&>*]:flex-col text-lg"
>
	<div class="hover:bg-custom-secondary">
		<Icon
			icon="mdi:account-star-outline"
			class="mb-2 text-4xl text-white"
		/>
		<span class="text-xl font-bold tracking-tight"
			>{@html $_('static.trusted.first_header')}</span
		>
		<span class="text-slate-200"
			>{@html $_('static.trusted.first_subheader')}</span
		>
	</div>
	<div class="hover:bg-custom-secondary">
		<Icon icon="mdi:language" class="mb-2 text-4xl text-white" />
		<span class="text-xl font-bold tracking-tight"
			>{@html $_('static.trusted.second_header')}</span
		>
		<span class="text-slate-200"
			>{@html $_('static.trusted.second_subheader')}</span
		>
	</div>
	<div class="hover:bg-custom-secondary">
		<Icon
			icon="mdi:tooltip-help-outline"
			class="mb-2 text-4xl text-white"
		/>
		<span class="text-xl font-bold tracking-tight"
			>{@html $_('static.trusted.fourth_header')}</span
		>
		<span class="text-slate-200"
			>{@html $_('static.trusted.fourth_subheader')}</span
		>
	</div>
	<div class="hover:bg-custom-secondary">
		<div class="flex flex-col items-center justify-center">
			<Icon
				icon="codicon:workspace-trusted"
				class="mb-2 text-4xl text-white"
			/>
			<span class="text-xl font-bold tracking-tight"
				>{@html $_('static.trusted.third_header')}</span
			>
			<span class="text-slate-200"
				>{@html $_('static.trusted.third_subheader')}</span
			>
		</div>
		<Tooltip type="light" class="max-w-62" placement="bottom"
			>{@html $_('global.extras.insurance_desc')}</Tooltip
		>
	</div>
</div>
