import { TOURPLAN_PASS, TOURPLAN_URL, TOURPLAN_USER } from "$env/static/private";

export async function GET({ fetch, url }) {

    // console.log(url.searchParams.get('supplier'))
    let supp_id = null;
    if (url.searchParams.get('supplier')) supp_id = url.searchParams.get('supplier');

    let request = `<?xml version="1.0"?><!DOCTYPE Request SYSTEM "hostConnect_5_04_004.dtd">
    <Request>
    <SupplierInfoRequest>
            <AgentID>${TOURPLAN_USER}</AgentID>
            <Password>${TOURPLAN_PASS}</Password>
            <SupplierId>${supp_id}</SupplierId>
            <Info>P</Info>
            </SupplierInfoRequest>
    </Request>`;

    let results = await fetch(TOURPLAN_URL, { method: 'POST', body: request });
    results = await results.text();

    return new Response(results);
}