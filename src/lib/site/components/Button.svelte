<script>
	/**
	 * Botón o enlace con la misma piel.
	 *
	 * Si recibe `href` renderiza un `<a>`; si no, un `<button>`.
	 */
	import Icon from '@iconify/svelte';

	/** @type {'primary'|'accent'|'outline'|'ghost'} */
	export let variant = 'primary';
	/** @type {'sm'|'md'|'lg'} */
	export let size = 'md';
	/** @type {string} */
	export let href = '';
	/** @type {string} */
	export let type = 'button';
	/** @type {string} */
	export let icon = '';
	/** @type {string} */
	export let iconPosition = 'right';
	/** @type {boolean} */
	export let disabled = false;
	/** @type {boolean} */
	export let fullWidth = false;
	/** @type {string} */
	export let className = '';

	const styles = {
		primary: 'site-btn-primary',
		accent: 'site-btn-accent',
		outline: 'site-btn-outline',
		ghost: 'site-btn-ghost'
	};

	const sizes = { sm: 'site-btn-sm', md: '', lg: 'site-btn-lg' };

	$: classes = [
		styles[variant] ?? styles.primary,
		sizes[size] ?? '',
		fullWidth ? 'w-full' : '',
		className
	]
		.filter(Boolean)
		.join(' ');
</script>

{#if href && !disabled}
	<a {href} class={classes} on:click>
		{#if icon && iconPosition === 'left'}<Icon {icon} class="text-lg" />{/if}
		<slot />
		{#if icon && iconPosition === 'right'}<Icon {icon} class="text-lg" />{/if}
	</a>
{:else}
	<button {type} {disabled} class={classes} on:click>
		{#if icon && iconPosition === 'left'}<Icon {icon} class="text-lg" />{/if}
		<slot />
		{#if icon && iconPosition === 'right'}<Icon {icon} class="text-lg" />{/if}
	</button>
{/if}
