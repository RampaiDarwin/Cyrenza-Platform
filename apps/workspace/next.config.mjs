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

  // Proxy API requests through Next.js so the browser never needs direct
  // access to the backend — critical for dev tunnel access where the remote
  // browser can't reach localhost:8000.
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    return [
      {
        source: '/api/proxy/:path*',
        destination: `${backendUrl}/:path*`,
      },
    ];
  },

  // Redirects from old routes
  async redirects() {
    return [
      // Legacy /workspace route redirects to root
      { source: '/workspace', destination: '/', permanent: true },
      
      { source: '/register', destination: '/login', permanent: true },
      { source: '/signup', destination: '/login', permanent: true },
      { source: '/auth/register', destination: '/login', permanent: true },
      { source: '/auth/forgot-password', destination: '/login', permanent: true },
      { source: '/auth/verify-email', destination: '/login', permanent: true },
      
      // Legacy app routes
      { source: '/app', destination: '/', permanent: true },
      { source: '/app/workspace', destination: '/', permanent: true },
      { source: '/app/ai/employees', destination: '/', permanent: true },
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
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: blob: https: http://localhost:* http://127.0.0.1:*",
              "font-src 'self' data: https://fonts.gstatic.com",
              "connect-src 'self' https://*.cyrenza.com wss://*.cyrenza.com http://localhost:* ws://localhost:* http://127.0.0.1:* ws://127.0.0.1:* https://*.devtunnels.ms wss://*.devtunnels.ms https://va.vercel-scripts.com",
              "frame-src 'self' blob:",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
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
