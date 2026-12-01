import { TOURPLAN_PASS, TOURPLAN_URL, TOURPLAN_USER } from "$env/static/private";

export async function GET({ fetch }) {
    let request = `<?xml version="1.0"?><!DOCTYPE Request SYSTEM "hostConnect_5_04_004.dtd">
    <Request>
        <GetLocationsRequest>
            <AgentID>${TOURPLAN_USER}</AgentID>
            <Password>${TOURPLAN_PASS}</Password>
        </GetLocationsRequest>
    </Request>`;

    let results = await fetch(TOURPLAN_URL, { method: 'POST', body: request });
    results = await results.text();

    return new Response(results);
}