import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY)

const template_process = (body, text) => {
    for (const [key, value] of Object.entries(body.personal)) {
        text = text.replaceAll(`[[personal.${key}]]`, value)
    }

    for (const [key, value] of Object.entries(body.booking)) {
        if (typeof value == 'string' || typeof value == 'number') {
            text = text.replaceAll(`[[booking.${key}]]`, value)
        } else if (typeof value == 'object') {
            for (const [key2, value2] of Object.entries(value)) {
                // console.log(`[[booking.${key}.${key2}]]`);
                text = text.replaceAll(`[[booking.${key}.${key2}]]`, value2);
            }
        }
    }

    text = text.replace(`[[voucher_html]]`, body.voucher_html);

    return text;
}

export async function POST({ request, event }) {
    let body = await request.json();

    if (!body.template) body.template = 'email_greetings_' + body.language;

    const { data: _template_raw } = await supabase.from("website_templates").select().eq('code', body.template);
    const { data: _email_config } = await supabase.from("options").select().eq('code', 'email.greetings_cco');
    let template = _template_raw[0];

    let email_greetings_cco = _email_config[0].value;

    console.log(body.voucher);

    const send = async () => {
        return new Promise((resolve, reject) => {

            // const data = await request.formData();
            const transporter = nodemailer.createTransport({
                host: 'smtp.office365.com',
                port: 587,
                ignoreTLS: false,
                logger: true,
                debug: true,
                secure: false,
                auth: {
                    user: 'no-reply@aventoura.de',
                    pass: 'T!025548254357ow'
                },
                tls: {
                    ciphers: "SSLv3",
                    // do not fail on invalid certs
                    rejectUnauthorized: false,
                }
            });

            transporter.sendMail({
                from: 'Rent-a-car-Cuba <no-reply@aventoura.de>',
                to: body.booking.client,
                // envelope: {
                //     from: 'Rent-a-car-Cuba <no-reply@aventoura.cu>',
                //     to: data.get('email'),
                // },
                bcc: email_greetings_cco,
                // subject: `Rent-a-car-Cuba - Your rental car booking on request - Reservation number: ${body.booking.ref}`,
                subject: template_process(body, template.title),
                html: template_process(body, template.content),

            }, (error, info) => {

                if (error) {
                    console.log("error is " + error);
                    resolve(false); // or use rejcet(false) but then you will have to handle errors
                } else {
                    console.log("Email sent: " + info.response);
                    resolve(true);
                }
                // transporter.close();
                // if (error) console.log(error);
                // if (info) console.log("SMTP responded: " + info.response);
                // if (error) reject(error);
                // else resolve(info);
            });
        });
    }

    // if (dev) console.log(body, template);
    console.log('Sending email to: ' + body.booking.client);
    await send();

    return new Response(JSON.stringify({ success: 'Email is sent' }))
}