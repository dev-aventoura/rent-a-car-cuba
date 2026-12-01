import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { rental } from '$lib/store/rental';
import { createSupabaseLoadClient } from '@supabase/auth-helpers-sveltekit';
import { redirect } from '@sveltejs/kit';
import { get } from 'svelte/store';

export const load = async ({ fetch, depends }) => {
    depends('supabase:auth')

    const supabase = createSupabaseLoadClient({
        supabaseUrl: PUBLIC_SUPABASE_URL,
        supabaseKey: PUBLIC_SUPABASE_ANON_KEY,
        event: { fetch },
    })

    let { newsletter } = get(rental), unique = false;
    if (!newsletter.email) throw redirect(307, "/");

    const { data: client, error } = await supabase.from('newsletter_list').insert(
        { email: newsletter.email, confirmed: false }
    );

    if (error?.message?.includes('unique')) unique = true;
    return { supabase, unique }
}