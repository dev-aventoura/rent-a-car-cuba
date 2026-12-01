<script>
	import '$root/app.css';
	import Icon from '@iconify/svelte';
	import { Modal, Tooltip } from 'flowbite-svelte';
	import { onMount } from 'svelte';
	import { copy } from 'svelte-copy';
	import toast from 'svelte-french-toast';

	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { dataURLtoFile, resizeImage } from '$lib/images';
	import dayjs from 'dayjs';

	export let backend;
	export let bucket = 'static';
	export let path = 'media/upload/';

	export let drawer = false;
	export let action = () => {};

	let dir = {
		address: backend.storageUrl + '/object/public/' + bucket + '/' + path,
		files: [],
	};

	let selected = [],
		loading = true,
		default_msg = 'Accessing bucket',
		loading_msg = default_msg,
		lbox = false,
		opt_view = false,
		drag_enter = false,
		file_input,
		message = '',
		files = [],
		cache_timestamp = dayjs().valueOf(),
		files_uploaded = 0;

	const humanFileSize = (bytes, si = false, dp = 1) => {
		const thresh = si ? 1000 : 1024;

		if (Math.abs(bytes) < thresh) {
			return bytes + ' B';
		}

		const units = si
			? ['kB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
			: ['KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB'];
		let u = -1;
		const r = 10 ** dp;

		do {
			bytes /= thresh;
			++u;
		} while (
			Math.round(Math.abs(bytes) * r) / r >= thresh &&
			u < units.length - 1
		);

		return bytes.toFixed(dp) + ' ' + units[u];
	};

	const folder_read = async () => {
		loading = true;

		// $page.url.searchParams.set('path', path);
		//
		const { data: files, error } = await backend.storage
			.from(bucket)
			.list(path, {
				limit: 100,
				offset: 0,
				sortBy: { column: 'name', order: 'asc' },
			});

		if (error) console.log(error);

		dir.files = files;
		loading = false;
	};

	const folder_create = async (name) => {
		loading = true;

		console.log(path + name + '/.emptyFolderPlaceholder');
		const { data: upload_data, error } = await backend.storage
			.from(bucket)
			.upload(path + name + '/_empty.txt', {
				cacheControl: '3600',
				upsert: true,
			});

		if (error) console.log(error);
		loading = false;

		files = [];
		await folder_read();
	};

	const upload_img = async (_file, _path) => {
		const { data: upload_data, error } = await backend.storage
			.from(bucket)
			.upload(_path, _file, {
				cacheControl: '3600',
				upsert: true,
			});
		if (error) return error;
		return upload_data;
	};
	const files_upload = async () => {
		if (!files) return null;

		loading_msg = '';
		loading = true;
		files_uploaded = 0;

		const upload = new Promise(async (resolve) => {
			for (const file of files) {
				var reader = new FileReader();

				reader.onload = async (e) => {
					let _name = file.name.split('.')[0];
					let _img = {},
						_file = {};

					// Small
					_img = {
						small: await resizeImage(e.target.result, {
							maxWidth: 400,
							quality: 0.7,
							contentType: 'image/webp',
						}),
						mid: await resizeImage(e.target.result, {
							maxWidth: 800,
							quality: 0.7,
							contentType: 'image/webp',
						}),
						orig: await resizeImage(e.target.result, {
							quality: 0.7,
							maxWidth: 1366,
							contentType: 'image/webp',
						}),
					};

					_file = {
						small: dataURLtoFile(
							_img.small.url,
							_name + '_400.webp'
						),
						mid: dataURLtoFile(_img.mid.url, _name + '_800.webp'),
						orig: dataURLtoFile(_img.orig.url, _name + '.webp'),
					};

					console.log(_img, _file);

					await upload_img(_file.small, path + _file.small.name);

					if (_file.mid.size < _file.orig.size)
						await upload_img(_file.mid, path + _file.mid.name);

					await upload_img(_file.orig, path + _file.orig.name);

					files_uploaded++;
					if (files_uploaded >= files.length) resolve();
				};

				await reader.readAsDataURL(file);
			}
		});

		upload.then(async () => {
			loading_msg = default_msg;
			loading = false;
			files = [];
			await folder_read();
		});
	};

	const files_download = () => {
		if (!files) return null;

		const { data: download, error } = backend.storage
			.from(bucket)
			.getPublicUrl(path + dir.files[selected[0]].name, {
				download: true,
			});

		window.location = download.publicUrl;
	};

	const files_delete = async () => {
		loading_msg = 'Deleting files';
		loading = true;
		let delete_list = [];

		selected.forEach((e) => {
			delete_list = [...delete_list, path + dir.files[e].name];
		});

		if (delete_list.length === 0) return false;

		const { data, error } = await backend.storage
			.from(bucket)
			.remove(delete_list);

		if (error) {
			console.log(error);
			return null;
		}

		selected = [];
		loading_msg = default_msg;
		loading = false;
		await folder_read();
	};

	const files_rename = async (dest_name) => {
		loading_msg = 'Renaming file';
		loading = true;
		let orig_name = dir.files[selected[0]].name;
		let orig_ext = orig_name.split('.')[1];

		const { data, error } = await backend.storage
			.from(bucket)
			.move(path + orig_name, path + dest_name + '.' + orig_ext);

		if (error) console.log(error);
		loading_msg = default_msg;
		loading = false;

		await folder_read();
	};
	// First load
	onMount(async () => {
		if (!drawer) {
			await folder_read();
			return;
		}
		page.subscribe(async (_val) => {
			let _path = _val.url.searchParams.get('path');
			if (_path) path = _path;

			await folder_read();
		});
	});

	$: if (files) files_upload();
</script>

<input
	class="hidden"
	bind:files
	bind:this={file_input}
	accept="image/png, image/jpeg"
	multiple
	type="file"
/>

<div
	class="relative m-5 flex aspect-[2.5/1] flex-col justify-between border text-sm"
>
	<!-- Header -->
	<div
		class="z-20 flex h-12 w-full items-center justify-between border-b px-5 shadow-lg"
	>
		<div class="flex items-center gap-3">
			<!-- <Icon
				icon="line-md:loading-loop"
				class="text-lg text-indigo-500 {!loading ? 'opacity-0' : ''}"
			/> -->
			<div class="items-centers flex gap-1">
				<Icon icon="mdi:chevron-right" class="text-xl" />{path}
			</div>
		</div>
		<div class="flex gap-2">
			<div class="flex h-8 items-center gap-1 px-2 text-xs">
				<label for="opt_view">View optimized images</label>
				<input id="opt_view" bind:checked={opt_view} type="checkbox" />
			</div>
			{#if selected.length > 0}
				<button
					disabled={selected.length > 1}
					on:click={() => {
						files_download();
					}}
					class="group flex h-8 items-center gap-2 rounded-lg px-2 text-black hover:bg-slate-200 disabled:!text-slate-300 disabled:hover:bg-transparent"
				>
					<Icon
						icon="mdi:tray-download"
						class="text-lg text-indigo-500 group-disabled:text-slate-300"
					/> Download
				</button>
				<button
					class="flex h-8 items-center gap-2 rounded-lg px-2 text-black hover:bg-slate-200"
					on:click={() => {
						files_delete();
					}}
				>
					<Icon
						icon="mdi:delete-outline"
						class="text-lg text-indigo-500"
					/> Delete
				</button>

				<button
					disabled={selected.length > 1}
					on:click={() => {
						let rename = prompt('Insert new name');
						if (!rename) return null;
						files_rename(rename);
					}}
					class="group flex h-8 items-center gap-2 rounded-lg px-2 text-black hover:bg-slate-200 disabled:!text-slate-300 disabled:hover:bg-transparent"
				>
					<Icon
						icon="mdi:rename-outline"
						class="text-lg text-indigo-500 group-disabled:text-slate-300"
					/> Rename
				</button>

				<button
					on:click={(e) => {
						lbox = true;
						//galleryModal = true;
					}}
					disabled={selected.length > 1}
					class="group flex h-8 items-center gap-2 rounded-lg px-2 text-black hover:bg-slate-200 disabled:!text-slate-300 disabled:hover:bg-transparent"
				>
					<Icon
						icon="mdi:eye-outline"
						class="text-lg text-indigo-500 group-disabled:text-slate-300"
					/> View
				</button>

				{#if selected.length == 1 && !drawer}
					<button
						use:copy={encodeURI(
							dir.address + dir.files[selected[0]].name
						)}
						on:svelte-copy={() => {
							toast.success('URL copied to clipboard!', {
								position: 'bottom-right',
								duration: 5000,
							});
						}}
						disabled={selected.length > 1}
						class="group flex h-8 items-center gap-2 rounded-lg px-2 text-black hover:bg-slate-200 disabled:!text-slate-300 disabled:hover:bg-transparent"
					>
						<Icon
							icon="mdi:content-copy"
							class="text-lg text-indigo-500 group-disabled:text-slate-300"
						/> Copy Link
					</button>
				{:else if selected.length == 1 && drawer}
					<button
						on:click={() => {
							let url = encodeURI(
								dir.address + dir.files[selected[0]].name
							);
							action(url);
						}}
						disabled={selected.length > 1}
						class="group flex h-8 items-center gap-2 rounded-lg px-2 text-black hover:bg-slate-200 disabled:!text-slate-300 disabled:hover:bg-transparent"
					>
						<Icon
							icon="mdi:content-copy"
							class="text-lg text-indigo-500 group-disabled:text-slate-300"
						/> Select
					</button>
				{/if}
			{:else if selected.length == 0}
				<button
					on:click={(e) => {
						// lbox = true;
						let newFolder = prompt('Insert new folder name');
						if (!newFolder) return null;
						folder_create(newFolder);
					}}
					class="group flex h-8 items-center justify-center gap-2 rounded-lg px-2 text-black hover:bg-slate-200 disabled:!text-slate-300 disabled:hover:bg-transparent"
				>
					<Icon
						icon="mdi:folder-plus"
						class="text-lg text-indigo-500 group-disabled:text-slate-300"
					/> Add Folder
				</button>
			{/if}
			<div class="z-50">
				<button
					class="ml-5 flex gap-2 rounded-lg bg-indigo-500 px-3 py-2 text-white hover:bg-indigo-700"
					on:click={file_input.click()}
				>
					<Icon icon="mdi:tray-upload" class="text-lg" />
					Upload
				</button>
				<Tooltip type="light" placement="bottom-start">
					Under 500 KB filesize recommended
				</Tooltip>
			</div>
		</div>
	</div>

	<!-- Content -->
	<div
		class="relative flex h-[73vh] cursor-default justify-center overflow-y-auto bg-gray-100"
		role="button"
		tabindex=""
		id="drop_zone"
		ondragover="return false"
		on:drop={(e) => {
			e.preventDefault();
			console.log(e);
		}}
		on:dragenter={() => {
			message = 'Drop media files to upload';
		}}
		on:dragleave={() => {
			message = '';
		}}
		on:keydown={() => {}}
		on:click|stopPropagation={() => {
			selected = [];
		}}
	>
		<div
			class="relative flex w-full flex-wrap justify-items-center gap-5 justify-self-center p-5"
		>
			{#await dir.files}
				Loading...
			{:then val}
				{#each val as e, i}
					{#if e.metadata && e.name != '.emptyFolderPlaceholder' && e.name != '_empty.txt'}
						{@const name = e.name.split('.')}
						<!-- {void console.log(name)} -->
						{#if !/_400|_800/.test(name[0]) || opt_view}
							<button
								class="relative flex aspect-square w-[14.28%] min-w-60 max-h-60 flex-col border-2 justify-between overflow-hidden {selected.includes(
									i
								)
									? 'border-indigo-500 bg-indigo-100'
									: 'border-slate-200 bg-white'}   hover:border-black focus:border-indigo-500 active:border-indigo-500"
								on:dblclick|stopPropagation={(e) => {
									if (drawer) {
										let url = encodeURI(
											dir.address +
												dir.files[selected[0]].name
										);
										action(url);
									} else {
										lbox = true;
									}

									//galleryModal = true;
								}}
								on:click|stopPropagation={(e) => {
									if (e.shiftKey) {
										if (i < selected[selected.length - 1]) {
											let end =
												selected[selected.length - 1];
											for (
												let index = i;
												index <= end;
												index++
											) {
												if (!selected.includes(index))
													selected = [
														...selected,
														index,
													];
											}
										} else {
											for (
												let index =
													selected[
														selected.length - 1
													];
												index <= i;
												index++
											) {
												if (!selected.includes(index))
													selected = [
														...selected,
														index,
													];
											}
										}
									} else if (e.ctrlKey) {
										if (!selected.includes(i))
											selected = [...selected, i];
									} else {
										selected = [i];
									}
								}}
							>
								{#if name[1] == 'webp'}
									<div
										class="absolute right-2 top-2 z-10 rounded-full bg-sky-500 p-1 text-white hover:shadow-xl hover:shadow-black"
									>
										<Icon
											icon="mdi:camera-burst"
											class="text-xl"
										/>
									</div>
									<Tooltip class="z-10 max-w-max" type="light"
										>This image is optimized to several
										sizes</Tooltip
									>
								{/if}
								<div
									class="absolute z-10 bg-slate-900 px-2 uppercase text-white"
								>
									{name[1]}
								</div>
								<div
									class="absolute bottom-8 right-0 z-10 bg-black px-1 text-xs uppercase text-white"
								>
									{humanFileSize(e.metadata.size, true)}
								</div>
								<img
									src={dir.address +
										e.name +
										'?nocache=' +
										cache_timestamp}
									alt=""
									class="absolute z-0 h-full w-full object-cover"
								/>
								<button
									class="absolute bottom-0 line-clamp-1 flex h-8 w-full cursor-pointer items-center bg-white p-1 text-left text-xs hover:bg-slate-200"
									on:dblclick|stopPropagation|preventDefault={() => {
										let rename = prompt('Insert new name');
										if (!rename) return null;
										files_rename(rename);
									}}
								>
									{name[0]}
								</button>
							</button>
						{/if}
					{:else}
						<button
							class="relative flex aspect-square w-[14.28%] min-w-60 max-h-60 flex-col border-2 justify-between overflow-hidden {selected.includes(
								i
							)
								? 'border-indigo-500 bg-indigo-100'
								: 'border-slate-200 bg-white'}   hover:border-black focus:border-indigo-500 active:border-indigo-500"
							on:dblclick|stopPropagation={(x) => {
								if (
									![
										'.emptyFolderPlaceholder',
										'_empty.txt',
									].includes(e.name)
								) {
									let n = e.name;
									dir.files = [];
									path = path + e.name + '/';
									dir.address = dir.address + e.name + '/';
									goto('?path=' + path);
									folder_read();
								} else {
									let p = path.split('/');
									p = p[p.length - 2];

									dir.files = [];
									path = path.replace(p + '/', '');
									dir.address = dir.address.replace(
										p + '/',
										''
									);
									goto('?path=' + path);
									folder_read();
								}
							}}
						>
							<div
								class="absolute z-10 bg-slate-900 px-2 uppercase text-white"
							></div>
							<div
								class="absolute bottom-8 right-0 z-10 bg-black px-1 text-xs uppercase text-white"
							>
								Folder
							</div>
							<div
								class="absolute flex h-full w-full items-center justify-center text-8xl text-orange-400"
							>
								<Icon
									icon={![
										'.emptyFolderPlaceholder',
										'_empty.txt',
									].includes(e.name)
										? 'mdi:folder'
										: 'mdi:folder-arrow-up'}
								/>
							</div>

							<span
								class="absolute bottom-0 line-clamp-1 flex h-8 w-full items-center bg-white p-1 text-left text-xs"
							>
								{#if !['.emptyFolderPlaceholder', '_empty.txt'].includes(e.name)}
									{e.name}
								{:else}
									Go back
								{/if}
							</span>
						</button>
					{/if}
				{/each}
			{/await}
		</div>
		{#if selected.length > 0}
			<div
				class="absolute bottom-0 left-0 flex bg-black bg-opacity-50 px-2 text-white"
			>
				{selected.length} file selected
			</div>
		{/if}

		{#if loading}
			<div
				class="absolute left-0 top-0 flex h-full w-full items-center justify-center bg-opacity-50 backdrop-blur-sm"
			>
				<div class="flex flex-col items-center justify-center gap-5">
					<Icon
						icon="line-md:loading-loop"
						class="text-7xl text-indigo-500"
					/>
					<div class="text-base text-slate-400">{loading_msg}</div>
				</div>
			</div>
		{/if}
	</div>

	<!-- Footer -->
	<div
		class="relative flex h-12 w-full items-center justify-end border-t px-5"
	>
		{#if files.length > 0}
			<div class="flex w-full items-center justify-between gap-2">
				<div
					class="justify-left flex h-4 w-[500px] overflow-hidden rounded-lg border text-xs"
				>
					<div
						style:width={(500 / files.length) *
							(files_uploaded + 1) +
							'px'}
						class="w-[0px] bg-indigo-500 duration-500"
					/>
				</div>
				<div>
					Uploading {files_uploaded + 1} of {files.length}
				</div>
			</div>
		{/if}
		{#if loading}
			{loading_msg}
		{/if}
		{message}
	</div>

	<Modal
		type="light"
		color="light"
		bind:open={lbox}
		size="xl"
		autoclose
		defaultClass="!bg-transparent !border-0 shadow-none"
		backdropClass="fixed inset-0 z-50 bg-gray-900 bg-opacity-50 dark:bg-opacity-80 backdrop-blur-sm"
	>
		<img
			src={dir.address + dir.files[selected[0]].name}
			alt="Selected media"
			class="mx-auto my-auto max-w-3xl cursor-pointer rounded-xl duration-500"
		/>
		<div
			href={dir.address + dir.files[selected[0]].name}
			class="-mt-2 flex w-full justify-center text-xs"
		>
			{dir.address + dir.files[selected[0]].name}
		</div>
	</Modal>
</div>
<!-- {#if lbox}
	<div
		class="absolute left-0 top-0 z-50 flex h-full w-full cursor-default items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm"
		on:click|stopPropagation={() => {
			lbox = false;
		}}
		on:keydown={() => {}}
		role="button"
		tabindex=""
	>
		<span
			class="absolute right-0 top-0 m-5 cursor-pointer rounded-lg p-2 text-white duration-300 hover:bg-slate-300 hover:text-black"
		>
			<Icon icon="mdi:close" class="text-2xl" />
		</span>
		<div
			href={dir.address + dir.files[selected[0]].name}
			on:click|stopPropagation|preventDefault={() => {}}
			on:keydown={() => {}}
			role="button"
			tabindex=""
			class="absolute left-0 top-0 bg-black px-2 py-1 text-xs text-slate-200"
		>
			{dir.address + dir.files[selected[0]].name}
		</div>
		<img
			src={dir.address + dir.files[selected[0]].name}
			alt="Selected media"
			class="mx-auto my-auto max-w-3xl cursor-pointer duration-500 hover:scale-110"
		/>
	</div>
{/if} -->
