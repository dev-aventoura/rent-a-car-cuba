# Rent-a-Car-Cuba

Plataforma web de reserva de vehículos para Cuba. Construida con SvelteKit y Supabase. Los datos de vehículos, tarifas y puntos de recogida se sincronizan desde LogiTour, el sistema de gestión de avenTOURa, y se sirven al frontend a través de Supabase.

---

## Integración con LogiTour

Este proyecto es la cara pública del inventario gestionado en LogiTour. El flujo de datos es:

```
LogiTour (avenTOURa)  ->  Supabase (PostgreSQL)  ->  rent-a-car-cuba (SvelteKit)
                        sincronización periódica        REST API
```

LogiTour mantiene el inventario de vehículos, las tarifas por temporada, los proveedores y los puntos de recogida/devolución. Un proceso de sincronización vuelca estos datos en las tablas `database_rentals` y `database_rentals_locality` de Supabase. El frontend consulta únicamente Supabase, nunca LogiTour directamente. Esto da velocidad de respuesta, permite cachear y aísla el sistema interno de la exposición pública.

Cualquier operación de escritura (por ejemplo, confirmar una reserva) debe implementarse mediante un endpoint `+server.js` server-side que hable con LogiTour o con la API correspondiente, nunca desde el cliente.

---

## Funcionalidad

- Búsqueda de disponibilidad por fechas, horas y ubicación, con opción de ida o ida y vuelta.
- Selector de localidades con puntos de recogida y devolución: aeropuertos, hoteles y oficinas.
- Cálculo de precio según temporada, duración y categoría del vehículo.
- Extras configurables: conductor adicional, sillas infantiles, GPS, seguro, etc.
- Soporte de tres idiomas (español, inglés, alemán) y dos monedas (EUR, USD).
- Diseño responsive: drawers en móvil, layout con sidebar sticky en escritorio.
- Rutas con prefijo de idioma (`/es/`, `/en/`, `/de/`) para SEO.
- Eventos de analítica en Google Tag Manager (`view_item`, `begin_checkout`).

---

## Stack

| Capa            | Tecnología                       |
| --------------- | -------------------------------- |
| Framework       | SvelteKit + Vite                 |
| Estilos         | TailwindCSS + Flowbite Svelte    |
| Iconos          | Iconify (`@iconify/svelte`)      |
| Base de datos   | Supabase (PostgreSQL + REST API) |
| Origen de datos | LogiTour (avenTOURa)             |
| Fechas          | Day.js + @easepick/bundle        |
| Selects         | svelte-select                    |
| Gestos          | svelte-gestures                  |
| i18n            | Módulo propio (`$language/i18n`) |

---

## Estructura del proyecto

```
src/
├── assets/               Imágenes, cookies, configuración
├── components/
│   ├── design/           Componentes de diseño (banner, steps)
│   ├── framework/        Formularios, currency, i18n
│   └── rental/           Componentes del flujo de reserva
│       ├── header.svelte
│       ├── listing.svelte
│       └── details/
│           ├── side_info.svelte
│           ├── locality_select.svelte
│           ├── extras.svelte
│           └── [code]/+page.svelte
├── config/               Configuración global (site, amenities)
├── hooks/supabase/       index.js: get_rentals, get_localities, extract_data_rentals
├── lib/
│   ├── store/            Stores de Svelte (rental, options, drawer)
│   └── cookies.js
├── routes/(www)/[[lang]]/rental/  +page.svelte, [code]/+page.svelte
└── app.html
```

---

## Puesta en marcha

Requisitos: Node.js 18 o superior, pnpm (recomendado), y acceso a un proyecto Supabase con las tablas descritas más abajo, pobladas por el sincronizador de LogiTour.

```bash
git clone https://github.com/aventoura/rent-a-car-cuba.git
cd rent-a-car-cuba
pnpm install
cp .env.example .env
```

Variables de entorno necesarias en `.env`:

```dotenv
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxxx
```

Opcionales:

```dotenv
VITE_EXTRA_MAX=99
VITE_GTM_ID=GTM-XXXXXXX
```

La clave `publishable` de Supabase es pública. Cualquier operación privilegiada debe hacerse en un endpoint `+server.js` usando la `service_role` key, que nunca debe exponerse al navegador.

Comandos:

```bash
pnpm dev          Servidor de desarrollo (http://localhost:5173)
pnpm build        Build de producción
pnpm preview      Preview del build
pnpm check        Type-check con svelte-check
pnpm lint         ESLint + Prettier
pnpm format       Prettier sobre src/
```

---

## Base de datos

Las tablas las rellena el sincronizador de LogiTour. No conviene editarlas manualmente salvo para depurar.

### database_rentals

| Columna                  | Tipo        | Descripción                             |
| ------------------------ | ----------- | --------------------------------------- |
| id                       | bigint      | Clave primaria                          |
| tourplan_id / identifier | text        | Código externo del vehículo en LogiTour |
| name                     | text        | Nombre del modelo                       |
| category / type          | text        | Categoría (A, B, C…)                    |
| drive                    | text        | Transmisión (manual, automatic)         |
| media                    | jsonb       | Galería de imágenes                     |
| amenities                | jsonb       | Array de `{ code, description }`        |
| notes                    | jsonb       | Array de `{ code, text, active }`       |
| agency                   | jsonb       | `{ id, name, parent }` del proveedor    |
| location                 | jsonb       | `{ address, country }`                  |
| rating                   | jsonb       | `{ rate }`                              |
| rates                    | jsonb       | Estructura de tarifas por temporada     |
| featured / active        | boolean     | Indicadores de visibilidad              |
| created_at               | timestamptz | Fecha de creación                       |

Ejemplo de `rates`:

```jsonc
{
	"price_code": "USD",
	"currency": "USD",
	"period_xxx": {
		"code": "USD",
		"period_indefinite": false,
		"period_start": "2025-01-01",
		"period_end": "2025-12-31",
		"rates": [
			{ "min_SCU": 1, "max_SCU": 3, "sale": { "adult": 45.0 } },
			{ "min_SCU": 4, "max_SCU": 7, "sale": { "adult": 39.0 } },
		],
	},
}
```

### database_rentals_locality

| Columna                | Tipo    | Descripción                              |
| ---------------------- | ------- | ---------------------------------------- |
| id                     | bigint  | Clave primaria                           |
| supplier               | jsonb   | `{ id, code, name }` del proveedor       |
| name                   | text    | Nombre del punto                         |
| alt_name               | jsonb   | `{ es, en, de }` nombres traducidos      |
| location               | text    | Código de ciudad (por ejemplo CAV, CMW)  |
| type                   | text    | L (localidad), H (hotel), A (aeropuerto) |
| address                | text    | Dirección                                |
| phone                  | text    | Teléfono                                 |
| isFullHours            | boolean | Disponibilidad 24 horas                  |
| canPickUp / canDropOff | boolean | Operaciones permitidas                   |
| featured / active      | boolean | Indicadores de visibilidad               |

---

## Hooks de datos

Centralizados en `$lib/hooks/supabase/index.js`.

### get_rentals(trip_length, rate_code, code?, to?, pickup_date?)

Sin `code` devuelve un array con todos los rentals del listado. Con `code` devuelve un único objeto, pensado para la página de detalle. Calcula el precio aplicable según duración, código de tarifa y fecha de recogida, y lo adjunta en la propiedad `_price`.

### get_localities(supplier_id?, filters?)

Filtra por proveedor (`supplier->>id`) y opcionalmente por ciudad (`filters.location`) y por operación permitida (`filters.can_pick_up`, `filters.can_drop_off`).

### extract_data_rentals(row, full?)

Normaliza un row de Supabase al formato que consumen los componentes (`data.amenities`, `data.rates.symbol`, `data.vendor`, `data.notes`, etc.).

---

## Rutas

| Ruta                     | Descripción                                      |
| ------------------------ | ------------------------------------------------ |
| `/`                      | Página de inicio con buscador                    |
| `/rental`                | Listado de vehículos disponibles                 |
| `/rental/[code]`         | Detalle del vehículo, extras y resumen de precio |
| `/rental/[code]/confirm` | Confirmación de reserva                          |
| `/info`                  | Blog y artículos                                 |
| `/info/[permalink]`      | Artículo individual                              |
| `/help`                  | Página de ayuda                                  |
| `/about`                 | Página sobre el proyecto                         |

Todas admiten prefijo de idioma (`/es/`, `/en/`, `/de/`).

---

## Sistema de diseño

Colores personalizados definidos en `tailwind.config.js`: `custom-main`, `custom-secondary`, `custom-accent`, `custom-error`, `custom-success`, `custom-warning`.

Convenciones usadas en los componentes:

- Cards: `rounded-xl border border-slate-200 bg-white shadow-sm`.
- Headers flotantes sobre las cards: `<div class="absolute -top-2.5 right-4 bg-white px-2 text-xs font-semibold uppercase text-custom-main">`.
- Botones primarios: `rounded-lg bg-custom-main px-3 py-2 text-white hover:bg-custom-secondary`.
- Totales destacados: gradiente `from-custom-main to-custom-secondary` con badge blanco.

---

## Despliegue

Opciones recomendadas: Vercel o Cloudflare Pages.

```bash
# Vercel
vercel --prod

# Cloudflare Pages
pnpm build
wrangler pages deploy .svelte-kit/cloudflare
```

Hay que configurar las variables `VITE_*` en el panel del proveedor antes del primer despliegue.

---

## Contribuir

1. Fork del repositorio.
2. Crear una rama: `git checkout -b feat/nombre-del-cambio`.
3. Hacer commit siguiendo Conventional Commits: `git commit -m 'feat: añade X'`.
4. Push: `git push origin feat/nombre-del-cambio`.
5. Abrir un Pull Request.

---

## Licencia

Proyecto privado de avenTOURa. Todos los derechos reservados, 2026.

---

## Contacto

- avenTOURa: https://aventoura.de/
- LogiTour: sistema interno de avenTOURa, acceso restringido.
- Incidencias: https://github.com/aventoura/rent-a-car-cuba/issues
