
import { isDaily } from "$config/config";
import { checkArray } from "$lib";
import { get_localities } from "$lib/hooks/tourplan";
import { suppliers } from "$lib/store/suppliers";
import { get } from "svelte/store";

const extract_amenities = (data) => {
    let temp = {};
    if (!data.Amenities?.Amenity) return null;

    if (checkArray(data.Amenities.Amenity)) {
        data.Amenities.Amenity.forEach((a) => {
            a.AmenityCode = a.AmenityCode.replace("CR", '');
            if (a.AmenityCode.includes('BAG'))
                temp['bags'] = Number(a.AmenityCode.replace('BAG', ''));
            if (a.AmenityCode.includes('PAX'))
                temp['pax'] = Number(a.AmenityCode.replace('PAX', ''));
            if (a.AmenityCode.includes('DR'))
                temp['doors'] = Number(a.AmenityCode.replace('DR', ''));
            if (a.AmenityCode == 'AC') temp['ac'] = true; // Air conditioner
            if (a.AmenityCode == 'GAS') temp['gas'] = true; // Gas Fuel Type
            if (a.AmenityCode == 'MAN') temp['man'] = true; // Manual Transmission
            if (a.AmenityCode == 'AUT') temp['aut'] = true; // Auto Transmission
            if (a.AmenityCode == 'GAS') temp['gas'] = true; // Auto Transmission
            if (a.AmenityCode == 'PTR') temp['ptr'] = true; // Auto Transmission
        });
    } else {
        let a = data.Amenities.Amenity;

        a.AmenityCode = a.AmenityCode.replace("CR", '');
        if (a.AmenityCode.includes('BAG'))
            temp['bags'] = Number(a.AmenityCode.replace('BAG', ''));
        if (a.AmenityCode.includes('PAX'))
            temp['pax'] = Number(a.AmenityCode.replace('PAX', ''));
        if (a.AmenityCode.includes('DR'))
            temp['doors'] = Number(a.AmenityCode.replace('DR', ''));
        if (a.AmenityCode == 'AC') temp['ac'] = true; // Air conditioner
        if (a.AmenityCode == 'GAS') temp['gas'] = true; // Gas Fuel Type
        if (a.AmenityCode == 'MAN') temp['man'] = true; // Manual Transmission
        if (a.AmenityCode == 'AUT') temp['aut'] = true; // Auto Transmission
        if (a.AmenityCode == 'GAS') temp['gas'] = true; // Auto Transmission
        if (a.AmenityCode == 'PTR') temp['ptr'] = true; // Auto Transmission

    }
    return temp;
};

const extract_notes = (data) => {
    let temp = {};
    if (!data.OptionNotes) return null;

    if (checkArray(data.OptionNotes.OptionNote)) {
        data.OptionNotes.OptionNote.forEach((e) => {
            temp[e.NoteCategory] = e.NoteText;
        })
    } else {
        temp[data.OptionNotes.OptionNote.NoteCategory] =
            data.OptionNotes.OptionNote.NoteText;
    }
    return temp;
};

const extract_rates = (data) => {

    let temp = [];
    let extras = data.OptGeneral?.OptExtras?.OptExtra;

    if (!extras) return null;

    console.log("EXTRA", extras, data.OptRates.OptRate[0])
    if (checkArray(extras)) {
        let extras_value = data.OptRates.OptRate[0].ExtrasRates.ExtrasRate;

        extras.forEach((ext, i) => {
            let number = Number(ext.SequenceNumber);
            let name = ext.Description;

            // Check if have several extras value or not
            let value = Number(extras_value) / 100;
            if (checkArray(extras_value)) {
                value = Number(extras_value.filter(obj => Number(obj.SequenceNumber) === number)[0]?.ExRate / 100)
                if (!value) value = Number(extras_value.filter(obj => Number(obj.SequenceNumber) === number)[0]?.AdultRate / 100)
            }
            let require = ext.IsCompulsory == "Y" ? true : false;
            let daily = isDaily.includes(ext.ChargeBasis) ? true : false;

            // console.log(value)
            // temp = [...temp, { id: number, name: name, value: value, required: require, daily: daily }]
            temp.push({ id: number, name: name, value: value, required: require, daily: daily });
        })
    } else {
        let extras_value = data.OptRates.OptRate[0].ExtrasRates.ExtrasRate.ExRate;
        if (!extras_value) extras_value = data.OptRates.OptRate[0].ExtrasRates.ExtrasRate.AdultRate;
        let number = Number(extras.SequenceNumber);
        let name = extras.Description;
        // let value = Math.ceil(Number(extras_value) / 100)
        let value = Number(extras_value) / 100
        let require = extras.IsCompulsory == "Y" ? true : false;
        let daily = isDaily.includes(extras.ChargeBasis) ? true : false;



        // temp = [...temp, { id: number, name: name, value: value, required: require, daily: daily }]
        temp.push({ id: number, name: name, value: value, required: require, daily: daily });
    }

    // console.log(data)
    return temp;
}

export const get_supplier_localities = async (id = null) => {

    let supp = get(suppliers);
    if (supp[id]) return false;
    supp[id] = [];
    // suppliers.set(supp);

    supp[id] = await get_localities(null, id);
    suppliers.set(supp);
}

export const get_supplier_note = (_supplier) => {
    let _notes = _supplier?.SupplierNotes.SupplierNote;
    if (!_notes) return;

    let _note = {};
    if (checkArray(_notes)) {
        _notes.forEach((e) => {
            _note[e.NoteCategory] = e.NoteText;
        })
    } else {
        return { [_notes.NoteCategory]: _notes.NoteText };
    }

    return _note;
}

export const extract_data = (r, _loc = true) => {
    if (!r?.OptGeneral) return null;
    let data = {
        supplier_id: Number(r.OptGeneral.SupplierId),
        code: r.Opt,
        cat: r.OptGeneral.Comment2,
        last_update: r.OptGeneral.LastUpdate,
        vendor: r.OptGeneral?.Description2
            ? r.OptGeneral.Description2
            : r.OptGeneral.SupplierName,
        type: r.OptGeneral.Description,
        transmission: r.OptGeneral.Comment,
        adult_from: r.OptGeneral.Adult_From ? Number(r.OptGeneral.Adult_From) : null,
        adult_to: r.OptGeneral.Adult_To ? Number(r.OptGeneral.Adult_To) : null,
        rates: {
            currency: r.OptRates.Currency,
            symbol:
                r.OptRates.Currency === 'USD'
                    ? '&dollar;'
                    : '&euro;',
            value:
                // Math.ceil(r.OptRates.OptRate[0].OptionRates.OptionRate / 100),
                r.OptRates.OptRate[0].OptionRates.OptionRate / 100,
            extras: extract_rates(r)
            // deposit:
            //     Number(
            //         r.OptRates.OptRate[0].ExtrasRates
            //             .ExtrasRate[3]?.ExRate
            //     ) / 100,
            // driver:
            //     Number(
            //         r.OptRates.OptRate[0].ExtrasRates
            //             .ExtrasRate[1]?.ExRate
            //     ) / 100,
        },
        amenities: extract_amenities(r),
        notes: extract_notes(r),
        rating: r.OptGeneral?.Class
            ? Number(r.OptGeneral.Class.replace('S', ''))
            : null,
    }
    if (_loc) get_supplier_localities(data.supplier_id)


    return data;
}

export default extract_data;