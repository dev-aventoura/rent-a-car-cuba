/**
 * @file src/lib/index.js
 * @description Utilidades compartidas. El panel (admin) usa `getProfileInfo` y
 * `countryAPI`; el resto son ayudas genéricas sin dependencias de estado.
 */

import { md5 } from 'js-md5';

export const getRandomNumber = (min = 1, max = 10) => {
	return Math.floor(Math.random() * (max - min + 1) + min);
};

export const capitalizeFirstLetter = (string) => {
	return string.charAt(0).toUpperCase() + string.slice(1);
};

export const getProfileInfo = (_email, _avatar = true, _size = 64) => {
	const profileHash = md5(_email);

	if (_avatar)
		return `https://gravatar.com/avatar/${profileHash}?s=${_size}&d=https%3A%2F%2Fui-avatars.com%2Fapi%2F/${_email}/32`;
};

export const checkArray = (_var) => Array.isArray(_var) && _var.length > 0;

export const countryAPI = 'https://countries.dev/';
