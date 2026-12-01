// import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
// import { createClient } from '@supabase/supabase-js';
// const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY)

// export const load_translations = async () => {
//     let ret = { en: {}, es: [], de: [] };
//     const { data: lang, error } = await supabase
//         .from('site_language')
//         .select();
//     if (error) console.log(error);
//     lang.forEach((v) => {
//         ret['en'][v.code] = v.en ? v.en : '';
//         ret['es'][v.code] = v.es ? v.es : '';
//         ret['de'][v.code] = v.de ? v.de : '';
//     });

//     return ret;
// }

// let lang = load();
// let en = lang.en, de = lang.de, es = lang.es;


// import de from './messages/de.i18n.json';
// import en from './messages/en.i18n.json';
// import es from './messages/es.i18n.json';

// export default { en, es, de };
