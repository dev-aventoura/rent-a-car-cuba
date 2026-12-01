<script>
	import '$root/app.css';

	let response = null;

	const sendEmail = async () => {
		console.log('Sending email...');
		let data = {
			booking: {
				client: 'os.nesty@gmail.com',
				ref: 'asdasd123',
				trip_loc_departure: { Name: 'Hotel Farallon' },
				trip_loc_return: { Name: 'probando' },
			},
			personal: { name: 'Jose', phone: '+53 5 3498546' },
		};
		let res = await fetch('/api/email', {
			method: 'POST',
			body: JSON.stringify(data),
		});
		res = JSON.parse(await res.text());
		response = await res;
	};
</script>

<div class="flex h-full w-full flex-col items-center justify-end gap-5">
	<div class="flex w-full max-w-2xl flex-col gap-2">
		<div class="flex gap-5">
			<div
				class="flex flex-col gap-1 w-1/2 [&>input]:border [&>input]:px-2"
			>
				<input name="title" placeholder="title" />
				<input name="name" placeholder="name" />
				<input name="surname" placeholder="lastname" />
				<input required={true} name="email" placeholder="email" />
			</div>

			<div
				class="flex flex-col gap-1 w-1/2 [&>input]:border [&>input]:px-2"
			>
				<input name="pickup" placeholder="pickup" />
				<input name="dropoff" placeholder="dropoff" />
			</div>
		</div>
		<button
			on:click={() => {
				sendEmail();
			}}
			class="rounded border px-2 py-1 shadow-xl duration-300 hover:border-custom-accent"
			>Send Email</button
		>
	</div>

	<pre class="min-h-40 w-full border bg-slate-100">
        {response?.success}
    </pre>
</div>
