// $lib/hooks/supabase/index.js

// La key "publishable" es pública. Si quieres una key secreta de verdad,
// mueve el fetch a un endpoint +server.js y usa $env/static/private allí.
export const SUPABASE_URL =
    import.meta.env.VITE_SUPABASE_URL || 'https://nesofxobrrlylmxxmpxy.supabase.co';
export const SUPABASE_API =
    import.meta.env.VITE_SUPABASE_KEY ||
    'sb_publishable_hy_gvy4vZDXiR5kuoWWKLA_gdElfvdr';

const headers = {
    apikey: SUPABASE_API,
    Authorization: `Bearer ${SUPABASE_API}`,
    Accept: 'application/json',
};

const CURRENCY_SYMBOLS = {
    EUR: '€',
    USD: '$',
    GBP: '£',
    CAD: 'CA$',
    MXN: 'MX$',
    CHF: 'CHF ',
};

export const symbol_for = (code) => CURRENCY_SYMBOLS[code] || code || '';

/** Devuelve el período tarifario que cubre la fecha de pickup. */
function pick_period(periods, pickup_date) {
    if (!periods.length) return null;

    // 1. Match por fecha específica (period_indefinite = false)
    const specific = periods.find((p) => {
        if (p.period_indefinite) return false;
        const after = !p.period_start || pickup_date >= p.period_start;
        const before = !p.period_end || pickup_date <= p.period_end;
        return after && before;
    });
    if (specific) return specific;

    // 2. Período indefinido (catch-all)
    const indefinite = periods.find((p) => p.period_indefinite);
    if (indefinite) return indefinite;

    // 3. Fallback: el período con fecha de inicio más reciente
    const sorted = periods
        .slice()
        .sort((a, b) => (b.period_start || '').localeCompare(a.period_start || ''));
    return sorted[0] || null;
}

/** Devuelve el bucket de días (min_SCU / max_SCU) que corresponde a trip_length. */
function pick_bucket(buckets, trip_length) {
    if (!buckets?.length) return null;
    const tl = Number(trip_length) || 7;

    const exact = buckets.find(
        (b) => tl >= (b.min_SCU ?? 0) && tl <= (b.max_SCU ?? Infinity),
    );
    if (exact) return exact;

    // Sin match exacto: el bucket más cercano en días.
    const distance = (b) => {
        const min = b.min_SCU ?? 0;
        const max = b.max_SCU ?? Infinity;
        if (tl < min) return min - tl;
        if (tl > max) return tl - max;
        return 0;
    };
    return buckets.slice().sort((a, b) => distance(a) - distance(b))[0];
}

/**
 * Precio de venta de un rental según rate_code + pickup_date + trip_length.
 *
 * Reglas de resolución de código (en orden):
 *   1. rate_code recibido, normalizando:
 *        - 'Y' / 'y' (EUR) → 'NE'
 *        - 'N' / 'n' (USD) → 'NR'
 *        - 'NE' / 'NR' / otro código presente → se respeta
 *   2. 'NE' (tarifa en EUR)
 *   3. 'NR' (tarifa en USD)
 *   4. rates_obj.price_code
 *   5. primer código disponible
 *
 * El precio se calcula con:
 *   - el período que cubre pickup_date (match por fecha)
 *   - el bucket que corresponde a trip_length (match o más cercano)
 *
 * La moneda devuelta es la del período (`period.sale_currency`), no la del row.
 *
 * @returns {{value:number,currency:string,symbol:string,period:object,bucket:object}|null}
 */
export function get_rental_price(row, { trip_length, rate_code, pickup_date } = {}) {
    const rates_obj = row?.rates;
    if (!rates_obj || typeof rates_obj !== 'object') return null;

    // Solo entradas que sean períodos reales
    // (excluye las claves "currency" y "price_code" que son strings).
    const all_periods = Object.values(rates_obj).filter(
        (r) => r && typeof r === 'object' && Array.isArray(r.rates) && r.code,
    );
    if (!all_periods.length) return null;

    const codes_present = new Set(all_periods.map((p) => p.code));

    // Normalizamos el rate_code recibido.
    let wanted_code = null;
    if (rate_code) {
        const rc = String(rate_code).toUpperCase();
        if (rc === 'Y') wanted_code = 'NE';
        else if (rc === 'N') wanted_code = 'NR';
        else if (codes_present.has(rc)) wanted_code = rc;
        else if (codes_present.has(rate_code)) wanted_code = rate_code;
    }

    // Cadena de prioridad.
    const chain = [];
    const add = (c) => {
        if (c && !chain.includes(c)) chain.push(c);
    };
    if (wanted_code) add(wanted_code);
    add('NE');
    add('NR');
    if (rates_obj.price_code) add(rates_obj.price_code);
    if (all_periods[0]?.code) add(all_periods[0].code);

    let candidates = [];
    for (const code of chain) {
        const filtered = all_periods.filter((p) => p.code === code);
        if (filtered.length) {
            candidates = filtered;
            break;
        }
    }
    if (!candidates.length) return null;

    const pickup = pickup_date || new Date().toISOString().slice(0, 10);
    const period = pick_period(candidates, pickup);
    if (!period) return null;

    const bucket = pick_bucket(period.rates, trip_length);
    if (!bucket?.sale || bucket.sale.adult == null) return null;

    // OJO: usamos period.sale_currency ANTES que rates_obj.currency, porque
    // rates_obj.currency es la moneda "base" del row (normalmente EUR) y no
    // refleja la moneda real del período (NE=EUR, NR=USD, etc.).
    const currency = period.sale_currency || rates_obj.currency || 'EUR';

    return {
        value: bucket.sale.adult,
        currency,
        symbol: symbol_for(currency),
        period,
        bucket,
    };
}

/**
 * Obtiene rentals desde Supabase.
 * - Sin `_from`: devuelve el array completo (para la página de listado).
 * - Con `_from` (código): devuelve un único objeto (para la página de detalle).
 */
export const get_rentals = async (
    trip_length,
    rate_code,
    _from = null,
    _to = null,
    pickup_date = null,
) => {
    const is_specific = _from !== null && _from !== undefined && _from !== '';

    let url = `${SUPABASE_URL}/rest/v1/database_rentals?select=*&active=eq.true&order=featured.desc`;

    if (is_specific) {
        const code = String(_from);
        const is_numeric = /^\d+$/.test(code);

        const or_parts = [
            `tourplan_id.eq.${encodeURIComponent(code)}`,
            `identifier.eq.${encodeURIComponent(code)}`,
        ];
        if (is_numeric) or_parts.push(`id.eq.${code}`);

        url += `&or=(${or_parts.join(',')})`;
    }

    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);

    const rows = await res.json();
    const mapped = rows.map((row) => ({
        ...row,
        Opt: row.tourplan_id || row.identifier || String(row.id),
        _price: get_rental_price(row, { trip_length, rate_code, pickup_date }),
    }));

    return is_specific ? mapped[0] || null : mapped;
};

/* ─────────────────────────────────────────────────────────── */
/*  Locality: puntos de recogida/devolución (Supabase)         */
/* ─────────────────────────────────────────────────────────── */

/**
 * Devuelve localidades activas desde `database_rentals_locality`.
 *
 * @param {number|string|null} supplier_id  Filtra por `supplier->>id`.
 * @param {object} filters  Opcional:
 *   - location: string  → filtra `location=eq.X`
 *   - can_pick_up: bool → filtra `canPickUp=eq.true`
 *   - can_drop_off: bool → filtra `canDropOff=eq.true`
 */
export const get_localities = async (supplier_id = null, filters = {}) => {
    let url =
        `${SUPABASE_URL}/rest/v1/database_rentals_locality` +
        `?select=*&active=eq.true&order=featured.desc,name.asc`;

    if (supplier_id !== null && supplier_id !== undefined && supplier_id !== '') {
        url += `&supplier->>id=eq.${encodeURIComponent(supplier_id)}`;
    }
    if (filters.location) {
        url += `&location=eq.${encodeURIComponent(filters.location)}`;
    }
    if (filters.can_pick_up) {
        url += `&canPickUp=eq.true`;
    }
    if (filters.can_drop_off) {
        url += `&canDropOff=eq.true`;
    }

    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
    return await res.json();
};

/* ─────────────────────────────────────────────────────────── */
/*  Extract data: normaliza el row de Supabase al shape UI.    */
/* ─────────────────────────────────────────────────────────── */

function parse_int(s) {
    const m = String(s ?? '').match(/\d+/);
    return m ? parseInt(m[0], 10) : null;
}

function extract_amenities(row) {
    const a = {};
    for (const item of row.amenities || []) {
        const code = (item.code || '').toUpperCase();
        const desc = item.description || '';

        if (/PAX$/.test(code)) {
            const n = parse_int(desc);
            if (n) a.pax = n;
        } else if (/BAG$/.test(code)) {
            const n = parse_int(desc);
            if (n) a.bags = n;
        } else if (/DR$/.test(code)) {
            const n = parse_int(desc);
            if (n) a.doors = n;
        } else if (code === 'CRAC') {
            a.ac = true;
        } else if (code === 'CRMAN') {
            a.man = true;
        } else if (code === 'CRAUT') {
            a.aut = true;
        } else if (code === 'CRGAS') {
            if (/lpg|glp|autogas/i.test(desc)) a.gas = true;
            else a.ptr = true;
        }
    }

    const drive = (row.drive || '').toLowerCase();
    if (drive.includes('manual')) a.man = true;
    if (drive.includes('auto')) a.aut = true;

    return a;
}

function extract_notes(row) {
    const notes = {};
    for (const n of row.notes || []) {
        if (n.active !== false && n.code) notes[n.code] = n.text ?? '';
    }
    return notes;
}

export default function extract_data_rentals(row, full = false) {
    if (!row) return null;

    const price = row._price || null;
    const notes = extract_notes(row);
    const amenities = extract_amenities(row);

    return {
        id: row.id,
        code: row.tourplan_id || row.identifier || String(row.id),
        tourplan_id: row.tourplan_id || null,
        identifier: row.identifier || null,

        name: row.name || notes.OCM || '',
        type: row.type || row.category || '',
        category: row.category || '',
        drive: row.drive || '',
        transmission: row.drive || '',
        description: row.description || '',

        media: row.media || [],

        vendor: row.agency?.name || '',
        parent: row.agency?.parent || row.agency?.name || '',
        supplier_id: row.agency?.id ?? null,
        agency: row.agency || null,
        location: row.location || null,
        address: (row.location?.address || []).filter(Boolean).join(', '),
        country: row.location?.country || '',

        rating: row.rating?.rate ?? null,
        featured: !!row.featured,
        active: row.active !== false,

        amenities,
        notes,

        adult_from: row.info?.adult_from ?? null,
        adult_to: row.info?.adult_to ?? null,

        rates: {
            value: price?.value ?? null,
            currency: price?.currency ?? 'EUR',
            symbol: price?.symbol ?? '€',
            extras: [],
        },

        raw: full ? row : undefined,
    };
}