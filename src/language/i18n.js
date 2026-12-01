
import { browser } from '$app/environment';
import { derived, get, writable } from 'svelte/store';
// import { load_translations } from './translations';
// let get_translations = async () => {
//     const module = await import('./translations');
//     return module.default;
// }

export const locale = writable('de');
export const translation = writable({})
export const locales = ['en', 'es', 'de'];

const translate = (locale, key, vars, forced = false) => {

    // Let's throw some errors if we're trying to use keys/locales that don't exist.
    // We could improve this by using Typescript and/or fallback values.
    if (!key) throw new Error('no key provided to $t()');
    if (!locale) throw new Error(`no translation for key "${key}"`);



    // let text = null;
    // Grab the translation from the translations object.
    // let translations = await load_translations();
    let text = get(translation)[locale][key];

    if (!text) {
        // text = `{${locale}.${key}}`;
        if (!forced) text = get(translation)['en'][key];
        if (browser) console.log(`no translation found for ${locale}.${key}, reverting to [EN] default locale`)
    }

    if (vars) {
        // Replace any passed in variables in the translation string.
        Object.keys(vars).map((k) => {
            console.log(text, k)
            const regex = new RegExp(`{{${k}}}`, 'g');
            text = text.replace(regex, vars[k]);
        });
    }
    if (!text) text = '';
    return text;
}

export const _ = derived(
    locale,
    ($locale) =>
        (key, vars = {}, forced) =>
            translate($locale, key, vars, forced)
);
