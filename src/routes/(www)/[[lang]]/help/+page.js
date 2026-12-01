
export const load = async (locals) => {
    const data = await locals.parent();

    console.log("Loading module: Users")


    const { data: faq, error } = await data.supabase
        .from('website_faq')
        .select();
    // .order('id', { ascending: false });


    // console.log(locale.get());
    return { data: { faq } }
}