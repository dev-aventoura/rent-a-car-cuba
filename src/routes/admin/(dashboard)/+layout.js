// src/routes/+layout.js
import { PUBLIC_SITE_NAME, PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { options } from '$lib/store/options';
import { createSupabaseLoadClient } from '@supabase/auth-helpers-sveltekit';

export const load = async ({ fetch, data, depends }) => {
    depends('supabase:auth')

    const supabase = createSupabaseLoadClient({
        supabaseUrl: PUBLIC_SUPABASE_URL,
        supabaseKey: PUBLIC_SUPABASE_ANON_KEY,
        event: { fetch },
        serverSession: data.session,
    })

    const site_name = PUBLIC_SITE_NAME;
    const { data: { session } } = await supabase.auth.getSession()
    const { data: _options } = await supabase.from('options').select();



    let _options_val = [];
    _options.forEach((e) => {
        _options_val = [..._options_val, { code: e.code, value: e.value }]
    })

    options.set(_options_val);

    return { supabase, session, site_name }
}