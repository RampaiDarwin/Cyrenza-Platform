import path from 'node:path';
import { fileURLToPath } from 'node:url';


/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'),
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,

  async redirects() {
    return [
      { source: '/login', destination: '/auth/login', permanent: false },
      { source: '/invite', destination: '/auth/login', permanent: false },
    ];
  },

  // Explicit loopback rehearsal access, plus the existing development tunnel.
  allowedDevOrigins: ['127.0.0.1', '4cs0dhj8-3001.inc1.devtunnels.ms'],
  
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
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },

  // Transpile the icon packages consumed by client components.
  transpilePackages: ['@phosphor-icons/react'],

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
