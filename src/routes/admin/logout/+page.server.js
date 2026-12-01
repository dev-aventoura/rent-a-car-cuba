import { redirect } from '@sveltejs/kit';

export const load = async ({ locals: { supabase } }) => {

    const { error } = await supabase.auth.signOut()



    throw redirect(303, "/admin/login")
}