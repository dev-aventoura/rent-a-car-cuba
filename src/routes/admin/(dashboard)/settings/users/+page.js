export const load = async (locals) => {
    const data = await locals.parent();

    console.log("Loading module: Users")

    const { data: auth_user } = await data.supabase.auth.getUser();
    const { data: profiles, error } = await data.supabase
        .from('profiles', { ascending: false })
        .select()
        .order('id', { ascending: false });

    return { data: { profiles, auth_user } }
}