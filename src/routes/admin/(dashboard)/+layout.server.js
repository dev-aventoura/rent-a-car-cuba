
import { redirect } from '@sveltejs/kit';

export const load = async ({ locals: { getSession } }) => {
    let session = await getSession(); // Load session from Supabase


    if (!session) throw redirect(303, "/admin/login") // Redirect to login page if no session is active

    return {
        session: session, // Return session
    }
}