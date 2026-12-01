export async function load({ params, parent }) {
    const database = await parent();

    const { data: location, error: location_error } = await database.supabase
        .from('site_map_locations')
        .select()

    if (location_error && dev) console.log(location_error);

    return { database, data: location || [] }
}