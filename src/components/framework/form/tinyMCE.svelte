<script>
	import { urltoFile } from '$lib/images';
	import Editor from '@tinymce/tinymce-svelte';
	import { onMount } from 'svelte';

	export let value = '';
	export let backend = null;

	let images = [];

	let path =
		backend?.storageUrl + '/object/public/static/media/upload/Articles';

	const image_upload_handler = (blob, progress) =>
		new Promise(async (resolve, reject) => {
			let _file = await urltoFile(blob.blobUri(), blob.filename());
			let _path = '_uploads/';

			let _progress = 0;
			let _int = setInterval(() => {
				if (_progress >= 90) clearInterval(_int);

				progress(_progress);
				_progress = _progress + 10;
			}, 500);

			const { data: upload_data, error } = await backend.storage
				.from('static')
				.upload(_path + _file.name, _file, {
					cacheControl: '3600',
					upsert: true,
				});

			progress(100);
			clearInterval(_int);
			resolve(
				backend.storageUrl + '/object/public/' + upload_data.fullPath
			);
		});

	onMount(async () => {
		if (!backend) return;

		// const { data: buckets, error_buckets } =
		// 	await backend.storage.listBuckets();
		const { data: files, error } = await backend.storage
			.from('static')
			.list('media/upload/Articles', {
				limit: 100,
				offset: 0,
				sortBy: { column: 'created_at', order: 'asc' },
			});

		files.forEach((e) => {
			if (e.name.includes('txt')) return false;
			images.push({
				title: e.name.split('.')[0],
				url: path + '/' + e.name,
			});
		});
	});
</script>

<Editor
	bind:value
	scriptSrc="/tinymce/tinymce.min.js"
	licenseKey="gpl"
	conf={{
		relative_urls: false,
		remove_script_host: false,
		toolbar:
			'undo redo print searchreplace spellcheckdialog formatpainter | blocks fontfamily fontsize | bold italic underline forecolor backcolor | link image addcomment showcomments  | alignleft aligncenter alignright alignjustify lineheight | checklist bullist numlist indent outdent | pagebreak nonbreaking | preview code help ',
		toolbar_sticky: true,
		toolbar_persist: true,
		toolbar_mode: 'wrap',
		statusbar: true,
		branding: false,
		plugins: [
			'image',
			'table',
			'link',
			'code',
			'preview',
			'lists',
			'advlist',
			'searchreplace',
			'help',
			'quickbars',
			'nonbreaking',
			'pagebreak',
		],
		image_list: images,
		automatic_uploads: true,
		images_upload_handler: image_upload_handler,
		images_reuse_filename: true,
		force_br_newlines: true,
		height: '75vh',
		resize: false,
		promotion: false,
	}}
/>
