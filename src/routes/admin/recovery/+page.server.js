import { error } from '@sveltejs/kit';

export const load = async ({ url, locals: { supabase } }) => {
    try {
        const { data } = await supabase.auth.exchangeCodeForSession(url.searchParams.get('code'));
        return { token: data.session.access_token }
    } catch (error) {
        console.log(error);
    }

}

export const actions = {
    new_password: async (event) => {
        const { request, locals } = event;
        const { supabase, getSession } = locals;
        const session = await getSession();

        // user is logged in from the supabase reset password flow - from +layout.svelte onMount
        if (!session) {
            throw error(401, { message: 'not authorized' });
        }

        const data = await request.formData();
        const obj = Object.fromEntries(data);

        try {
            const { err } = await supabase.auth.updateUser({
                password: obj.password,
            });

            if (err) return { success: false }
            return { success: true }
        } catch (err) {
            return { success: false }
        }
    }
}