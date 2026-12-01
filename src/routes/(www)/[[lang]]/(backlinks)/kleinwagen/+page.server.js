import { redirect } from '@sveltejs/kit';

export const load = async () => {
    throw redirect(308, "/de/rental?filter=economic")
}