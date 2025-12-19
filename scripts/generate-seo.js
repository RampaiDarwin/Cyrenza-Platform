#!/usr/bin/env node

/**
 * SEO Sitemap Generator for Cyrenza Platform
 * Updates sitemap.xml with current routes and metadata
 */

import { writeFileSync, readFileSync } from 'fs';
import { join } from 'path';
import { generateXMLSitemap, generateHTMLSitemap, generateRobotsTxt } from '../src/utils/sitemap.ts';

const publicDir = join(process.cwd(), 'public');
const currentDate = new Date().toISOString().split('T')[0];

console.log('🚀 Generating SEO files...');

try {
  // Generate and write XML sitemap
  const xmlSitemap = generateXMLSitemap('https://cyrenza.com');
  writeFileSync(join(publicDir, 'sitemap.xml'), xmlSitemap);
  console.log('✅ Generated sitemap.xml');

  // Generate and write HTML sitemap for users
  const htmlSitemap = generateHTMLSitemap();
  writeFileSync(join(publicDir, 'sitemap.html'), htmlSitemap);
  console.log('✅ Generated sitemap.html');

  // Generate and write robots.txt
  const robotsTxt = generateRobotsTxt('https://cyrenza.com');
  writeFileSync(join(publicDir, 'robots.txt'), robotsTxt);
  console.log('✅ Updated robots.txt');

  // Generate SEO report
  const seoReport = `# SEO Report - ${currentDate}

## Generated Files
- ✅ sitemap.xml (XML sitemap for search engines)
- ✅ sitemap.html (HTML sitemap for users)  
- ✅ robots.txt (Search engine directives)

## Key SEO Features
- 🎯 Marketing pages prioritized (priority 0.8-1.0)
- 🔒 Product pages indexed but lower priority (0.5-0.6)
- 📅 Updated: ${currentDate}
- 🌐 Base URL: https://cyrenza.com
- 📊 Total URLs: ${xmlSitemap.split('<url>').length - 1}

## Structure
- Marketing Site: / (Root level)
- Product App: /app/* (Application level)
- Authentication: /auth/*
- Legal: /legal/*
- Blog: /blog/*

## Next Steps
1. Submit sitemap.xml to Google Search Console
2. Submit sitemap.xml to Bing Webmaster Tools
3. Monitor search engine indexing
4. Update OpenGraph images
5. Add more structured data as needed
`;

  writeFileSync(join(process.cwd(), 'SEO_REPORT.md'), seoReport);
  console.log('✅ Generated SEO_REPORT.md');

  console.log('\n🎉 SEO files generated successfully!');
  console.log('📊 Total URLs in sitemap:', xmlSitemap.split('<url>').length - 1);
  console.log('📅 Last modified:', currentDate);
  
} catch (error) {
  console.error('❌ Error generating SEO files:', error);
  process.exit(1);
}
