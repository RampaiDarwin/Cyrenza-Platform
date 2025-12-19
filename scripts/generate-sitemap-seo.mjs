import fs from 'fs';
import path from 'path';

const baseUrl = 'https://cyrenza.com';

// Define all the routes that should be included in the sitemap
const routes = [
  {
    path: '/',
    priority: '1.0',
    changefreq: 'daily'
  },
  {
    path: '/solutions',
    priority: '0.9',
    changefreq: 'weekly'
  },
  {
    path: '/about',
    priority: '0.8',
    changefreq: 'monthly'
  },
  {
    path: '/contact',
    priority: '0.8',
    changefreq: 'monthly'
  },
  {
    path: '/demo',
    priority: '0.9',
    changefreq: 'weekly'
  },
  {
    path: '/demo/interactive',
    priority: '0.8',
    changefreq: 'weekly'
  },
  {
    path: '/blog',
    priority: '0.8',
    changefreq: 'weekly'
  },
  // Blog posts
  {
    path: '/blog/what-is-cyrenza',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/cyrenza-platform',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/future-of-work',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/ai-in-finance',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/how-ai-employees-transform-work',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/five-signs-ready',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/biggest-ai-gaps',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/ai-ethics',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/future-ai-leadership',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/prepare-business-ai',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/blog/why-businesses-replace-teams',
    priority: '0.7',
    changefreq: 'monthly'
  },
  // Solution pages
  {
    path: '/solutions/agencies',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/solutions/startups',
    priority: '0.7',
    changefreq: 'monthly'
  },
  {
    path: '/solutions/ecommerce',
    priority: '0.7',
    changefreq: 'monthly'
  },
  // Legal pages
  {
    path: '/terms-of-use',
    priority: '0.3',
    changefreq: 'yearly'
  },
  {
    path: '/cookie-policy',
    priority: '0.3',
    changefreq: 'yearly'
  }
];

function generateSitemap() {
  const currentDate = new Date().toISOString();
  
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(route => `  <url>
    <loc>${baseUrl}${route.path}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  // Write to public directory
  const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
  fs.writeFileSync(sitemapPath, sitemap);
  
  console.log(`✅ Sitemap generated with ${routes.length} URLs`);
  console.log(`📁 Saved to: ${sitemapPath}`);
}

// Generate robots.txt
function generateRobotsTxt() {
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml

# Block admin and private areas
Disallow: /app/
Disallow: /auth/
Disallow: /admin/
Disallow: /api/
`;

  const robotsPath = path.join(process.cwd(), 'public', 'robots.txt');
  fs.writeFileSync(robotsPath, robotsTxt);
  
  console.log('✅ Robots.txt generated');
  console.log(`📁 Saved to: ${robotsPath}`);
}

// Run both generators
generateSitemap();
generateRobotsTxt();
