/**
 * Dynamic Sitemap Generator for Cyrenza Marketing Site
 * Automatically generates sitemap.xml from route configuration
 * Run with: node generate-sitemap.js
 */

import { writeFileSync } from 'fs';
import { join } from 'path';

// All public routes that should be indexed
const publicRoutes = [
  // Core Marketing Pages
  { url: '/', priority: 1.0, changefreq: 'daily' },
  { url: '/knowledge-workers', priority: 0.95, changefreq: 'weekly' },
  { url: '/meet-ai-employees', priority: 0.95, changefreq: 'weekly' },
  
  // Solutions
  { url: '/solutions', priority: 0.9, changefreq: 'weekly' },
  { url: '/solutions/startups', priority: 0.8, changefreq: 'monthly' },
  { url: '/solutions/enterprises', priority: 0.8, changefreq: 'monthly' },
  { url: '/solutions/agencies', priority: 0.8, changefreq: 'monthly' },
  { url: '/solutions/ecommerce', priority: 0.8, changefreq: 'monthly' },
  
  // Company Pages
  { url: '/company/about', priority: 0.8, changefreq: 'monthly' },
  { url: '/partnerships', priority: 0.7, changefreq: 'monthly' },
  { url: '/company/pricing', priority: 0.9, changefreq: 'weekly' },
  { url: '/company/features', priority: 0.85, changefreq: 'weekly' },
  { url: '/company/blog', priority: 0.8, changefreq: 'daily' },
  { url: '/company/resources', priority: 0.7, changefreq: 'weekly' },
  
  // Blog Posts
  { url: '/blog/cyrenza-the-ultimate-ai-employee-platform-for-modern-businesses', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/why-businesses-replace-teams-with-ai-employees', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/how-ai-employees-transform-work', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/unleashing-the-power-of-ai-in-finance', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/the-future-of-work-is-here-navigating-the-ai-revolution', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/ai-ethics-navigating-the-moral-landscape-of-intelligent-automation', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/what-is-cyrenza', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/biggest-ai-gaps', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/five-signs-ready', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/future-ai-leadership', priority: 0.75, changefreq: 'monthly' },
  { url: '/blog/prepare-business-ai', priority: 0.75, changefreq: 'monthly' },
  
  // Demo & Interactive
  { url: '/demo', priority: 0.85, changefreq: 'weekly' },
  { url: '/demo/interactive', priority: 0.8, changefreq: 'weekly' },
  
  // Contact & Sales
  { url: '/contact', priority: 0.8, changefreq: 'monthly' },
  { url: '/contact/sales', priority: 0.8, changefreq: 'monthly' },
  
  // Legal Pages
  { url: '/legal/terms', priority: 0.3, changefreq: 'yearly' },
  { url: '/legal/privacy', priority: 0.3, changefreq: 'yearly' },
  { url: '/legal/cookies', priority: 0.3, changefreq: 'yearly' },
  { url: '/legal/ai-policy', priority: 0.3, changefreq: 'yearly' },
  { url: '/legal/security', priority: 0.4, changefreq: 'quarterly' },
  { url: '/legal/documentation', priority: 0.5, changefreq: 'monthly' },
];

/**
 * Generate sitemap XML content
 */
function generateSitemap() {
  const baseUrl = 'https://cyrenza.com';
  const lastmod = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`;

  // Add all public routes
  publicRoutes.forEach(route => {
    xml += `  
  <url>
    <loc>${baseUrl}${route.url}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>
`;
  });

  xml += `
</urlset>`;

  return xml;
}

/**
 * Generate sitemap and save to public folder
 */
function saveSitemap() {
  try {
    const sitemapContent = generateSitemap();
    const outputPath = join(process.cwd(), 'public', 'sitemap.xml');
    
    writeFileSync(outputPath, sitemapContent, 'utf-8');
    
    console.log('✅ Sitemap generated successfully!');
    console.log(`📄 Location: ${outputPath}`);
    console.log(`📊 Total URLs: ${publicRoutes.length}`);
    console.log(`📅 Last Modified: ${new Date().toISOString().split('T')[0]}`);
    console.log('\n📝 Next steps:');
    console.log('   1. Commit the updated sitemap.xml');
    console.log('   2. Deploy to production');
    console.log('   3. Submit to Google Search Console');
    console.log('   4. Verify in: https://search.google.com/search-console');
  } catch (error) {
    console.error('❌ Error generating sitemap:', error);
    process.exit(1);
  }
}

// Run generator
saveSitemap();

// Export for use in other scripts
export { generateSitemap, publicRoutes };
