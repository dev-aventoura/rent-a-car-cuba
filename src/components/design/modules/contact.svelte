<script>
	import { _ } from '$language/i18n';
	import Icon from '@iconify/svelte';
</script>

<contact class="text-sm">
	<div class="flex items-center gap-2">
		<Icon icon="mdi:phone" class="text-xl" />{@html $_(
			'global.footer.phone'
		)}
	</div>
	<div class="mt-2 flex items-center gap-2 text-xs text-gray-100">
		<Icon icon="mdi:map-marker" class="text-xl" />
		<div class="flex flex-col gap-1">
			{@html $_('global.footer.address')}
		</div>
	</div>
</contact>
