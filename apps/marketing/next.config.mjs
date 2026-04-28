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
      
      // Solutions index redirects to homepage
      { source: '/solutions', destination: '/', permanent: false },
      
      // Legacy blog routes (CMS posts now live under /resources/blog)
      { source: '/blog', destination: '/resources/blog', permanent: true },
      { source: '/blog/:slug', destination: '/resources/blog/:slug', permanent: true },

      // Legacy routes
      { source: '/about', destination: '/company/about', permanent: true },
      { source: '/terms', destination: '/legal/terms', permanent: true },
      { source: '/privacy', destination: '/legal/privacy', permanent: true },
      { source: '/cookies', destination: '/legal/cookies', permanent: true },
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
