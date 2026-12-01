export const load = async (locals) => {
    const data = await locals.parent();

    console.log("Loading page: About")

    const { data: _info, error } = await data.supabase
        .from('website_info')
        .select()
        .eq('title', 'about_info');

    const { data: _team, error_team } = await data.supabase
        .from('website_team')
        .select()
        .order('id');

    return { data: { _info, _team } }
}