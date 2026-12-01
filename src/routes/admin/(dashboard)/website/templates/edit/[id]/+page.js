export const load = async (locals) => {
    const data = await locals.parent();

    console.log("Loading module: Info")

    const { data: info, error } = await data.supabase
        .from('website_templates')
        .select()
        .eq('id', locals.params.id)
    // .order('id', { ascending: false });

    return { data: { info } }
}