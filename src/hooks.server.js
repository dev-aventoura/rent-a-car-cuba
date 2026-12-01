import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { createSupabaseServerClient } from '@supabase/auth-helpers-sveltekit';

export async function handle({ event, resolve }) {




    if (event.url.pathname.includes("/admin")) {

        event.locals.supabase = createSupabaseServerClient({
            supabaseUrl: PUBLIC_SUPABASE_URL,
            supabaseKey: PUBLIC_SUPABASE_ANON_KEY,
            event,
        })
        event.locals.getSession = async () => {
            const {
                data: { session },
            } = await event.locals.supabase.auth.getSession()
            return session
        }

        return resolve(event, {
            filterSerializedResponseHeaders(name) {
                return name === 'content-range'
            },
        })
    }

    // El idioma sale del primer segmento de la ruta; sin prefijo, español.
    const segment = event.url.pathname.split('/').filter(Boolean)[0];
    const lang = ['es', 'en', 'de'].includes(segment) ? segment : 'es';

    return await resolve(event, {
        transformPageChunk: ({ html }) => html.replace('%lang%', lang)
    });
}