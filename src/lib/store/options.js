import { writable } from 'svelte/store';

export const options = writable([])

export const drawer = writable({ search: true, menu: true });

export const options_get = (code) => {
    let value = null;
    options.subscribe((val) => {
        val.some((obj) => {
            if (obj.code == code) value = obj.value
        })
    })

    if (value == 'true' || value == "false")
        value = value == 'true' ? true : false;

    // if (typeof value == "boolean") console.log(typeof value, value)
    return value;
}

