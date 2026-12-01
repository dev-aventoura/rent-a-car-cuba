import { md5 } from 'js-md5';
import { get } from 'svelte/store';
import { options_get } from './store/options';
import { rental } from './store/rental';

export const getRandomNumber = (min = 1, max = 10) => {
    return Math.floor(Math.random() * (max - min + 1) + min)
}

export const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

export const date_diff = (date1, date2) => {
    date2 = date2.add(2, 'h');
    let diff = date1.diff(date2, 'd', true);

    return Math.ceil(diff * -1) - 1;
};

export const getProfileInfo = (_email, _avatar = true, _size = 64) => {
    let _profileHash = md5(_email);

    if (_avatar) return "https://gravatar.com/avatar/" + _profileHash + '?s=' + _size + '&d=https%3A%2F%2Fui-avatars.com%2Fapi%2F/' + _email + '/32';
}

export const calculate_price = (val, _string = true, round = false) => {

    let _rental = get(rental);

    // console.log(get(rental));
    val = Number(val);
    if (rental.discount != "") val = Math.ceil(val - (val * (_rental.discount_percent / 100)));
    if (round) val = Math.ceil(val);

    if (_string && Boolean(options_get('integration.decimal_separation')))
        val = val.toLocaleString();

    return val;
};

export const checkArray = (_var) => {
    if (Array.isArray(_var) && _var.length > 0) return true;

    return false
}

export let discounts = [
    { code: 'rac2024', value: '5', real_value: 5 },
    { code: 'welcome-10', value: '10', real_value: 10 }
];

export let countryAPI = 'https://countries.dev/'