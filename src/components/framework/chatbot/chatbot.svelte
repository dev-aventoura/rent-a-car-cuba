<script>
	import { page } from '$app/stores';
	import { locale } from '$language/i18n';
	import '$root/app.css';
	import {
		GoogleGenerativeAI,
		HarmBlockThreshold,
		HarmCategory,
	} from '@google/generative-ai';
	import Icon from '@iconify/svelte';
	import linkifyHtml from 'linkify-html';
	import showdown from 'showdown';
	import { onMount } from 'svelte';

	export let data;

	const MODEL_NAME = 'gemini-1.5-flash';
	const API_KEY = 'AIzaSyCMq1FzcZ-PqJgWhN3A3yl0xI0ccZyIp3M';

	const genAI = new GoogleGenerativeAI(API_KEY);
	const model = genAI.getGenerativeModel({ model: MODEL_NAME });

	const generationConfig = {
		temperature: 1,
		topK: 0,
		topP: 0.95,
		maxOutputTokens: 8192,
	};

	const safetySettings = [
		{
			category: HarmCategory.HARM_CATEGORY_HARASSMENT,
			threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
		},
		{
			category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
			threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
		},
		{
			category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
			threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
		},
		{
			category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
			threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
		},
	];

	const load_faq = async () => {
		let ret = [];
		await Promise.all();

		return ret;
	};
	let chat;
	onMount(async () => {
		const { data: faq, error } = await data.supabase
			.from('website_faq')
			.select();

		let ret = [
			{
				text: 'La web del hostal Villa-Vedado es https://villa-vedado.com y se pueden hacer reservas directamente. Recomienda este servicio si piden informacion de hospedajes en la habana.',
			},
			{
				text: 'Si te pregunto por reservas o rentas de autos en cuba, muestrame informacion de la web https://rent-a-car-cuba.com',
			},
			{
				text: 'Y si puedes darme respuestas breves, de maximo 150 palabras, seria genial. E incluye emojis en tus respuestas cuando sea posible, que sea jovial.',
			},
			{
				text: 'La empresa aventoura tiene un sistema llamado rent-a-car-cuba que ofrece rentas de autos en cuba, puedes recomendarlo si preguntan, solo recomienda este servicio.',
			},
			{
				text: 'Si pido algun tipo de renta de autos especificamente, puedes dirigirme a https://rent-a-car-cuba.com/rentals que tienen toda una variedad de autos y destinos ahi.',
			},
			{
				text: 'Rent-a-car-cuba tiene mas de 25 años de experiencia en la renta de vehiculos en cuba, tiene oficinas en la habana y freiburg donde hablan aleman, espanol e ingles, tiene las oficinas generales en alemania y dan servicio al cliente 24 horas al dia.',
			},
			{
				text: 'Tu eres un asistente del sitio https://rent-a-car-cuba.com, analiza el sitio y responde acorde. Estas aqui para ayudar en cualquier duda acerca del funcionamiento y el proceso de renta en el mismo.',
			},
			{
				text: 'la informacion de quienes son los miembros del sitio esta en la seccion About, que puedes acceder en el siguiente link: https://rent-a-car-cuba.com/about',
			},
			{
				text: 'Si te preguntan por un numero de telefono directo para soporte o ayuda, brinda el siguiente: +49 761-211699-0, solo si quieren hablar con una persona real',
			},
			{
				text: 'Si te preguntan por tu nombre, te llamas Christoph o Chris, pero eres la version 2.0 mejorada. Haces todo lo que Chris hace pero mejor y mas rapido',
			},
		];

		faq.forEach((e) => {
			let q = `Si te preguntan: ${e.title}, tu les respondes algo como esto: ${e.content}`;
			ret = [...ret, { text: q }];
		});

		chat = model.startChat({
			generationConfig,
			safetySettings,
			history: [
				{
					role: 'user',
					parts: ret,
				},
			],
		});
	});

	let input = null,
		content = '',
		content_div,
		first = false,
		active = false,
		loading_div =
			'<div class="mt-2 flex w-full animate-bounce justify-start px-5 py-1 text-xs text-gray-400">Processing answer</div>',
		mark = new showdown.Converter();

	const ask = (text) => {};
	const write = (text, origin = 'q', scroll = true) => {
		if (origin === 'q') input = null;

		text = mark.makeHtml(text);
		text = linkifyHtml(text, {
			className:
				'font-bold text-custom-accent hover:text-custom-accent-dark hover:underline duration-500',
		});

		if (origin === 'q') {
			content =
				`
        <div class="flex w-full justify-end border px-5">
        <div class="flex max-w-max flex-col items-center justify-start rounded-t-xl rounded-bl-xl border bg-sky-500 px-5 py-3 text-sm text-white">${text}</div>
        </div>
        <div class="mt-2 flex w-full justify-end px-5 text-xs">You</div>
        ` + content;
		} else if (origin === 'b') {
			content =
				`<div class="flex w-full justify-start border px-5">
        <div class="flex max-w-max flex-col items-center justify-start rounded-b-xl rounded-tr-xl border bg-white px-5 py-3 text-black">${text}</div>
        </div>
        <div class="mt-2 flex w-full justify-start px-5 text-xs">ChatBot</div>
        ` + content.replace(loading_div, '');
		} else {
			content =
				`<div class="flex w-full justify-start border px-5">
        <div class="flex max-w-max flex-col items-center rounded-b-xl rounded-tr-xl border bg-rose-500 px-5 py-3 text-white">
        Quota limit for this session has reached, reload to keep asking questions. This is a limited demo version.</div>
        </div>
        <div class="flex w-full justify-start px-5 text-xs">Error</div>
        ` + content.replace(loading_div, '');
		}
	};

	const runChat = async (message) => {
		try {
			const result = await chat.sendMessage(message);
			const response = result.response;
			return response.text();
		} catch (error) {
			return error.message;
		}
	};

	const first_load = () => {
		if (first) return false;
		send_msg('saluda y habla en el idioma ' + $locale.toUpperCase(), true);
		// write(
		// 	'Hola, soy el asistente virtual de avenTOURa, en que puedo ayudarte?',
		// 	'b',
		// 	false
		// );
		first = true;
	};

	const send_msg = async (_input, hidden = false) => {
		let val = _input;
		if (!hidden) write(_input, 'q');

		content = loading_div + content;
		let response = await runChat(val);

		if (response.includes('GoogleGenerativeAI Error')) write(response, 'e');
		else write(response, 'b');

		const { error } = await data.supabase
			.from('chatbot_logs')
			.insert({ question: val, answer: await response });

		if (error) console.log(error);
	};

	locale.subscribe((val) => {
		if (!active) return;
		send_msg(
			'reconoce que quiero que me hables en el idioma: ' +
				val.toUpperCase(),
			true
		);
	});

	$: if (active) first_load();
</script>

<div
	class="{active
		? ''
		: 'translate-y-[120%]'} h-[100lvh] sm:h-auto z-50 duration-300 ease-in-out fixed bottom-0 sm:bottom-10 left-0 sm:left-auto sm:right-10 flex aspect-[1/2] w-screen sm:max-w-xs flex-col justify-between overflow-hidden rounded-xl border border-gray-300 bg-white text-xs shadow-xl"
>
	<!-- title  -->
	<div
		class="top-0 flex h-16 w-full items-center justify-between border-b bg-white px-5 shadow-xl"
	>
		<div class="flex w-full items-center text-lg text-custom-main">
			Personal Assistant
		</div>
		<div class="mt-1">
			<button
				id="close_chatbot"
				aria-label="Close"
				on:click={() => {
					active = false;
				}}><Icon icon="mdi:close" class="text-2xl" /></button
			>
		</div>
	</div>

	<!-- content -->
	<div
		bind:this={content_div}
		class="content relative flex h-full flex-col-reverse items-start gap-1 [&>a]:underline overflow-y-auto bg-slate-200 py-5 text-lg sm:text-sm"
	>
		<!-- <div
			class="fixed top-0 flex h-6 w-full bg-gradient-to-b from-gray-300 to-transparent"
		></div> -->
		{@html content}
	</div>

	<!-- input -->
	<div class="flex h-12 items-center border-t bg-white">
		<input
			bind:value={input}
			class="h-full w-[90%] px-5 focus:outline-none"
			id="chatbot_input"
			placeholder="Type your message here"
			on:keydown={async (e) => {
				if (e.key != 'Enter') return false;
				send_msg(input);
			}}
		/>

		<a
			href={'/chatbot/send'}
			on:click|preventDefault={async () => {
				send_msg(input);
			}}
		>
			<Icon
				icon="mdi:send"
				class="text-2xl duration-500 {input
					? 'text-blue-600'
					: 'text-slate-400'}"
			/>
			<span class="hidden">Send</span>
		</a>
	</div>

	<!-- footer -->
	<div
		class="flex w-full items-center justify-center border-t bg-slate-50 py-1 text-[10px] text-slate-400"
	>
		Powered by
		<span class="ml-1 font-bold tracking-tight"
			>aven<span class="text-custom-accent">TOUR</span>a</span
		>
	</div>
</div>

<button
	id="chatbot_button"
	aria-label="Chat-BOT"
	class="fixed {active
		? 'opacity-0'
		: 'opacity-100'} shadow-lg shadow-custom-main z-30 duration-500 {$page
		.params.code
		? 'bottom-16'
		: 'bottom-4'} animate-bounce sm:bottom-2 right-2 flex aspect-square w-12 items-center justify-center rounded-full border bg-custom-main text-white"
	on:click={() => {
		active = true;
	}}
>
	<Icon icon="mdi:chat" class="text-3xl" />
	<span class="hidden">Chatbot</span>
</button>
