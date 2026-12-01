import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { options } from '$lib/store/options';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY)



export const load = async () => {

    const { data: _lang } = await supabase
        .from('site_language')
        .select();
    const { data: _options } = await supabase.from('options').select();

    // Initialize Options
    let _options_val = [];
    _options.forEach((e) => {
        _options_val = [..._options_val, { code: e.code, value: e.value }];
    });
    options.set(_options_val);


    return { supabase, _lang, _options }
}

console.warn = () => { };