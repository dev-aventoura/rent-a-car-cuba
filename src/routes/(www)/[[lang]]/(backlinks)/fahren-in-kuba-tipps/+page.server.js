import { redirect } from '@sveltejs/kit';

export const load = async () => {
    throw redirect(308, "/info/besonderheiten-beim-fahren-in-kuba")
}