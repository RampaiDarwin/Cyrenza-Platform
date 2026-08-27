import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Content retired — Cyrenza</title></head><body><main><h1>Content retired</h1><p>This page described an earlier Cyrenza company narrative and is no longer published.</p><p><a href="/">Return to Cyrenza</a></p></main></body></html>`;

  return new Response(body, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Retired-Path": pathname,
    },
  });
}

export const config = {
  matcher: [
    "/platform/:path*",
    "/solutions/:path*",
    "/resources/:path*",
    "/blog/:path*",
    "/benchmarks/:path*",
    "/workflows",
    "/pricing",
    "/roi",
    "/security",
    "/company/story",
    "/company/newsroom",
    "/documents/demo/:path*",
    "/legal/acceptable-use-policy",
    "/legal/ai-policy",
    "/legal/data-processing-addendum",
    "/legal/data-transfers-addendum",
    "/legal/documentation",
    "/legal/law-enforcement-requests",
    "/legal/platform-agreement",
    "/legal/security",
    "/legal/security-addendum",
    "/legal/subprocessors",
    "/legal/support-and-service-level-terms",
  ],
};
