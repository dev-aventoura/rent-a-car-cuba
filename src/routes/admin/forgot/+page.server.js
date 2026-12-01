import { dev } from "$app/environment";

export const actions = {
    forgot_password: async ({ request, locals: { supabase } }) => {

        const form = await request.formData();
        const result = Object.fromEntries(form);

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(result.email, dev ? { redirectTo: 'https://rentacarcuba.vercel.app/admin/recovery' } : '')

            if (error) return { success: false, message: error.message }
            return { success: true };

        } catch (error) {

            return { success: false, message: error.message }
        }

    },
};