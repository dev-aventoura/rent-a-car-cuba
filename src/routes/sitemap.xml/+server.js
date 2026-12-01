export async function GET(events) {
    let host = "https://rent-a-car-cuba.com";
    // let host = events.url.origin;
    let _links = [
        '/rental',
        '/contact',
        '/help',
        '/about',
        '/legal',
        '/privacy',
        '/terms-of-use',
    ]
    let _result = "";

    _links.forEach(e => {
        _result += `
            <url>
                <loc>${host}${e}</loc>
                <xhtml:link rel="alternate" hreflang="es" href="${host}/es${e}"/>
                <xhtml:link rel="alternate" hreflang="en" href="${host}/en${e}"/>
            </url>
        `
    });
    return new Response(
        `
		<?xml version="1.0" encoding="UTF-8" ?>
		<urlset
			xmlns="https://www.sitemaps.org/schemas/sitemap/0.9"
			xmlns:xhtml="https://www.w3.org/1999/xhtml"
			xmlns:mobile="https://www.google.com/schemas/sitemap-mobile/1.0"
			xmlns:news="https://www.google.com/schemas/sitemap-news/0.9"
			xmlns:image="https://www.google.com/schemas/sitemap-image/1.1"
			xmlns:video="https://www.google.com/schemas/sitemap-video/1.1"
		>
            <url>
                <loc>https://rent-a-car-cuba.com/</loc>
                <xhtml:link rel="alternate" hreflang="es" href="https://rent-a-car-cuba.com/es"/>
                <xhtml:link rel="alternate" hreflang="en" href="https://rent-a-car-cuba.com/en"/>
                <changefreq>daily</changefreq>
            </url>
            
            <!-- LINKS -->
                    ${_result}
            <!-- POSTS -->
            
		</urlset>`.trim(),
        {
            headers: {
                'Content-Type': 'application/xml'
            }
        }
    );
}

{/* <url>
                <loc>https://rent-a-car-cuba.com/rental</loc>
                <xhtml:link rel="alternate" hreflang="es" href="https://rent-a-car-cuba.com/es/rental"/>
                <xhtml:link rel="alternate" hreflang="en" href="https://rent-a-car-cuba.com/en/rental"/>
            </url>
            <url>
                <loc>https://rent-a-car-cuba.com/contact</loc>
                <xhtml:link rel="alternate" hreflang="es" href="https://rent-a-car-cuba.com/es/contact"/>
                <xhtml:link rel="alternate" hreflang="en" href="https://rent-a-car-cuba.com/en/contact"/>
            </url>
            <url>
                <loc>https://rent-a-car-cuba.com/help</loc>
                <xhtml:link rel="alternate" hreflang="es" href="https://rent-a-car-cuba.com/es/help"/>
                <xhtml:link rel="alternate" hreflang="en" href="https://rent-a-car-cuba.com/en/help"/>
            </url>
            <url>
                <loc>https://rent-a-car-cuba.com/about</loc>
                <xhtml:link rel="alternate" hreflang="es" href="https://rent-a-car-cuba.com/es/about"/>
                <xhtml:link rel="alternate" hreflang="en" href="https://rent-a-car-cuba.com/en/about"/>
            </url>
            <url>
                <loc>https://rent-a-car-cuba.com/legal</loc>
                <xhtml:link rel="alternate" hreflang="es" href="https://rent-a-car-cuba.com/es/legal"/>
                <xhtml:link rel="alternate" hreflang="en" href="https://rent-a-car-cuba.com/en/legal"/>
            </url>
            <url>
                <loc>https://rent-a-car-cuba.com/privacy</loc>
                <xhtml:link rel="alternate" hreflang="es" href="https://rent-a-car-cuba.com/es/privacy"/>
                <xhtml:link rel="alternate" hreflang="en" href="https://rent-a-car-cuba.com/en/privacy"/>
            </url>
            <url>
                <loc>https://rent-a-car-cuba.com/terms-of-use</loc>
                <xhtml:link rel="alternate" hreflang="es" href="https://rent-a-car-cuba.com/es/terms-of-use"/>
                <xhtml:link rel="alternate" hreflang="en" href="https://rent-a-car-cuba.com/en/terms-of-use"/>
            </url> */}