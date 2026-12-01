
export const load = async (locals) => {
    const data = await locals.parent();

    console.log("Loading module: Articles")

    const { data: articles, error } = await data.supabase
        .from('website_info')
        .select()
        .eq('public', true)
        .eq('menu', true)
        .order('id', { ascending: false });

    return { data: { articles } }
}