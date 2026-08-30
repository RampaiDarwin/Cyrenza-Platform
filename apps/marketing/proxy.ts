import { NextResponse, type NextRequest } from "next/server";

const publicPages = new Set([
  "/",
  "/partnerships",
  "/legal",
  "/legal/website-terms-of-use",
  "/legal/privacy-policy",
  "/legal/cookie-policy",
  "/legal/professional-authority-and-ai-policy",
  "/contact-sales",
]);

function isOperationalPath(pathname: string) {
  return (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_vercel/") ||
    /\.[a-z0-9]+$/i.test(pathname)
  );
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (publicPages.has(pathname) || isOperationalPath(pathname)) {
    return NextResponse.next();
  }

  const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Content retired — Cyrenza</title></head><body><main><h1>Content retired</h1><p>This page described an earlier Cyrenza company narrative and is no longer published.</p><p><a href="/">Return to Cyrenza</a></p></main></body></html>`;

  return new Response(body, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Retired-Path": pathname,
    },
  });
}

export const config = {
  matcher: "/:path*",
};
