<script>
	import * as cfg from '$config/config';
	import { _ } from '$language/i18n';
	import Icon from '@iconify/svelte';
</script>

{#if cfg.site.users}
	<div
		class="group flex w-full justify-between gap-2 rounded-lg border bg-custom-accent px-3 py-2 text-sm text-white shadow"
	>
		<div
			class="flex animate-pulse items-center gap-2 group-hover:animate-none"
		>
			<Icon
				icon="mdi:card-account-details-star-outline"
				class="text-4xl"
			/>
			<span>{@html $_('global.user.login.banner')}</span>
		</div>
		<a
			href="/login"
			class="flex min-w-max items-center rounded border bg-white px-7 py-1 font-bold capitalize text-custom-accent"
		>
			{@html $_('global.user.login')}
		</a>
	</div>
{/if}
