export const site = {
    // site_title: "Mietwagen Kuba - Mietauto Cuba - Autovermietung - Auto buchen",
    // site_description: "Auto buchen - Vor Ort Service, zuverlässig und preiswert - Ihr Mietwagen in Cuba. Über 25 Jahre Erfahrung; Firmensitz in Deutschland; Deutschsprachiges Servicebüro in Havanna; Attraktive Preise",
    cloud: 'https://majilpyhyrnscfrqujnn.supabase.co/storage/v1/object/public/',
    // site_title_spacer: " - ",
    users: false,

    languages: [{ id: 'en', name: 'English', flag: 'gb' }, { id: 'es', name: 'Spanish', flag: 'es' }, { id: 'de', name: 'Deutsch', flag: 'de' }]
}

export const rental = {
    min_pickup_hour: 9,
    max_pickup_hour: 18,
    min_age: 25,
    max_age: 75,
    min_age_restricted: 21,
    max_age_restricted: 90,
}
// export const supplier = 'GAVVIA:2362';
// Filters
export const filter = {
    filters_types: [
        {
            title: 'ECONOMIC',
            price: null,
            active: false,
            icon: 'mdi:car-side',
        },
        {
            title: 'ECONOMIC PLUS',
            price: null,
            active: false,
            icon: 'mdi:car-side',
        },
        {
            title: 'JEEP ECONOMIC',
            price: null,
            active: false,
            icon: 'mdi:car-pickup',
        },
        {
            title: 'MEDIUM',
            price: null,
            active: false,
            icon: 'mdi:car-side',
        },
        {
            title: 'MEDIUM HIGH',
            price: null,
            active: false,
            icon: 'mdi:car-side',
        },
        {
            title: 'PREMIUM',
            price: null,
            active: false,
            icon: 'mdi:car-side',
        },

        {
            title: 'SUV',
            price: null,
            active: false,
            icon: 'mdi:car-side',
        },
        {
            title: 'MINIVAN',
            price: null,
            active: false,
            icon: 'mdi:van-passenger',
        },
        {
            title: 'VAN',
            price: null,
            active: false,
            icon: 'mdi:van-passenger',
        },
        {
            title: 'HIGH STANDARD JEEP',
            price: null,
            active: false,
            icon: 'mdi:car-pickup',
        },
        // {
        // 	title: 'LUXURY',
        // 	price: null,
        // 	active: false,
        // 	icon: 'mdi:car-limousine',
        // },
    ],
    filters_seats: [
        { title: '1 to 2', min: 1, max: 2, active: false },
        { title: '3 to 5', min: 3, max: 5, active: false },
        { title: '6 or more', min: 6, max: 999, active: false },
    ],
    filters_luggage: [
        { title: '1 to 3', min: 1, max: 3, active: false },
        { title: '4 to 5', min: 4, max: 5, active: false },
        { title: '6 or more', min: 6, max: 999, active: false },
    ],
}
export const isDaily = ['RoomNights', "GroupRate"]
export const amenities = { extra_driver: 'Add. Driver', full_fuel: 'Full Fuel', airport_pickup: 'Airport Pickup', diff_age: 'Ad Charge 21-24 Age', deposit_amount: 'Deposit in Warranty', insurance: 'Insurance' }

export default { filter, amenities, rental, site, isDaily };