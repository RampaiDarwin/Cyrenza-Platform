const scriptSources = [
  "'self'",
  "'unsafe-inline'",
  ...(process.env.NODE_ENV === 'development' ? ["'unsafe-eval'"] : []),
  'https://va.vercel-scripts.com',
].join(' ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,

  async redirects() {
    return [
      { source: '/login', destination: '/auth/login', permanent: false },
      { source: '/invite', destination: '/auth/login', permanent: false },
    ];
  },

  // Allow dev tunnel access
  allowedDevOrigins: ['4cs0dhj8-3001.inc1.devtunnels.ms'],
  
  // Handle static assets from public folder
  images: {
    unoptimized: true, // Can optimize later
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
              `script-src ${scriptSources}`,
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

  // Transpile the icon packages consumed by client components.
  transpilePackages: ['lucide-react', '@phosphor-icons/react'],

  // Development uses Next's default Turbopack compiler; production builds use
  // Webpack so the narrow Auth0 warning policy below is deterministic.
  turbopack: {},

  webpack(config) {
    // Auth0's optional DPoP helper selects its crypto implementation at
    // runtime. DPoP is disabled here, so Webpack's expression-import warning
    // is non-actionable; keep the suppression restricted to that one module.
    config.ignoreWarnings = [
      ...(config.ignoreWarnings ?? []),
      {
        module: /@auth0[\\/]nextjs-auth0[\\/]dist[\\/]utils[\\/]dpopUtils\.js/,
        message: /Critical dependency: the request of a dependency is an expression/,
      },
    ];
    return config;
  },
};

export default nextConfig;
