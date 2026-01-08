import { ROUTES } from '@/router/routes';

export interface SitemapEntry {
  url: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: string;
  title?: string;
  description?: string;
}

// Define sitemap entries with SEO metadata
export const SITEMAP_ENTRIES: SitemapEntry[] = [
  // High Priority Marketing Pages (Public-facing)
  {
    url: ROUTES.ROOT,
    priority: '1.0',
    changefreq: 'weekly',
    title: 'Cyrenza - AI Knowledge Worker Platform | 80 Specialized Knowledge Workers',
    description: 'Deploy 80 specialized Knowledge Workers across Finance, Legal, Real Estate, Marketing, Insurance, Consulting, Business & Commercial Real Estate. Transform your business with Knowledge Workers.'
  },
  {
    url: ROUTES.KNOWLEDGE_WORKERS,
    priority: '0.95',
    changefreq: 'weekly',
    title: 'AI Knowledge Workers - 80 Specialized Knowledge Workers | Cyrenza',
    description: 'Meet our 80 Knowledge Workers specialized across 8 industries: Finance, Legal, Real Estate, Marketing, Insurance, Consulting, Business & Commercial Real Estate.'
  },
  {
    url: ROUTES.DEMO_LANDING,
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Interactive Knowledge Worker Demo - Experience Cyrenza Platform',
    description: 'Try Cyrenza Knowledge Workers with our interactive demo. See how Knowledge Workers transform business operations.'
  },
  {
    url: ROUTES.MEET_AI_EMPLOYEES,
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Meet Our Knowledge Workers - Specialized Digital Workforce | Cyrenza',
    description: 'Discover Cyrenza comprehensive Knowledge Worker roster. From financial analysts to legal researchers.'
  },

  // Marketing & Solutions Pages
  {
    url: ROUTES.SOLUTIONS,
    priority: '0.85',
    changefreq: 'weekly',
    title: 'AI Solutions for Every Industry | Cyrenza Platform',
    description: 'Industry-specific AI workforce solutions across 8 specialized verticals.'
  },
  {
    url: ROUTES.BUSINESS_SOLUTIONS,
    priority: '0.8',
    changefreq: 'weekly',
    title: 'AI Solutions for Business | Cyrenza',
    description: 'AI Knowledge Workers that handle operations, analytics, and strategy so your team can focus on growth.'
  },
  {
    url: ROUTES.CONSULTING_SOLUTIONS,
    priority: '0.8',
    changefreq: 'weekly',
    title: 'AI Solutions for Consulting | Cyrenza',
    description: 'AI Knowledge Workers that accelerate research, strategy, and deliverables so consultants can focus on clients.'
  },
  {
    url: ROUTES.FINANCE_SOLUTIONS,
    priority: '0.8',
    changefreq: 'weekly',
    title: 'AI Solutions for Finance | Cyrenza',
    description: 'AI Knowledge Workers that handle analysis, reporting, and forecasting so your team can focus on decisions.'
  },
  {
    url: ROUTES.INSURANCE_SOLUTIONS,
    priority: '0.8',
    changefreq: 'weekly',
    title: 'AI Solutions for Insurance | Cyrenza',
    description: 'AI Knowledge Workers that handle underwriting, claims, and compliance so your team can focus on policyholders.'
  },
  {
    url: ROUTES.LEGAL_SOLUTIONS,
    priority: '0.8',
    changefreq: 'weekly',
    title: 'AI Solutions for Legal | Cyrenza',
    description: 'AI Knowledge Workers that handle research, contracts, and compliance so lawyers can focus on counsel.'
  },
  {
    url: ROUTES.REAL_ESTATE_SOLUTIONS,
    priority: '0.8',
    changefreq: 'weekly',
    title: 'AI Solutions for Real Estate | Cyrenza',
    description: 'AI Knowledge Workers that handle property management, leasing, and valuations so agents can focus on deals.'
  },
  {
    url: ROUTES.COMMERCIAL_REAL_ESTATE_SOLUTIONS,
    priority: '0.8',
    changefreq: 'weekly',
    title: 'AI Solutions for Commercial Real Estate | Cyrenza',
    description: 'AI Knowledge Workers that handle asset management, investment analysis, and market research so teams can focus on portfolio growth.'
  },
  {
    url: ROUTES.MARKETING_SOLUTIONS,
    priority: '0.8',
    changefreq: 'weekly',
    title: 'AI Solutions for Marketing | Cyrenza',
    description: 'AI Knowledge Workers that handle campaigns, analytics, and content so marketers can focus on creativity.'
  },

  // Company & Information Pages
  {
    url: ROUTES.PRICING,
    priority: '0.85',
    changefreq: 'weekly',
    title: 'Pricing - Knowledge Worker Platform | Cyrenza',
    description: 'Transparent pricing for Knowledge Workers. Scale your AI workforce with flexible plans.'
  },
  {
    url: ROUTES.ABOUT,
    priority: '0.8',
    changefreq: 'monthly',
    title: 'About Cyrenza - Leading Knowledge Worker Platform Company',
    description: 'Learn about Cyrenza mission to transform work through specialized Knowledge Workers.'
  },
  {
    url: ROUTES.FEATURES,
    priority: '0.8',
    changefreq: 'weekly',
    title: 'Platform Features - Knowledge Worker Capabilities | Cyrenza',
    description: 'Explore Cyrenza powerful features: task automation, AI collaboration, workflow orchestration.'
  },
  {
    url: ROUTES.BLOGS,
    priority: '0.75',
    changefreq: 'daily',
    title: 'AI & Future of Work Blog | Cyrenza',
    description: 'Expert insights on Knowledge Workers, digital transformation, and the future of work.'
  },

  // Product Pages (App-level) - Lower priority for public search
  {
    url: ROUTES.WORKSPACE,
    priority: '0.6',
    changefreq: 'daily',
    title: 'AI Workspace - Collaborate with Knowledge Workers | Cyrenza',
    description: 'Your intelligent workspace where Knowledge Workers collaborate to execute tasks and manage projects.'
  },
  {
    url: ROUTES.AI_EMPLOYEES,
    priority: '0.6',
    changefreq: 'daily',
    title: 'Knowledge Worker Dashboard - Manage Your AI Workforce | Cyrenza',
    description: 'Manage, monitor, and interact with your Knowledge Workers from a centralized dashboard.'
  },

  // Feature pages (medium priority)
  {
    url: ROUTES.TASK_MANAGEMENT_NEW,
    priority: '0.7',
    changefreq: 'daily',
    title: 'Task Management - Cyrenza',
    description: 'Create, assign, and track tasks for your Knowledge Workers.'
  },
  {
    url: ROUTES.ANALYTICS,
    priority: '0.7',
    changefreq: 'weekly',
    title: 'Analytics - Cyrenza',
    description: 'Detailed insights into your AI workforce performance and productivity.'
  },
  {
    url: ROUTES.AI_ACTIVITY_DASHBOARD,
    priority: '0.7',
    changefreq: 'daily',
    title: 'AI Activity - Cyrenza',
    description: 'Real-time activity feed of your Knowledge Workers and their tasks.'
  },
  {
    url: ROUTES.INTEGRATIONS,
    priority: '0.6',
    changefreq: 'weekly',
    title: 'Integrations - Cyrenza',
    description: 'Connect Cyrenza with your existing tools and workflows.'
  },
  {
    url: ROUTES.FILES_DOCUMENTS,
    priority: '0.6',
    changefreq: 'weekly',
    title: 'Files & Documents - Cyrenza',
    description: 'Manage documents and files shared with your Knowledge Workers.'
  },
  {
    url: ROUTES.CONVERSATIONS,
    priority: '0.6',
    changefreq: 'daily',
    title: 'Conversations - Cyrenza',
    description: 'Chat history and conversations with your Knowledge Workers.'
  },
  {
    url: ROUTES.MESSAGES,
    priority: '0.6',
    changefreq: 'daily',
    title: 'Messages - Cyrenza',
    description: 'Internal messaging and communication hub.'
  },

  // Utility pages (lower priority)
  {
    url: ROUTES.ARCHIVE,
    priority: '0.5',
    changefreq: 'monthly',
    title: 'Archive - Cyrenza',
    description: 'Archived tasks, conversations, and historical data.'
  },

  // Onboarding & Auth (medium priority for UX)
  {
    url: ROUTES.LOGIN,
    priority: '0.5',
    changefreq: 'yearly',
    title: 'Login - Cyrenza',
    description: 'Access your Cyrenza AI workspace account.'
  }
];

// Generate XML sitemap
export const generateXMLSitemap = (baseUrl: string = 'https://cyrenza.com'): string => {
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

// Generate HTML sitemap for users
export const generateHTMLSitemap = (): string => {
  const groupedEntries = SITEMAP_ENTRIES
    .filter(entry => !entry.url.includes(':'))
    .reduce((groups, entry) => {
      let category = 'Other';
      
      if ([ROUTES.ROOT, ROUTES.DEMO_LANDING, ROUTES.MEET_AI_EMPLOYEES].includes(entry.url as any)) {
        category = 'Marketing & Info';
      } else if ([ROUTES.WORKSPACE, ROUTES.AI_EMPLOYEES, ROUTES.DASHBOARD].includes(entry.url as any)) {
        category = 'Core Platform';
      } else if ([ROUTES.TASK_MANAGEMENT_NEW, ROUTES.ANALYTICS, ROUTES.AI_ACTIVITY_DASHBOARD, ROUTES.INTEGRATIONS].includes(entry.url as any)) {
        category = 'Features';
      } else if ([ROUTES.LOGIN].includes(entry.url as any)) {
        category = 'Account & Setup';
      } else if ([ROUTES.ARCHIVE].includes(entry.url as any)) {
        category = 'Account Management';
      } else {
        category = 'Tools & Utilities';
      }
      
      if (!groups[category]) groups[category] = [];
      groups[category].push(entry);
      return groups;
    }, {} as Record<string, SitemapEntry[]>);

  const sections = Object.entries(groupedEntries)
    .map(([category, entries]) => `
    <div class="sitemap-section">
      <h2>${category}</h2>
      <ul>
        ${entries.map(entry => `
        <li>
          <a href="${entry.url}" title="${entry.description || entry.title}">
            ${entry.title || entry.url}
          </a>
          ${entry.description ? `<p class="description">${entry.description}</p>` : ''}
        </li>`).join('')}
      </ul>
    </div>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sitemap - Cyrenza AI Platform</title>
  <meta name="description" content="Complete sitemap of Cyrenza AI platform pages and features">
  <style>
    body { 
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
      max-width: 1200px; 
      margin: 0 auto; 
      padding: 2rem; 
      line-height: 1.6;
      color: #333;
    }
    .header { 
      text-align: center; 
      margin-bottom: 3rem; 
      border-bottom: 2px solid #f0f0f0; 
      padding-bottom: 2rem; 
    }
    .header h1 { 
      color: #000; 
      margin-bottom: 0.5rem; 
      font-size: 2.5rem;
      font-weight: 600;
    }
    .sitemap-section { 
      margin-bottom: 3rem; 
    }
    .sitemap-section h2 { 
      color: #000; 
      border-left: 4px solid #000; 
      padding-left: 1rem; 
      margin-bottom: 1rem;
      font-size: 1.5rem;
      font-weight: 600;
    }
    .sitemap-section ul { 
      list-style: none; 
      padding: 0; 
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1rem;
    }
    .sitemap-section li { 
      background: #f8f9fa; 
      padding: 1rem; 
      border-radius: 8px; 
      border: 1px solid #e9ecef;
      transition: all 0.2s ease;
    }
    .sitemap-section li:hover { 
      background: #e9ecef; 
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .sitemap-section a { 
      color: #000; 
      text-decoration: none; 
      font-weight: 600; 
      display: block;
      margin-bottom: 0.5rem;
    }
    .sitemap-section a:hover { 
      color: #333; 
    }
    .description { 
      color: #666; 
      font-size: 0.9rem; 
      margin: 0; 
    }
    .footer {
      text-align: center;
      margin-top: 3rem;
      padding-top: 2rem;
      border-top: 1px solid #e9ecef;
      color: #666;
      font-size: 0.9rem;
    }
    @media (max-width: 768px) {
      body { padding: 1rem; }
      .header h1 { font-size: 2rem; }
      .sitemap-section ul { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Cyrenza Platform Sitemap</h1>
    <p>Complete directory of all pages and features</p>
  </div>
  
  ${sections}
  
  <div class="footer">
    <p>© ${new Date().getFullYear()} Cyrenza. All rights reserved.</p>
    <p>Last updated: ${new Date().toLocaleDateString()}</p>
  </div>
</body>
</html>`;
};

// Robots.txt content
export const generateRobotsTxt = (baseUrl: string = 'https://cyrenza.com'): string => {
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
