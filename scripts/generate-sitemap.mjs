#!/usr/bin/env node

// Build script to generate sitemaps for the Cyrenza platform
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { generateXMLSitemap, generateHTMLSitemap, generateRobotsTxt } from '../src/utils/sitemap.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const publicDir = join(__dirname, '../public');

// Ensure public directory exists
try {
  mkdirSync(publicDir, { recursive: true });
} catch (err) {
  // Directory might already exist
}

const BASE_URL = process.env.VITE_BASE_URL || 'https://cyrenza.com';

console.log('🗺️  Generating sitemaps...');

try {
  // Generate XML sitemap
  const xmlSitemap = generateXMLSitemap(BASE_URL);
  writeFileSync(join(publicDir, 'sitemap.xml'), xmlSitemap);
  console.log('✅ Generated XML sitemap at /public/sitemap.xml');

  // Generate HTML sitemap (for reference, the React component handles the actual page)
  const htmlSitemap = generateHTMLSitemap();
  writeFileSync(join(publicDir, 'sitemap.html'), htmlSitemap);
  console.log('✅ Generated HTML sitemap at /public/sitemap.html');

  // Generate robots.txt
  const robotsTxt = generateRobotsTxt(BASE_URL);
  writeFileSync(join(publicDir, 'robots.txt'), robotsTxt);
  console.log('✅ Generated robots.txt at /public/robots.txt');

  console.log('🎉 All SEO files generated successfully!');
  console.log(`📊 Base URL: ${BASE_URL}`);
  
} catch (error) {
  console.error('❌ Error generating sitemaps:', error);
  process.exit(1);
}
