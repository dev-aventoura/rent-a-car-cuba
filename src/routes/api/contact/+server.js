import nodemailer from 'nodemailer';

export async function POST({ request, event }) {
    let body = await request.json();

    console.log(body)

    const send = async () => {
        return new Promise((resolve, reject) => {
            const transporter = nodemailer.createTransport({
                host: 'mx.aventoura.cu',
                port: 8025,
                ignoreTLS: true,
                logger: false,
                debug: false,
                secure: false,
                auth: {
                    user: 'no-reply@aventoura.cu',
                    pass: 'mM2clr9gD8U7zGb',
                },
                tls: {
                    // do not fail on invalid certs
                    rejectUnauthorized: false,
                },
            });

            transporter.sendMail({
                from: 'Rent-a-car-Cuba <no-reply@aventoura.cu>',
                to: 'info@aventoura.de',

                // subject: `Rent-a-car-Cuba - Your rental car booking on request - Reservation number: ${body.booking.ref}`,
                subject: 'Question via Rent-a-car-Cuba from: ' + body.info.email,
                // html: template_process(body, template.content),
                html: `Name: ${body.info.name} <br> Email: ${body.info.email} <br> Phone: ${body.info.phone} <br><br> ${body.info.comments}`
            }, (error, info) => {

                if (error) {
                    console.log("error is " + error);
                    resolve(false); // or use rejcet(false) but then you will have to handle errors
                } else {
                    console.log("Email sent: " + info.response);
                    resolve(true);
                }
            });
        });
    }

    await send();
    return new Response(JSON.stringify({ success: 'Email is sent' }))
}