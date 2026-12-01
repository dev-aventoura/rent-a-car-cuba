// src/routes/admin/login/+page.server.js
import { fail, redirect } from '@sveltejs/kit';

export const actions = {
    default: async ({ request, locals: { supabase } }) => {
        const formData = await request.formData()
        const email = formData.get('email')
        const password = formData.get('password')

        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
        })

        if (error) {
            return fail(500, { message: error.message, success: false, email })
        }
        if (data) { throw redirect(303, "/admin") }
    },
}