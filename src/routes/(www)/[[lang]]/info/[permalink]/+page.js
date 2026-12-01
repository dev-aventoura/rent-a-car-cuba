export const load = async (locals) => {
    const data = await locals.parent();
    console.log("Loading module: Article")

    const { data: article, error } = await data.supabase
        .from('website_info')
        .select()
        .eq('permalink', locals.params.permalink);

    return { data: { article } }
}