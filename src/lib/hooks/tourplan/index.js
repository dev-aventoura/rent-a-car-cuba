import { page } from '$app/stores';
import { options_get } from '$lib/store/options';
import dayjs from 'dayjs';
import X2JS from 'node-x2js';
import { get } from 'svelte/store';

let base_url = "https://la-avencu.nx.tourplan.net/hostconnect/api/hostConnectApi", base_user = "AVWBRC", base_password = "123456";
let x2js = new X2JS();


// Data
// ???????????????????
// 0-2 Location
// 3-5 Type // AC = Accomodation // TR = Transfers
// 6-9 Provider
// 10-16 Tipo de Habitacion

// Info
// G (general),
// A (availability),
// I (detailed availability),
// R (rates),
// S (stay pricing and availability),
// D (rate date ranges),
// B (package details),
// N (enquiry notes),
// T (multiple enquiry notes),
// F (FYIs), M (amenities),
// L (supplier replicated locations, LocationCodes only),
// P (supplier replicated locations, LocationCodes with pickup points),
// V (replicated locations encountered in search).
// If the Info data item is empty, or is omitted, then only option identifiers and ValidLocations are returned


export const get_rentals = async (SCUqty = 7, currency = 'Y', data = null, location = null, date = dayjs().format("YYYY-MM-DD"), info = "GATRIBFM", price_code = options_get('integration.usd_price_code')) => {
    if (!location) location = '???';
    if (!data) data = location + "RC????????????"

    if (currency == "Y") price_code = options_get('integration.eur_price_code');

    let request = `<?xml version="1.0"?>
    <!DOCTYPE Request SYSTEM "hostConnect_5_04_004.dtd">
    <Request>
        <OptionInfoRequest>
            <AgentID>{TOURPLAN_USER}</AgentID>
            <Password>{TOURPLAN_PASS}</Password>
            <Opt>${data}</Opt>
            <Info>${info}</Info>
            <SCUqty>${SCUqty}</SCUqty>
            <DateFrom>${date}</DateFrom>
            <PriceCode>${price_code}</PriceCode>
        </OptionInfoRequest>
    </Request>`;

    let _p = get(page);

    // if (_p.url.searchParams.get('currency') == 'EUR') {
    //     currency = "Y"
    // }

    // <RateConvert>${currency}</RateConvert>
    let results = await fetch('/api/rentals', { method: 'POST', body: JSON.stringify({ currency: currency, body: request }) });

    if (results.status === 500) { return 500; }

    results = await results.text();

    results = x2js.xml_str2json(results);

    if (!results.Reply.OptionInfoReply?.Option) return null;
    return results.Reply.OptionInfoReply.Option;
}

// export const get_rooms = async (location = null, info = "GNRIBF") => {
//     if (!location) location = '???';
//     let data = location + "AC????????????"
//     let request = `<?xml version="1.0"?><!DOCTYPE Request SYSTEM "hostConnect_5_04_004.dtd"><Request><OptionInfoRequest><AgentID>${base_user}</AgentID><Password>${base_password}</Password><Opt>${data}</Opt><Info>${info}</Info></OptionInfoRequest></Request>`;

//     let results = await fetch(base_url, { method: 'POST', body: request });
//     results = await results.text();
//     results = x2js.xml_str2json(results);

//     return results.Reply.OptionInfoReply.Option;
// }

export const add_service = async (rental, personal, currency = 'Y', price_code = options_get('integration.usd_price_code')) => {

    if (currency == "Y") price_code = options_get('integration.eur_price_code');

    let _extras = '', _extras_template = `            <ExtraQuantityItem>
                    <SequenceNumber>{number}</SequenceNumber>
                    <ExtraQuantity>{amount}</ExtraQuantity>
                </ExtraQuantityItem>`;

    if (rental.extras.length > 0) {
        rental.extras.forEach((_r) => {

            if (_r.number < 10 && _r.active) {
                let _temp = _extras_template;

                let _full_amount = _r.daily ? _r.amount * rental.trip_length : _r.amount;
                if (_r.required) _full_amount = 0;

                _temp = _temp.replace('{number}', _r.number);
                _temp = _temp.replace('{amount}', _full_amount);

                _extras += _temp;
            }
        })
    }

    if (_extras.length > 0) {
        _extras = '<ExtraQuantities>\n' + _extras + '\n            </ExtraQuantities>'
    }

    let currency_info = rental.currency == 'USD' ? "United States Dollars" : "Euros", language_info = '';

    switch (personal.language) {
        case 'es':
            language_info = 'Español';
            break;
        case 'en':
            language_info = "English";
            break;
        default:
            language_info = "Deutsch";
            break;
    }

    console.log(rental);
    let request = `<?xml version="1.0"?>
    <!DOCTYPE Request SYSTEM "hostConnect504_004.dtd">
    <Request>
        <AddServiceRequest>
            <AgentID>{TOURPLAN_USER}</AgentID>
            <Password>{TOURPLAN_PASS}</Password>
            <PriceCode>${price_code}</PriceCode>
            
            <NewBookingInfo>
                <Name>${personal.surname}, ${personal.name}</Name>
                <QB>B</QB>
                <SalesAnalysis3>${rental.discount}</SalesAnalysis3>
            </NewBookingInfo>

            <Opt>${rental.code}</Opt>
            <LocationCode>${rental.trip_loc_departure.Code}</LocationCode>
            <RateId>Default</RateId>
            <DateFrom>${rental.start_date}</DateFrom>
            
            <RoomConfigs>
                <RoomConfig>
                <Adults>1</Adults>
                    <PaxList>
                        <PaxDetails>
                            <Title>${personal.salutation ? personal.salutation : ''}</Title>
                            <Forename>${personal.name}</Forename>
                            <Surname>${personal.surname}</Surname>
                            <DateOfBirth>${personal.birthdate}</DateOfBirth>
                            <PaxType>A</PaxType>

                            <PaxText1>${personal.address}</PaxText1>
                            <PaxText2></PaxText2>
                            <PaxText3>${personal.zipcode}</PaxText3>
                            <PaxText4>${personal.country}</PaxText4>
                            <PaxText5>${personal.flight}</PaxText5>

                            <PaxText6>${personal.message ? personal.message : ''}</PaxText6>
                            <PaxText7>${personal.phone}</PaxText7>
                            <PaxText8>${personal.city}</PaxText8>
                            <PaxText9>${personal.nationality}</PaxText9>
                            <PaxText10>${personal.passport ? personal.passport : ''}</PaxText10>
                        </PaxDetails>
                    </PaxList>
                </RoomConfig>
            </RoomConfigs>
    
            <SCUqty>${rental.trip_length}</SCUqty>
            <Consult>Rent-a-car-cuba.com</Consult>
            <UDText1>${personal.email}</UDText1>
            <UDText2>${rental.currency} - ${currency_info}</UDText2>
            <UDText3>${personal.language.toUpperCase().trim()} - ${language_info}</UDText3>
            <UDText4></UDText4>
            <UDText5></UDText5>
            ${_extras}
            <puRemark>${rental.trip_loc_departure.Loc} - ${rental.trip_loc_departure.Name}</puRemark>
            <puTime>${rental.start_hour.replace(":", "")}</puTime>
            <doRemark>${rental.trip_loc_return.Loc} - ${rental.trip_loc_return.Name}</doRemark>
            <doTime>${rental.end_hour.replace(":", "")}</doTime>

        </AddServiceRequest>
    </Request>`;


    let results = await fetch('/api/addservice', { method: 'POST', body: JSON.stringify({ currency: currency, body: request }) });
    results = await results.text();
    results = x2js.xml_str2json(results);

    return results.Reply.AddServiceReply;

}

export const add_service_extra = async (_booking_ref, _service_ref, _person_id, _date, _scuty = 1, currency = 'Y', price_code = options_get('integration.usd_price_code')) => {

    if (currency == "Y") price_code = options_get('integration.eur_price_code');

    let request = `<?xml version="1.0"?>
    <!DOCTYPE Request SYSTEM "hostConnect504_004.dtd">
    <Request>
        <AddServiceRequest>
            <AgentID>{TOURPLAN_USER}</AgentID>
            <Password>{TOURPLAN_PASS}</Password>
            <PriceCode>${price_code}</PriceCode>
            
            <ExistingBookingInfo>
                <Ref>${_booking_ref}</Ref>
            </ExistingBookingInfo>

            <Opt>${_service_ref}</Opt>
            <RateId>Default</RateId>
            <DateFrom>${_date}</DateFrom>
            <SCUqty>1</SCUqty>

            <RoomConfigs>
                <RoomConfig>
                <Adults>1</Adults>
                <PaxList>
                        <PaxDetails>
                        <PersonId>${_person_id}</PersonId>
                        </PaxDetails>
                    </PaxList>
                </RoomConfig>
            </RoomConfigs>

        <Consult>Rent-a-car-cuba.com</Consult>

        </AddServiceRequest>
    </Request>`;


    let results = await fetch('/api/addservice', { method: 'POST', body: JSON.stringify({ currency: currency, body: request }) });
    results = await results.text();
    results = x2js.xml_str2json(results);

    return results.Reply.AddServiceReply;

}

export const get_locations = async () => {
    let results = await fetch('/api/locations', { method: 'GET' });
    results = await results.text();
    results = x2js.xml_str2json(results);

    return results.Reply.GetLocationsReply.Locations.Location;
}

export const get_suppliers = async (_id = null, _locale = 'de') => {
    if (_locale == "es") _locale = "sp";

    _id = _id ? '?id=' + _id + '&locale=' + _locale : '';
    let _url = '/api/suppliers' + _id;

    let results = await fetch(_url, { method: 'GET' });
    results = await results.text();
    results = x2js.xml_str2json(results);

    try {
        return results.Reply.SupplierInfoReply.Suppliers.Supplier;
    } catch (error) {
        return null;
    }

}

export const get_localities = async (locations, supplier = null) => {

    let results = await fetch('/api/localities?supplier=' + supplier, { method: 'GET' });
    results = await results.text();
    results = x2js.xml_str2json(results);

    // console.log(locations, supplier, results);
    if (locations) {
        let res = results.Reply.SupplierInfoReply.Suppliers.Supplier;

        let ret = [];

        if (res.SupplierLocations.SupplierLocation.length > 0) {
            res.SupplierLocations.SupplierLocation.forEach(e => {
                let code = e.LocationCode;
                let _type = 'L';

                if (e.PickupPoints.PickupPoint.length > 0) {
                    e.PickupPoints.PickupPoint.forEach(r => {
                        if (r.CanPickup == "N") return;
                        let _info = r.PointDescription.split(">").map(e => e.trim());

                        let _hours = String(_info[3]).trim().toLowerCase().includes("24h");
                        let _airport = String(_info[2]).trim().toLowerCase().includes("a");

                        if (_info[2].length == 1) _type = _info[2];

                        //"Aeropuerto Internacional José Martí Terminal No. 3 | José Martí International Airport Terminal No. 3 | Terminal Nr. 3 Internationalen Flughafens José Martí > Ave. Van Troy e/ Final y Carretera Aeropuerto, Boyeros > A >24h > (7) 649 5130"
                        // let full_hours = r.PointDescription.toLowerCase().includes('24h');
                        // let airport = r.PointDescription.toLowerCase().includes('aeropuerto');
                        // ret = [...ret, { Code: code, Name: r.PointDescription, Loc: locations.filter(obj => obj.Code === code)[0].Name, hours: full_hours, airport: airport }]
                        ret.push({ Code: code, type: _type, Name: r.PointDescription, Loc: locations.filter(obj => obj.Code === code)[0].Name, hours: _hours, airport: _airport });
                    })
                } else {
                    let point = e.PickupPoints.PickupPoint;

                    if (point.CanPickup == "N") return;
                    let _info = point.PointDescription.split(">");

                    let _hours = String(_info[3]).trim().toLowerCase().includes("24H");
                    let _airport = String(_info[2]).trim().toLowerCase().includes("a");

                    if (_info[2].length == 1) _type = _info[2];

                    // ret = [...ret, { Code: code, Name: point.PointDescription, Loc: locations.filter(obj => obj.Code === code)[0].Name, hours: full_hours, airport: airport }]
                    ret.push({ Code: code, type: _type, Name: point.PointDescription, Loc: locations.filter(obj => obj.Code === code)[0].Name, hours: _hours, airport: _airport });
                }
            });
        } else {
            let e = res.SupplierLocations.SupplierLocation
            let code = e.LocationCode;
            let _type = 'L';

            if (e.PickupPoints.PickupPoint.length > 0) {
                e.PickupPoints.PickupPoint.forEach(r => {
                    if (r.CanPickup == "N") return;
                    let _info = r.PointDescription.split(">").map(e => e.trim());

                    let _hours = String(_info[3]).trim().toLowerCase().includes("24h");
                    let _airport = String(_info[2]).trim().toLowerCase().includes("a");

                    if (_info[2].length == 1) _type = _info[2];

                    //"Aeropuerto Internacional José Martí Terminal No. 3 | José Martí International Airport Terminal No. 3 | Terminal Nr. 3 Internationalen Flughafens José Martí > Ave. Van Troy e/ Final y Carretera Aeropuerto, Boyeros > A >24h > (7) 649 5130"
                    // let full_hours = r.PointDescription.toLowerCase().includes('24h');
                    // let airport = r.PointDescription.toLowerCase().includes('aeropuerto');
                    // ret = [...ret, { Code: code, Name: r.PointDescription, Loc: locations.filter(obj => obj.Code === code)[0].Name, hours: full_hours, airport: airport }]
                    ret.push({ Code: code, type: _type, Name: r.PointDescription, Loc: locations.filter(obj => obj.Code === code)[0].Name, hours: _hours, airport: _airport });
                })
            } else {
                let point = e.PickupPoints.PickupPoint;

                if (point.CanPickup == "N") return;
                let _info = point.PointDescription.split(">");

                let _hours = String(_info[3]).trim().toLowerCase().includes("24H");
                let _airport = String(_info[2]).trim().toLowerCase().includes("a");

                if (_info[2].length == 1) _type = _info[2];

                // ret = [...ret, { Code: code, Name: point.PointDescription, Loc: locations.filter(obj => obj.Code === code)[0].Name, hours: full_hours, airport: airport }]
                ret.push({ Code: code, type: _type, Name: point.PointDescription, Loc: locations.filter(obj => obj.Code === code)[0].Name, hours: _hours, airport: _airport });
            }

        }

        return ret;
    } else {
        let res;
        try {
            res = results.Reply.SupplierInfoReply.Suppliers.Supplier;
        } catch (error) {

        }

        return res;
    }
}


export default { get_locations, get_rentals };