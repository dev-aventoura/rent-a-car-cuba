export const load = async (locals) => {
    const data = await locals.parent();

    console.log("Loading module: Users")

    const { data: faq, error } = await data.supabase
        .from('website_faq')
        .select()
        .eq('id', locals.params.id)
    // .order('id', { ascending: false });

    return { data: { faq } }
}