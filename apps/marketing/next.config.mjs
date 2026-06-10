/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  
  // Handle static assets from public folder
  images: {
    unoptimized: true, // Can optimize later
  },

  // Redirects from old routes
  async redirects() {
    return [
      // Auth routes
      { source: '/login', destination: '/auth/login', permanent: true },
      { source: '/register', destination: '/auth/register', permanent: true },
      { source: '/signup', destination: '/auth/register', permanent: true },
      
      // Blog listing lives under /resources/blog; detail pages stay at /blog/<slug>
      { source: '/blog', destination: '/resources/blog', permanent: true },

      // Legacy routes
      { source: '/about', destination: '/company/about', permanent: true },
      { source: '/terms', destination: '/legal/terms', permanent: true },
      { source: '/privacy', destination: '/legal/privacy', permanent: true },
      { source: '/cookies', destination: '/legal/cookies', permanent: true },

      // CRE refocus (2026-06): retired industry pages route to the Solutions overview
      { source: '/solutions/business', destination: '/solutions', permanent: true },
      { source: '/solutions/consulting', destination: '/solutions', permanent: true },
      { source: '/solutions/finance', destination: '/solutions', permanent: true },
      { source: '/solutions/insurance', destination: '/solutions', permanent: true },
      { source: '/solutions/legal', destination: '/solutions', permanent: true },
      { source: '/solutions/marketing', destination: '/solutions', permanent: true },
      { source: '/solutions/real-estate', destination: '/solutions', permanent: true },
      { source: '/solutions/residential-real-estate', destination: '/solutions', permanent: true },
      { source: '/solutions/commercial-real-estate', destination: '/solutions', permanent: true },
      { source: '/knowledge-workers', destination: '/workflows', permanent: true },
      { source: '/meet-ai-employees', destination: '/workflows', permanent: true },

      // Benchmarks name model vendors + cover retired verticals (violates the
      // CRE-refocus hard rules). Parked — NOT deleted — behind a temporary
      // redirect until a CRE-only benchmarks page replaces it. Drop these two
      // entries to revive the routes.
      { source: '/benchmarks', destination: '/', permanent: false },
      { source: '/benchmarks/:path*', destination: '/', permanent: false },

      // Platform records pages flattened to /platform/*
      { source: '/platform/records/vault', destination: '/platform/vault', permanent: true },
      { source: '/platform/records/sources', destination: '/platform/sources', permanent: true },
      { source: '/platform/records/artifacts', destination: '/platform/artifacts', permanent: true },
      { source: '/platform/records/encyclopedia', destination: '/platform/encyclopedia', permanent: true },
    ];
  },

  // Headers for security and caching
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
