import { TOURPLAN_PASS, TOURPLAN_URL, TOURPLAN_USD_PASS, TOURPLAN_USD_USER, TOURPLAN_USER } from "$env/static/private";

export async function POST({ request }) {
    let _req = await request.json();
    let _currency = _req.currency == "Y" ? true : false;
    // console.log(_req)

    let _auth = { user: TOURPLAN_USER, pass: TOURPLAN_PASS }
    if (!_currency) {
        _auth.user = TOURPLAN_USD_USER;
        _auth.pass = TOURPLAN_USD_PASS;
    }

    _req.body = _req.body.replace('\{TOURPLAN_USER\}', _auth.user);
    _req.body = _req.body.replace('\{TOURPLAN_PASS\}', _auth.pass);


    let results = await fetch(TOURPLAN_URL, { method: 'POST', body: _req.body });
    results = await results.text();
    // let results = null;
    return new Response(results);
}