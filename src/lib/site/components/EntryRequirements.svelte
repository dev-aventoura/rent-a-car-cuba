<script>
	/**
	 * Requisitos de entrada a Cuba para el checkout.
	 *
	 * El texto legal procede del proveedor y solo está disponible en español:
	 * por eso se escribe aquí, sin traducir. El diccionario de la página solo
	 * aporta la interfaz (antetítulo, título, entradilla, títulos de los
	 * acordeones, botones y la nota de idioma para `en` y `de`).
	 */
	import Icon from '@iconify/svelte';
	import dict from '$lib/site/i18n/pages/entry-requirements.js';

	/** @type {string} */
	export let lang = 'es';

	const DVIajerosUrl = 'https://www.dviajeros.mitrans.gob.cu/inicio';
	const VisumPointUrl = 'https://www.visumpoint.de';

	/** Bloques del acordeón; cada `id` casa con la clave `section.<id>`. */
	const SECTIONS = [
		{ id: 'general', icon: 'mdi:passport' },
		{ id: 'form', icon: 'mdi:qrcode' },
		{ id: 'minors', icon: 'mdi:account-child-outline' },
		{ id: 'vaccines', icon: 'mdi:needle' },
		{ id: 'visa', icon: 'mdi:card-account-details-outline' },
		{ id: 'usa', icon: 'mdi:airplane' },
		{ id: 'notes', icon: 'mdi:information-outline' }
	];

	const paragraphClass = 'text-sm leading-relaxed text-[var(--site-ink-soft)]';
	const strongClass = 'font-semibold text-[var(--site-ink)]';
	const listClass = 'list-disc space-y-1.5 pl-5';
	const linkClass = 'text-[var(--site-primary)] underline underline-offset-2';

	$: page = dict[lang] ?? dict.es;
	$: tr = (key) => page[key] ?? dict.es[key] ?? key;
	$: sections = SECTIONS.map((section) => ({ ...section, title: tr(`section.${section.id}`) }));
	$: spanishOnly = Boolean(dict[lang]?.note);
</script>

<section class="site-card overflow-hidden" aria-labelledby="entry-requirements-title">
	<header class="border-b border-[var(--site-line)] bg-[var(--site-sand)]/60 px-5 py-6 sm:px-7 sm:py-7">
		<p class="site-eyebrow">{tr('eyebrow')}</p>
		<h2 id="entry-requirements-title" class="site-h2 mt-2">{tr('title')}</h2>
		<p class="site-lead mt-2 max-w-3xl">{tr('lead')}</p>
	</header>

	{#if spanishOnly}
		<div class="flex items-start gap-2.5 border-b border-[var(--site-line)] px-5 py-3 sm:px-7">
			<Icon icon="mdi:translate" class="mt-0.5 shrink-0 text-base text-[var(--site-teal)]" />
			<p class="text-xs leading-relaxed text-[var(--site-ink-soft)]">{tr('note')}</p>
		</div>
	{/if}

	<div class="divide-y divide-[var(--site-line)]">
		{#each sections as section, index (section.id)}
			<details class="group" open={index === 0}>
				<summary
					class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[var(--site-sand)]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--site-primary)] sm:px-7"
				>
					<span class="flex items-center gap-3">
						<Icon icon={section.icon} class="shrink-0 text-xl text-[var(--site-primary)]" />
						<span class="text-sm font-semibold leading-snug text-[var(--site-ink)] sm:text-base">
							{section.title}
						</span>
					</span>
					<Icon
						icon="mdi:chevron-down"
						class="shrink-0 text-lg text-[var(--site-ink-soft)] transition group-open:rotate-180"
					/>
				</summary>

				<div class="space-y-3 px-5 pb-6 pt-1 text-sm leading-relaxed text-[var(--site-ink-soft)] sm:px-7">
					{#if section.id === 'general'}
						<p class={paragraphClass}>
							Actualmente no existen restricciones debido a la pandemia de COVID-19. Sin embargo, esto
							puede cambiar en cualquier momento con poca antelación. Puede haber diferentes requisitos
							de entrada para los viajeros que sean ciudadanos del país de destino. Comuníquese con su
							misión diplomática local para obtener más información. La entrada es posible con los
							siguientes documentos de viaje:
						</p>
						<ul class={listClass}>
							<li>
								<strong class={strongClass}>Pasaporte:</strong> El documento de viaje debe ser válido por 6
								meses más allá del período de estadía.
							</li>
							<li>
								<strong class={strongClass}>Pasaporte infantil:</strong> El documento de viaje debe ser
								válido por 6 meses más allá del período de estadía.
							</li>
						</ul>
						<p class={paragraphClass}>
							Asegúrese de que sus documentos de viaje estén completos, en buen estado y tengan
							suficientes páginas en blanco. Todos los documentos deben presentarse en original y no deben
							haber sido ampliados, actualizados o alterados a mano.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Doble nacionalidad:</strong> Las personas que también tienen la
							ciudadanía del país de destino también requieren el pasaporte correspondiente para entrar y
							salir del país. Tenga en cuenta que las autoridades pueden tratar a las personas con doble
							nacionalidad de la misma manera que a los locales.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Identificación obligatoria:</strong> Los viajeros deben poder
							identificarse en todo momento y siempre deben llevar consigo su pasaporte o una copia del
							mismo.
						</p>
					{:else if section.id === 'form'}
						<p class={paragraphClass}>
							<strong class={strongClass}>Formulario de entrada:</strong> El siguiente formulario debe
							completarse dentro de las 48 horas antes del inicio del viaje:
							<a href={DVIajerosUrl} target="_blank" rel="noopener noreferrer" class={linkClass}
								>https://www.dviajeros.mitrans.gob.cu/inicio</a
							>. Se generará un código QR, que los viajeros deben presentar. Además, se recomienda llevar
							una impresión del formulario.
						</p>
						<a
							href={DVIajerosUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="site-btn site-btn-outline site-btn-sm"
						>
							<Icon icon="mdi:external-link" class="text-base" />
							{tr('action.form')}
						</a>
					{:else if section.id === 'minors'}
						<p class={paragraphClass}>
							<strong class={strongClass}>Menores de edad:</strong> Se requieren o recomiendan los
							siguientes documentos:
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Se requieren los siguientes documentos:</strong>
						</p>
						<ul class={listClass}>
							<li>Documento de identificación</li>
						</ul>
						<p class={paragraphClass}>
							<strong class={strongClass}>Se recomiendan los siguientes documentos:</strong>
						</p>
						<ul class={listClass}>
							<li>
								Formulario de consentimiento firmado del tutor(es) legal(es) (en inglés), para menores
								que viajan solos o acompañados por un solo padre
							</li>
						</ul>
						<p class={paragraphClass}>
							Los viajeros menores de edad que también poseen la ciudadanía cubana requieren un permiso
							notariado para salir del país si no están acompañados por ambos tutores legales.
						</p>
					{:else if section.id === 'vaccines'}
						<p class={paragraphClass}>
							<strong class={strongClass}
								>Las siguientes vacunas son obligatorias para entrar en el país:</strong
							>
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Fiebre amarilla:</strong> La vacunación contra la fiebre amarilla
							solo es necesaria si se entra en el país desde zonas infectadas por la fiebre amarilla. Se
							debe presentar el correspondiente comprobante. Países actuales con riesgo de infección por
							fiebre amarilla según la OMS:
							<a
								href="https://www.passolution.de/gelbfieberinfektionsgebiete"
								target="_blank"
								rel="noopener noreferrer"
								class={linkClass}>https://www.passolution.de/gelbfieberinfektionsgebiete</a
							>
							. La vacunación es obligatoria para todos los viajeros mayores de 9 meses. Esto también se
							aplica a las estancias de tránsito de más de 12 horas en el aeropuerto de un país que sea
							zona de infección por fiebre amarilla. Sin embargo, también se pueden realizar controles
							después de estancias de tránsito más cortas.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}
								>Se recomiendan las siguientes vacunas para entrar en el país:</strong
							>
						</p>
						<ul class={listClass}>
							<li>Vacunas de acuerdo con las recomendaciones de la OMS para la inmunización sistemática</li>
							<li>Hepatitis A</li>
							<li>Hepatitis B, para estancias prolongadas o exposición especial</li>
							<li>Fiebre tifoidea</li>
							<li>Cólera</li>
							<li>Rabia, para estancias prolongadas o exposición especial</li>
							<li>Dengue, para estancias prolongadas o exposición especial</li>
						</ul>
						<p class={paragraphClass}>
							<strong class={strongClass}>Sarampión:</strong> La Organización Mundial de la Salud (OMS) ha
							declarado que la falta de vacunación contra el sarampión es una amenaza para la salud
							mundial. Tanto los niños como los adultos deben comprobar su protección vacunal y
							completarla si es necesario.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Dengue:</strong> existe riesgo de contraer dengue. Los virus del
							dengue se transmiten por mosquitos diurnos. No existe profilaxis farmacológica ni tratamiento
							específico. Por lo tanto, los viajeros deben prestar especial atención a la protección
							constante contra los mosquitos. Esto también incluye llevar consigo un repelente especial
							para mosquitos.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Mujeres embarazadas:</strong> tenga en cuenta que existen los
							siguientes riesgos para la salud para las mujeres embarazadas:
						</p>
						<ul class={listClass}>
							<li>Virus del Zika</li>
							<li>Fiebre chikungunya</li>
						</ul>
						<p class={paragraphClass}>
							<strong class={strongClass}>Niños:</strong> tenga en cuenta que existen los siguientes riesgos
							para la salud para los niños:
						</p>
						<ul class={listClass}>
							<li>Dengue</li>
						</ul>
						<p class={paragraphClass}>
							<strong class={strongClass}>Nota importante:</strong> Al entrar en Cuba, se le harán preguntas
							sobre su estado de salud y actividades de viaje actuales. Si los viajeros han estado en los
							siguientes países o en sus aeropuertos en los últimos 21 días antes de entrar en Cuba, estarán
							sujetos a cuarentena: Guinea, Liberia, Mali y Sierra Leona.
						</p>
					{:else if section.id === 'visa'}
						<p class={paragraphClass}>
							<strong class={strongClass}>No se requiere visa de tránsito.</strong>
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Mapa turístico:</strong> Los viajeros que requieran una tarjeta de
							turista deben poder mostrarla en tránsito.
						</p>
						<p class={paragraphClass}>
							No se requiere visado si el viaje no va a durar más de 90 días. Si su viaje previsto es de más
							de 90 días, infórmese con suficiente antelación sobre las diferentes opciones para obtener un
							visado.
						</p>
						<p class={paragraphClass}>
							Para entrar en Cuba se necesita una tarjeta de turista, siempre que la estancia no supere los
							90 días. Esta debe solicitarse en la embajada antes del inicio del viaje; en caso necesario,
							la solicitud también puede realizarse ante la compañía aérea. Algunos operadores turísticos
							también ofrecen la venta de la tarjeta de turista o ya la han incluido en el precio del viaje
							(consulte la información proporcionada por el operador turístico correspondiente).
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Nuevo procedimiento de solicitud:</strong> En el futuro, la tarjeta
							de turista será sustituida por una visa electrónica. Esta se puede solicitar en línea en el
							siguiente enlace:
							<a
								href="https://visasonline.cubaminrex.cu/es"
								target="_blank"
								rel="noopener noreferrer"
								class={linkClass}>https://visasonline.cubaminrex.cu/es</a
							>
							. Actualmente no hay información sobre la introducción oficial del nuevo procedimiento de
							solicitud. Póngase en contacto con su misión diplomática local en el extranjero para averiguar
							cómo puede obtener su tarjeta de turista o visa electrónica.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Nota:</strong> La estancia con la tarjeta de turista puede
							prorrogarse una vez por otros 90 días. Para viajes de larga duración, es necesario solicitar
							previamente un visado en la embajada.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Atención:</strong> Para entrar en Cuba es necesario contar con un
							seguro médico internacional privado. Es suficiente llevar consigo como prueba la póliza de
							seguro, el certificado de seguro o la tarjeta de seguro. Se recomienda obtener una póliza
							adjunta en español de la compañía de seguros correspondiente. Si no se puede presentar el
							seguro correspondiente, se debe contratar un seguro médico que cubra la duración de la estancia
							al entrar en el país.
						</p>
						<p class={paragraphClass}>
							Recomendamos solicitar un visado a través de nuestro socio visumPOINT. Introduciendo el código
							PASSOLUTION recibirá un 10% de descuento. Vaya al proveedor:
							<a href={VisumPointUrl} target="_blank" rel="noopener noreferrer" class={linkClass}
								>www.visumpoint.de</a
							>
						</p>
						<a
							href={VisumPointUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="site-btn site-btn-outline site-btn-sm"
						>
							<Icon icon="mdi:external-link" class="text-base" />
							{tr('action.visa')}
						</a>
					{:else if section.id === 'usa'}
						<p class={paragraphClass}>
							<strong class={strongClass}>Viajes a los EE. UU.:</strong> Según las regulaciones actuales de
							los EE. UU., los viajeros no pueden viajar desde Cuba a los EE. UU. con fines turísticos. Para
							viajes que no sean turísticos, consulte con anticipación las regulaciones de entrada actuales
							con su embajada local.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Entrada desde/hacia EE. UU.:</strong> Según la normativa
							estadounidense vigente, no se permite entrar en Cuba a través de EE. UU. con fines turísticos
							ni viajar desde Cuba a EE. UU. Para viajes que no sean turísticos, consulte con antelación la
							normativa de entrada vigente en su embajada local. Además, los viajeros que planeen viajar a
							EE. UU. después de una estancia en Cuba deben llevar un registro de sus actividades en Cuba y
							conservar los recibos correspondientes. Los documentos deben conservarse durante cinco años y
							deben presentarse a las autoridades estadounidenses si se los solicitan.
						</p>
					{:else if section.id === 'notes'}
						<p class={paragraphClass}>
							<strong class={strongClass}>Disposiciones generales</strong>
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Requisitos de la aerolínea:</strong> Infórmese con su aerolínea
							sobre los documentos que debe llevar antes de viajar. En casos individuales, los requisitos de
							las aerolíneas pueden diferir de las regulaciones gubernamentales.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Documentos reportados como perdidos/robados:</strong> No es
							aconsejable ingresar al país con documentos que hayan sido reportados como perdidos/robados. Es
							posible que estos aún sean reportados como perdidos/robados en el sistema de control
							fronterizo y se le pueda negar la entrada.
						</p>
						<p class={paragraphClass}>
							<strong class={strongClass}>Disposiciones finales:</strong> Tenga en cuenta que los consejos de
							salud siempre dependen del estado de salud individual del viajero y no reemplazan la consulta
							con un médico o especialista en medicina tropical. En general, los consejos de salud se basan
							en la información oficial proporcionada por la Organización Mundial de la Salud (OMS). Se
							pueden realizar controles de salud y pruebas de COVID-19 a la entrada. Si los viajeros dan
							positivo, se pueden tomar medidas adicionales. Los requisitos de entrada, visado y vacunación
							pueden cambiar con poca antelación o pueden darse excepciones individuales. Solo la misión
							diplomática responsable en el extranjero puede hacer declaraciones jurídicamente vinculantes o
							proporcionar información más allá de la que se indica aquí. Infórmese con suficiente
							antelación.
						</p>
						<p class={paragraphClass}>Estado de los datos de: 13.06.2024 00:18</p>
						<p class={paragraphClass}>
							Para clientes de: avenTOURa GmbH, Rehlingstr. 17, 79100 Friburgo
						</p>
					{/if}
				</div>
			</details>
		{/each}
	</div>
</section>
