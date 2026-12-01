import { TOURPLAN_PASS, TOURPLAN_URL, TOURPLAN_USER } from "$env/static/private";

export async function GET({ fetch, url }) {

    let _id = url.searchParams.get('id'), _supplier = '<SupplierCode>??????</SupplierCode>';
    if (_id) _supplier = `<SupplierId>${_id}</SupplierId>` + `<NoteFormat>H</NoteFormat>` + `<TranslationMethod>L</TranslationMethod>` + `<TranslationLanguage>${url.searchParams.get('locale')}</TranslationLanguage>`;
    let request = `<?xml version="1.0"?><!DOCTYPE Request SYSTEM "hostConnect_5_04_004.dtd">
    <Request>
        <SupplierInfoRequest>
            <AgentID>${TOURPLAN_USER}</AgentID>
            <Password>${TOURPLAN_PASS}</Password>
            ${_supplier}
        </SupplierInfoRequest>
    </Request>`;

    let results = await fetch(TOURPLAN_URL, { method: 'POST', body: request });
    results = await results.text();

    return new Response(results);
}