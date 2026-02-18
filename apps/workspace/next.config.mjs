/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // Allow dev tunnel access
  allowedDevOrigins: ['4cs0dhj8-3001.inc1.devtunnels.ms'],
  
  // Handle static assets from public folder
  images: {
    unoptimized: true, // Can optimize later
  },

  // Redirects from old routes
  async redirects() {
    return [
      // Root redirects to workspace
      { source: '/', destination: '/workspace', permanent: false },
      
      // Auth routes - clean URLs
      { source: '/login', destination: '/auth/login', permanent: true },
      { source: '/register', destination: '/auth/register', permanent: true },
      { source: '/signup', destination: '/auth/register', permanent: true },
      
      // Legacy app routes
      { source: '/app', destination: '/workspace', permanent: true },
      { source: '/app/workspace', destination: '/workspace', permanent: true },
      { source: '/app/ai/employees', destination: '/workspace', permanent: true },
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

  // Transpile specific packages if needed
  transpilePackages: ['lucide-react', '@phosphor-icons/react'],

  // Turbopack configuration (using new stable turbopack)
  turbopack: {
    // Configuration for turbopack if needed
  },

  // Experimental features
  experimental: {
    // Enable server actions
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
