import createMDX from '@next/mdx';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
  
  images: {
    unoptimized: true,
  },

  async redirects() {
    return [
      { source: '/terms', destination: 'https://cyrenza.com/legal/terms', permanent: false },
      { source: '/privacy', destination: 'https://cyrenza.com/legal/privacy', permanent: false },
      { source: '/cookies', destination: 'https://cyrenza.com/legal/cookies', permanent: false },
      { source: '/security', destination: 'https://cyrenza.com/legal/security', permanent: false },
    ];
  },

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

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);
