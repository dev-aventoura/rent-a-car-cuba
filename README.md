# Rent a Car Cuba

Web pública de alquiler de coches en Cuba. SvelteKit + Tailwind, catálogo y precios en
tiempo real desde la API de **DigiTour** (avenTOURa), reservas persistidas en Supabase y
correo de confirmación con las plantillas que el equipo edita en el panel.

```
Navegador ──▶ SvelteKit (SSR) ──▶ API DigiTour v1   (coches, tarifas, reservas)
                    │
                    ├──────────▶ Supabase / PostgreSQL  (site_rental, site_clients)
                    └──────────▶ SMTP  (website_templates + options)
```

> El panel de administración (`/admin`) es independiente y no se ha modificado: sigue
> leyendo `site_rental` y `site_clients` con `@supabase/supabase-js`. Las reservas de la
> web aparecen ahí automáticamente.

---

## Qué hay dentro

| Capa | Dónde | Qué hace |
| --- | --- | --- |
| Cliente de la API | `src/lib/server/digitour.js` | Firma, reintentos, caché de catálogo y errores tipados |
| Base de datos | `src/lib/server/db.js` | Pool `pg` (reescribe la conexión directa de Supabase al pooler IPv4) |
| Reservas | `src/lib/server/bookings.js` | `site_clients` (upsert por correo) + `site_rental` con la forma que pinta el admin |
| Correo | `src/lib/server/mailer.js` | SMTP de `options`, plantilla `email_greetings_{es,en,de}` |
| Configuración | `src/lib/server/env.js` | Lectura y validación de variables privadas |
| Diseño | `src/lib/site/site.css` + `src/lib/site/components/` | Tokens, botones, campos, combobox, calendario, tarjetas |
| i18n | `src/lib/site/i18n/` | Textos de interfaz en es / en / de |
| Catálogo del sitio | `src/lib/site/locations.js`, `extras.js` | Puntos de recogida y servicios adicionales |
| Analítica | `src/lib/site/analytics.js` + `CookieConsent.svelte` | GA4 solo con consentimiento, page views SPA y eventos del embudo |

### Rutas

| Ruta | Descripción |
| --- | --- |
| `/{lang}` | Portada: héroe, buscador, flota destacada, ventajas, opiniones y guías |
| `/{lang}/rental` | Resultados con precio por fechas y horas (`from`, `to`, `pickup`, `dropoff`, `ptime`, `dtime`) |
| `/{lang}/rental/{slug}` | Detalle con tarifas, condiciones y panel de reserva editable |
| `/{lang}/booking?car=…&from=…&to=…&ptime=…&dtime=…` | Datos del conductor y confirmación |
| `/{lang}/booking/{ref}` | Confirmación con la referencia y los siguientes pasos |
| `/{lang}/about`, `/help`, `/info`, `/contact`, `/map`, `/legal`, `/privacy`, `/terms-of-use` | Contenido |

Idiomas: `es`, `en`, `de`, con `hreflang` y canonical en todas las páginas.

### Buscador

- **Punto de recogida** y, solo si se activa el interruptor *«Devolver en otro lugar»*,
  punto de devolución. Ambos salen de `GET /localities` (API): se deduplican por
  nombre + destino (el catálogo trae una fila por proveedor), se agrupan por destino y
  se pueden buscar por nombre, ciudad, dirección o proveedor.
- **Fechas**: un único campo abre el calendario de **easepick** en modo rango
  (`12 dic 2026 – 19 dic 2026`). Los valores ISO viajan en inputs ocultos, así que el
  formulario GET funciona sin JavaScript.
- Los puntos viajan como **id de localidad** (`?pickup=2059&dropoff=2059`); el servidor
  los resuelve y cae al aeropuerto de La Habana si el enlace no es válido.
- Las horas opcionales viajan como `ptime`/`dtime` (`HH:MM`, 24 h). El buscador de la
  portada usa `10:00` por defecto y es en el panel del detalle donde se ajustan; la URL
  conserva el rango completo (fechas + horas + puntos) entre páginas.
- Si la API de localidades falla, el buscador usa la lista curada de
  `src/lib/site/locations.js` para no quedarse sin selector.

---

## Analítica (Google Analytics 4) y cookies

- **ID**: `G-FCQQLVCRWM`, configurable con `PUBLIC_GA_MEASUREMENT_ID` (si está vacío se
  usa el del código). `PUBLIC_GA_DEBUG=true` —o `?ga_debug=1`— activa `debug_mode`
  para GA4 DebugView y deja los eventos en la consola.
- **Consentimiento (opt-in)**: GA4 **no se carga** hasta que el visitante acepta la
  categoría *analítica* del aviso de cookies (`vanilla-cookieconsent`, montado en
  `CookieConsent.svelte` desde el layout público). El aviso se reabre con
  **Configurar cookies** en el pie; al retirar el consentimiento se borran las cookies
  `_ga*` y se deja de medir. La política de privacidad lo describe en `/privacy`.
- **Qué se envía** (todos los eventos llevan `language`):
  - `page_view` en cada navegación (la web es una SPA: `afterNavigate`), con
    `page_location`, `page_title` y `page_referrer`.
  - `search` + `view_item_list` en `/rental` (fechas, horas, puntos, días, resultados e
    items) y `view_item_list` de la flota destacada en la portada.
  - `view_item` en la ficha y `select_item` al abrir un coche desde un listado.
  - `begin_checkout` al entrar al formulario de reserva y `purchase` en la confirmación
    (`transaction_id` = referencia; envía valor, moneda, coche, extras y fechas).
  - `generate_lead` al enviar el formulario de contacto y al completar el newsletter.
- **Verificación**: tras aceptar las cookies, en DevTools → Network aparece
  `https://www.googletagmanager.com/gtag/js?id=G-FCQQLVCRWM` y en `dataLayer` los
  eventos. El snippet `gtm.js?id=G-…` **no es válido**: GTM usa un ID `GTM-…` y GA4 se
  carga con `gtag/js?id=G-…` + `gtag('config', 'G-…')`. No se usan señales de
  publicidad (`allow_google_signals: false`).

---

## Puesta en marcha

Requisitos: Node 18+ y acceso a la API de DigiTour y a Supabase.

```bash
npm install
cp .env.example .env     # rellena AVENTOURA_API_TOKEN, Supabase y el resto
npm run dev              # http://localhost:5173
```

Variables imprescindibles (ver `.env.example`):

- `AVENTOURA_API_URL`, `AVENTOURA_API_TOKEN` — token **de servidor** con
  `catalog:read`, `bookings:write`, `customers:write`.
- `PRIVATE_SUPABASE_CONNECTION_STRING` — cadena PostgreSQL de Supabase.
- `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` — para el contenido y el admin.

Opcionales: `PUBLIC_GA_MEASUREMENT_ID` (por defecto `G-FCQQLVCRWM`), `PUBLIC_GA_DEBUG`
y `BOOKING_DRY_RUN=true`, que simula la reserva sin llamar a la API, sin escribir en
base de datos y sin enviar correos (útil para probar el formulario).

Comandos:

```bash
npm run dev       # desarrollo
npm run build     # build de producción (adapter-vercel)
npm run preview   # previsualizar el build
npm run check     # svelte-check
```

> En Windows, `npm run build` puede fallar en el último paso del adapter de Vercel con
> `EPERM: symlink`. El artefacto de SvelteKit ya está generado; es una limitación del
> sistema de archivos, no del código, y no ocurre en Vercel.

---

## Flujo de reserva

1. El usuario elige punto de recogida, devolución y fechas (calendario **easepick** con
   rango). El precio sale del catálogo de DigiTour para ese rango exacto, con la recogida
   y la devolución a las `10:00` por defecto.
2. En el detalle puede cambiar fechas, puntos y horas sin salir: el panel vuelve a pedir
   el precio (`GET /catalog/cars/{slug}?…&from_time=HH:MM&to_time=HH:MM`) y recalcula.
3. El formulario pide los datos del conductor. Al enviarlo, el servidor:
   1. crea la reserva en `POST /bookings` (la API **vuelve a cotizar**; nunca se envía un
      precio calculado en el cliente) con las fechas y las horas (`pickup_time`,
      `dropoff_time`) y `reference` para que reintentar sea idempotente;
   2. guarda el cliente y la reserva en Supabase;
   3. envía el correo de confirmación con la plantilla del panel y copia oculta a
      `options.email.greetings_cco`.
4. Si el correo falla, la reserva sigue siendo válida: se registra el error y el admin la
   ve igualmente.

La referencia de la reserva es **idempotente**: se deriva del coche, fechas, horas,
puntos, correo y extras, más la hora UTC (`RAC-AAAAMMDDHH-HASH`). Un doble clic, un
reintento del navegador o una recarga del formulario reutilizan la misma referencia, la
API devuelve la reserva que ya existe y la web no vuelve a guardarla ni a enviar el
correo. Además, la API deduplica envíos con la misma referencia (`identifier` único) y,
como segunda barrera, reservas idénticas del mismo cliente en los últimos 10 minutos.

La API aplica la misma regla de día extra que el admin de DigiTour: días = diferencia de
fechas + 1 cuando la hora de devolución es estrictamente más tarde que la de recogida.
Sin horas mantiene el cálculo anterior de solo fechas. La web solo muestra ese número de
días (y lo usa para los extras), nunca calcula precios.

Los extras viajan como solicitud (`special_requests` + `site_rental.extras`), no como
importe: la API no publica precios de extras y el proveedor los confirma al entregar el
coche.

---

## Datos y limitaciones conocidas de la API

- La API v1 expone `catalog`, `catalog/{type}/{slug}`, `localities`, `destinations`,
  `bookings` y `customers`. Los puntos de recogida se leen de `GET /localities` (con
  `GET /destinations` para traducir códigos); si la API falla, se usa la lista curada de
  `src/lib/site/locations.js` y se envían como texto libre (`pickup_location`).
- La API v1 acepta las horas opcionales `from_time`/`to_time` en `GET /catalog` y
  `GET /catalog/cars/{slug}`, y `pickup_time`/`dropoff_time` en `POST /bookings` (`HH:MM`,
  24 h). La regla de día extra es la misma que en el admin de DigiTour; sin horas la API
  mantiene el comportamiento anterior (solo diferencia de fechas).
- La API no devuelve amenities, categoría ni rating del coche: la ficha muestra lo que sí
  publica (proveedor, tarifas por tramo de días, temporadas y precio).
- El token del sitio no tiene `bookings:read`; por eso la confirmación se lee de Supabase.
- Supabase publica la conexión directa en `db.<ref>.supabase.co` (solo IPv6). `db.js` la
  reescribe al pooler IPv4 (`aws-0-<región>.pooler.supabase.com`) salvo que se defina
  `PRIVATE_SUPABASE_POOLER_URL`.

---

## Base de datos

Tablas que usa la web (el admin las lee igual):

- `site_clients` — una fila por correo (índice único `email`), actualizada en cada reserva.
- `site_rental` — una fila por reserva: fechas, horas, `trip_loc_departure`/`trip_loc_return`
  (`{ Code, Name, Loc, Desc, type, airport }`), `data` con la instantánea de la cotización,
  `extras`, `vendor`, `car_type`, `code`, `ref`, `price`, `currency`.
- `website_info`, `website_faq`, `website_team`, `website_reviews` — contenido del sitio.
- `website_templates`, `options` — plantillas de correo y configuración SMTP.

---

## Despliegue

El proyecto usa `@sveltejs/adapter-vercel` (runtime `nodejs22.x`, `maxDuration` 60 s) porque
la reserva necesita `pg` y SMTP en el servidor.

```bash
vercel --prod
```

Configura en el panel de Vercel todas las variables del `.env` (las `PRIVATE_*` como
secretas) antes del primer despliegue.

---

## Licencia

Proyecto privado de avenTOURa. Todos los derechos reservados, 2026.
