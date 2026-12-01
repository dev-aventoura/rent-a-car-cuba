<script>
	import { goto } from '$app/navigation';
	import { CookieReload } from '$assets/cookies/cookieconsent-config';
	import { _ } from '$language/i18n';
	import { options_get } from '$lib/store/options';
	import { rental } from '$lib/store/rental';
	import Icon from '@iconify/svelte';
	import { Tooltip } from 'flowbite-svelte';
	import Contact from './modules/contact.svelte';
</script>

<section
	class="relative flex flex-col w-full gap-5 p-5 pt-5 text-white bg-custom-main sm:rounded-lg"
>
	<div
		class="main absolute right-[5%] top-0 -translate-y-1/2 rounded-2xl bg-custom-main"
	>
		<button
			id="scroll_top"
			aria-label="Scroll to top"
			class="text-gray-200 duration-300 hover:text-white"
			on:click|preventDefault={() => {
				window.scrollTo({
					top: 0,
					behavior: 'smooth',
				});
			}}
		>
			<Icon icon="mdi:chevron-up-circle" class="text-3xl" />
			<span class="hidden">{@html $_('global.footer.scroll_top')}</span>
		</button>
		<Tooltip type="light" class="min-w-max"
			>{@html $_('global.footer.scroll_top')}</Tooltip
		>
	</div>
	<div class="flex flex-col min-h-40 sm:flex-row">
		<div class="flex flex-col items-start w-full h-full gap-2">
			<a href="/" class="flex items-center gap-2 text-sm font-bold">
				<Icon icon="mdi:car" class="text-4xl min-w-max" />{@html $_(
					'global.site.title'
				)}
			</a>
			<p class="mb-3 text-xs text-gray-100">
				{@html $_('global.footer.message')}
			</p>
			{#if options_get('website.newsletter')}
				<Contact />
			{/if}
		</div>
		<div
			class="flex flex-col w-full h-full gap-3 mt-5 sm:mt-0 sm:flex-row sm:gap-10"
		>
			<div>
				<div>{@html $_('global.footer.category.services')}</div>
				<div
					class="flex gap-2 mt-1 ml-2 text-sm font-normal sm:mt-3 sm:flex-col"
				>
					<a
						href="/rental"
						class="text-gray-100 capitalize hover:text-white"
					>
						{@html $_('global.header.menu.rental')}
					</a>
					<a href="/contact" class="text-gray-100 hover:text-white">
						{@html $_('faq.contact')}
					</a>
					<!-- <a
						href="/info"
						class="text-gray-100 capitalize hover:text-white"
					>
						{@html $_('global.header.menu.articles')}
					</a> -->
				</div>
			</div>

			<div>
				<div>{@html $_('global.footer.category.information')}</div>
				<div
					class="flex gap-2 mt-1 ml-2 text-sm font-normal sm:mt-3 sm:flex-col"
				>
					<a
						href="/help"
						class="text-gray-100 capitalize hover:text-white"
					>
						{@html $_('global.header.menu.help')}
					</a>

					<a
						href="/about"
						class="text-gray-100 capitalize hover:text-white"
					>
						{@html $_('global.header.menu.about')}
					</a>
				</div>
			</div>

			<div>
				<div>{@html $_('global.footer.category.website')}</div>
				<div
					class="flex gap-2 mt-1 ml-2 text-sm font-normal sm:mt-3 sm:flex-col"
				>
					<a href="/legal" class="text-gray-100 hover:text-white">
						{@html $_('config.meta.legal')}
					</a>
					<a
						href="/cookies"
						class="text-gray-100 hover:text-white"
						on:click|preventDefault={async () => {
							CookieReload();
						}}
					>
						Cookies
					</a>
					<a
						href="/sitemap.xml"
						class="text-gray-100 hover:text-white"
					>
						Sitemap
					</a>

					<!-- <a
						href="/business"
						target="_blank"
						class="text-gray-500 hover:text-white"
					>
						Business
					</a>
					<a
						href="/admin"
						target="_blank"
						class="text-gray-500 hover:text-white"
					>
						Admin
					</a> -->
				</div>
			</div>
		</div>
		<div
			class="mt-5 flex w-full {options_get('website.newsletter')
				? 'flex-col'
				: 'flex-col-reverse justify-end'} items-center gap-2 sm:mt-0"
		>
			{#if options_get('website.newsletter')}
				<div class="flex flex-col w-full">
					<div>{@html $_('global.footer.newsletter.message')}</div>

					<form
						class="flex justify-between w-full h-12 bg-white rounded ps-5"
						on:submit|preventDefault={(e) => {
							if (e.target.email.value == '') return false;

							$rental.newsletter.email = e.target.email.value;
							goto('/newsletter/thank-you');
						}}
					>
						<input
							name="email"
							type="email"
							autocomplete="email"
							placeholder={$_(
								'global.footer.newsletter.placeholder'
							)}
							class="me-2 w-full border-0 bg-transparent text-sm text-black outline-none placeholder:text-black autofill:transition-colors autofill:duration-[5000000ms]"
						/>
						<button
							class="px-2 my-1 text-sm font-bold text-white rounded me-1 bg-custom-accent"
							>{@html $_(
								'global.footer.newsletter.button'
							)}</button
						>
					</form>
				</div>
			{:else}
				<Contact />
			{/if}
			<div class="my-2 flex w-full justify-center gap-5 [&>*]:text-4xl">
				<a
					href="https://www.facebook.com/aventoura/"
					target="_blank"
					aria-label="Facebook Page"
				>
					<Icon
						icon="mdi:facebook"
						class="text-3xl duration-300 cursor-pointer text-slate-300 hover:text-white"
					/>
				</a>
				<a
					href="https://www.instagram.com/aventoura_reisen/"
					target="_blank"
					aria-label="Instagram Link"
				>
					<Icon
						icon="fa6-brands:instagram"
						class="text-3xl duration-300 cursor-pointer text-slate-300 hover:text-white"
					/>
				</a>
				<a
					href="https://www.youtube.com/@aventoura3034"
					target="_blank"
					aria-label="Youtube Channel"
				>
					<Icon
						icon="fa6-brands:youtube"
						class="text-3xl duration-300 cursor-pointer text-slate-300 hover:text-white"
					/>
				</a>
			</div>
		</div>
	</div>
	<div class="flex flex-col justify-between text-sm sm:flex-row">
		<div class="flex justify-center w-full min-w-max sm:justify-start">
			&copy; 2025 {@html $_('global.footer.copy')}
		</div>
		<div class="flex w-full h-full"></div>
		<div class="flex justify-center w-full gap-5 mt-2 sm:mt-0">
			<a href="/privacy">{@html $_('global.footer.legal.privacy')}</a>
			<a href="/terms-of-use"
				>{@html $_('global.footer.legal.terms_of_use')}</a
			>
		</div>
	</div>
</section>
