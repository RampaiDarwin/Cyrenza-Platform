#!/usr/bin/env node

// Build script to generate sitemaps for the Cyrenza platform
const { writeFileSync, mkdirSync } = require('fs');
const { join } = require('path');

// Simpler sitemap generation without TypeScript imports
const ROUTES = {
  HOME: '/',
  LANDING: '/landing',
  DEMO: '/demo',
  TALK_TO_SALES: '/talk-to-sales',
  MEET_AI_EMPLOYEES: '/meet-our-ai-employees',
  ONBOARDING: '/onboarding',
  PRODUCT_TOUR: '/product-tour',
  DASHBOARD: '/dashboard',
  WORKSPACE: '/workspace',
  AI_EMPLOYEES: '/ai-employees',
  TASKS: '/tasks',
  CONVERSATIONS: '/conversations',
  ANALYTICS: '/analytics',
  AI_ACTIVITY: '/ai-activity',
  TASK_MANAGEMENT: '/task-management',
  INTEGRATIONS: '/integrations',
  FILES_DOCUMENTS: '/files',
  CALENDAR: '/calendar',
  MESSAGES: '/messages',
  ARCHIVE: '/archive',
  SETTINGS: '/settings',
  PROFILE: '/profile',
  LOGIN: '/login',
  REGISTER: '/register',
  SITEMAP: '/sitemap',
};

// Define sitemap entries with SEO metadata
const SITEMAP_ENTRIES = [
  // Public pages (high priority)
  {
    url: ROUTES.HOME,
    priority: '1.0',
    changefreq: 'weekly',
    title: 'Cyrenza - AI-Powered Workforce Platform',
  },
  {
    url: ROUTES.DEMO,
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Interactive Demo - Cyrenza AI Platform',
  },
  {
    url: ROUTES.MEET_AI_EMPLOYEES,
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Meet Our AI Employees - Cyrenza',
  },
  {
    url: ROUTES.TALK_TO_SALES,
    priority: '0.8',
    changefreq: 'monthly',
    title: 'Talk to Sales - Cyrenza',
  },
  // Platform pages (medium-high priority)
  {
    url: ROUTES.WORKSPACE,
    priority: '0.9',
    changefreq: 'daily',
    title: 'AI Workspace - Cyrenza',
  },
  {
    url: ROUTES.AI_EMPLOYEES,
    priority: '0.8',
    changefreq: 'daily',
    title: 'AI Employees Dashboard - Cyrenza',
  },
  {
    url: ROUTES.DASHBOARD,
    priority: '0.8',
    changefreq: 'daily',
    title: 'Dashboard - Cyrenza',
  },
  // Feature pages (medium priority)
  {
    url: ROUTES.TASK_MANAGEMENT,
    priority: '0.7',
    changefreq: 'daily',
    title: 'Task Management - Cyrenza',
  },
  {
    url: ROUTES.ANALYTICS,
    priority: '0.7',
    changefreq: 'weekly',
    title: 'Analytics - Cyrenza',
  },
  {
    url: ROUTES.AI_ACTIVITY,
    priority: '0.7',
    changefreq: 'daily',
    title: 'AI Activity - Cyrenza',
  },
  {
    url: ROUTES.INTEGRATIONS,
    priority: '0.6',
    changefreq: 'weekly',
    title: 'Integrations - Cyrenza',
  },
  {
    url: ROUTES.FILES_DOCUMENTS,
    priority: '0.6',
    changefreq: 'weekly',
    title: 'Files & Documents - Cyrenza',
  },
  {
    url: ROUTES.CALENDAR,
    priority: '0.6',
    changefreq: 'daily',
    title: 'Calendar - Cyrenza',
  },
  {
    url: ROUTES.CONVERSATIONS,
    priority: '0.6',
    changefreq: 'daily',
    title: 'Conversations - Cyrenza',
  },
  {
    url: ROUTES.MESSAGES,
    priority: '0.6',
    changefreq: 'daily',
    title: 'Messages - Cyrenza',
  },
  // Utility pages (lower priority)
  {
    url: ROUTES.ARCHIVE,
    priority: '0.5',
    changefreq: 'monthly',
    title: 'Archive - Cyrenza',
  },
  {
    url: ROUTES.SETTINGS,
    priority: '0.5',
    changefreq: 'monthly',
    title: 'Settings - Cyrenza',
  },
  {
    url: ROUTES.PROFILE,
    priority: '0.4',
    changefreq: 'monthly',
    title: 'Profile - Cyrenza',
  },
  // Onboarding & Auth
  {
    url: ROUTES.ONBOARDING,
    priority: '0.6',
    changefreq: 'monthly',
    title: 'Getting Started - Cyrenza',
  },
  {
    url: ROUTES.PRODUCT_TOUR,
    priority: '0.6',
    changefreq: 'monthly',
    title: 'Product Tour - Cyrenza',
  },
  {
    url: ROUTES.LOGIN,
    priority: '0.5',
    changefreq: 'yearly',
    title: 'Login - Cyrenza',
  },
  {
    url: ROUTES.REGISTER,
    priority: '0.5',
    changefreq: 'yearly',
    title: 'Sign Up - Cyrenza',
  },
  {
    url: ROUTES.SITEMAP,
    priority: '0.3',
    changefreq: 'monthly',
    title: 'Sitemap - Cyrenza',
  },
];

// Generate XML sitemap
const generateXMLSitemap = (baseUrl = 'https://cyrenza.com') => {
  const currentDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  
  const urlEntries = SITEMAP_ENTRIES
    .filter(entry => !entry.url.includes(':')) // Exclude parameterized routes
    .map(entry => `
  <url>
    <loc>${baseUrl}${entry.url}</loc>
    <lastmod>${entry.lastmod || currentDate}</lastmod>
    <changefreq>${entry.changefreq || 'weekly'}</changefreq>
    <priority>${entry.priority || '0.5'}</priority>
  </url>`)
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
};

// Generate robots.txt content
const generateRobotsTxt = (baseUrl = 'https://cyrenza.com') => {
  return `User-agent: *
Allow: /

# Sitemap location
Sitemap: ${baseUrl}/sitemap.xml

# Crawl delay (optional)
Crawl-delay: 1

# Disallow sensitive areas
Disallow: /api/
Disallow: /admin/
Disallow: /_next/
Disallow: /static/
`;
};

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

  // Generate robots.txt
  const robotsTxt = generateRobotsTxt(BASE_URL);
  writeFileSync(join(publicDir, 'robots.txt'), robotsTxt);
  console.log('✅ Generated robots.txt at /public/robots.txt');

  console.log('🎉 All SEO files generated successfully!');
  console.log(`📊 Base URL: ${BASE_URL}`);
  console.log(`📄 Total pages in sitemap: ${SITEMAP_ENTRIES.filter(e => !e.url.includes(':')).length}`);
  
} catch (error) {
  console.error('❌ Error generating sitemaps:', error);
  process.exit(1);
}
