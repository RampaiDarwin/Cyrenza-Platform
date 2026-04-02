import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/link-preview?url=https://example.com
 *
 * Fetches a URL server-side and extracts Open Graph / meta tags
 * for link preview cards. Bypasses CORS since it runs on the server.
 *
 * Returns: { title, description, image, domain, favicon }
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  // Validate URL
  let parsed: URL;
  try {
    parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return NextResponse.json({ error: 'Invalid protocol' }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'CyrenzaBot/1.0 (Link Preview)',
        'Accept': 'text/html',
      },
      signal: controller.signal,
      redirect: 'follow',
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return NextResponse.json({
        title: null,
        description: null,
        image: null,
        domain: parsed.hostname,
        favicon: `https://www.google.com/s2/favicons?sz=32&domain=${parsed.hostname}`,
      });
    }

    // Only parse HTML responses
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      return NextResponse.json({
        title: null,
        description: contentType.split(';')[0],
        image: null,
        domain: parsed.hostname,
        favicon: `https://www.google.com/s2/favicons?sz=32&domain=${parsed.hostname}`,
      });
    }

    // Read first 16KB only — we just need the <head> section
    const reader = response.body?.getReader();
    if (!reader) {
      return NextResponse.json({ title: null, description: null, image: null, domain: parsed.hostname, favicon: null });
    }

    let html = '';
    const decoder = new TextDecoder();
    while (html.length < 16384) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
      // Stop once we've passed </head>
      if (html.includes('</head>')) break;
    }
    reader.cancel();

    // Extract meta tags with regex (no DOM parser needed for <head>)
    const getTag = (property: string): string | null => {
      // og:title, og:description, og:image
      const ogMatch = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`, 'i'))
        || html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, 'i'));
      return ogMatch?.[1] || null;
    };

    const title = getTag('og:title')
      || getTag('twitter:title')
      || html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim()
      || null;

    const description = getTag('og:description')
      || getTag('twitter:description')
      || getTag('description')
      || null;

    const image = getTag('og:image')
      || getTag('twitter:image')
      || null;

    return NextResponse.json(
      {
        title: title?.slice(0, 200) || null,
        description: description?.slice(0, 300) || null,
        image: image || null,
        domain: parsed.hostname,
        favicon: `https://www.google.com/s2/favicons?sz=32&domain=${parsed.hostname}`,
      },
      {
        headers: {
          'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        },
      }
    );
  } catch (error) {
    // Timeout or network error — return basic info
    return NextResponse.json({
      title: null,
      description: null,
      image: null,
      domain: parsed.hostname,
      favicon: `https://www.google.com/s2/favicons?sz=32&domain=${parsed.hostname}`,
    });
  }
}
