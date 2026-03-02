"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component
interface StackedCardProps {
  number: string;
  title: string;
  description: string;
  index: number;
  totalCards: number;
}

const StackedCard = ({ number, title, description, index, totalCards }: StackedCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [0.92, 1, 1, 1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0.4, 1, 1, 1, 0.4]);
  const y = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [40, 0, 0, 0, -40]);

  return (
    <motion.div 
      ref={cardRef}
      style={{ opacity, scale, y }}
      className="w-full py-4"
    >
      <div className="min-h-[24rem] md:min-h-[28rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <h3 
            className="mt-4 text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {title}
          </h3>
          <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const MarketingPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that models your media mix,<br />
                <span className="text-gray-400">not just your content calendar</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#db2777' }}
              >
                10 Knowledge Workers engineered for performance marketing and brand strategy &mdash; from AARRR funnel analysis to media-mix modeling and incrementality testing. They understand ROAS, NRR decomposition, and Kapferer&apos;s Prism because that&apos;s how they were built to measure and optimize.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What These Agents Actually Do */}
      <section id="workflows" className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              What These Agents<br />
              <span className="text-gray-400">Actually Do</span>
            </h2>
          </div>

          <div>
            <StackedCard
              number="01"
              title="Brand Strategy & Architecture"
              description="Brand identity analysis using Kapferer's Prism and Aaker's Model. Brand equity measurement through Keller's pyramid from salience to resonance. Architecture evaluation across branded house, house of brands, and endorsed models with competitive positioning."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Content Analysis & Performance"
              description="Content Pareto analysis to identify the 20% driving 80% of results. Multi-touch attribution across five models. Content gap analysis against buyer journey stages with topic cluster mapping. SEO audit with keyword gaps and SERP opportunity mapping."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Growth Intelligence & Metrics"
              description="AARRR Pirate Metrics framework: Acquisition \u2192 Activation \u2192 Retention \u2192 Referral \u2192 Revenue. Cohort analysis with retention curves, churn prediction, and reactivation opportunity identification. LTV:CAC ratio analysis with payback period calculation and segment-level unit economics. NRR (Net Revenue Retention) decomposition into expansion, contraction, and churn components. Viral coefficient and network effects quantification. Growth accounting: new ARR + expansion ARR \u2212 contraction ARR \u2212 churned ARR = net new ARR."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Campaign Planning & Optimization"
              description="SMART objectives with measurable KPIs at each funnel stage. Channel mix optimization across paid, organic, and owned with budget allocation based on diminishing returns curves. A/B and multivariate testing at 95% statistical confidence."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Media Spend & ROI Analysis"
              description="Media-mix modeling for channel contribution analysis. ROAS at campaign, channel, and creative levels with incrementality testing to isolate true impact. Saturation curve modeling and budget reallocation based on marginal ROAS optimization."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Marketing Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Marketing Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Performance-Tuned Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Performance-Tuned<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The marketing RAG profile runs at the lowest similarity threshold of any vertical (0.72) with the highest max expansions (4) &mdash; deliberately casting a wider net because marketing insights are scattered across campaign reports, analytics exports, creative briefs, and performance dashboards. Recency weighting at 0.25 is critical: last quarter&apos;s campaign data matters exponentially more than last year&apos;s. The system understands that &ldquo;CPC&rdquo; means cost per click, that &ldquo;impression&rdquo; means an ad view not a subjective opinion, and that &ldquo;conversion&rdquo; means a tracked action not a general improvement.
              </p>
            </div>
            {/* Marketing Frameworks */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Marketing Frameworks<br />
                <span className="text-gray-400">as Measurement Systems</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The marketing taxonomy encodes IAB Content Taxonomy, TOFU/MOFU/BOFU funnel stages, Account-Based Marketing (ABM) tiers, and programmatic RTB (real-time bidding) concepts. These aren&apos;t labels &mdash; they&apos;re the classification systems the agents use to segment content, categorize campaign types, and structure attribution analysis. Measurement frameworks include Kapferer&apos;s Prism, AARRR, NRR decomposition, media-mix modeling methodology, and multi-touch attribution models. The agents don&apos;t just name these frameworks &mdash; they apply them to your data.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Marketing</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                All PII is anonymized in analysis outputs &mdash; individual user data is never exposed in aggregate reports. Blocked language patterns include &ldquo;guaranteed results,&rdquo; &ldquo;guaranteed ROI,&rdquo; and unsubstantiated superlatives. FTC disclosure requirements, CAN-SPAM compliance, and GDPR consent requirements are enforced across all outputs. Competitive data is classified as confidential and cannot leak across client workspaces. If data confidence is below threshold, the agent flags sample size limitations explicitly rather than presenting directionally suggestive data as conclusive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-16">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              Integrations
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1">
            {[
              { name: 'Google Ads', domain: 'ads.google.com', category: 'Advertising', description: 'Agents manage search and display campaigns, optimize bids, and track conversion performance.', tags: ['Search Ads', 'PPC'] },
              { name: 'Meta Ads', domain: 'business.facebook.com', category: 'Advertising', description: 'Agents build audience segments, manage ad sets, and optimize social campaign performance across Meta.', tags: ['Social Ads', 'Targeting'] },
              { name: 'HubSpot', domain: 'hubspot.com', category: 'CRM & Automation', description: 'Agents score inbound leads, automate email sequences, and track marketing attribution to revenue.', tags: ['Inbound', 'Lead Scoring'] },
              { name: 'Salesforce', domain: 'salesforce.com', logo: '/Logos/salesforce.svg', category: 'CRM & Automation', description: 'Agents sync CRM data, manage campaign records, and connect marketing activity to revenue outcomes.', tags: ['CRM', 'Revenue'] },
              { name: 'Semrush', domain: 'semrush.com', category: 'SEO & Content', description: 'Agents run keyword research, audit SEO performance, and analyze competitor content strategies.', tags: ['SEO', 'Keywords'] },
              { name: 'Ahrefs', domain: 'ahrefs.com', category: 'SEO & Content', description: 'Agents analyze backlink profiles, track SERP rankings, and discover content optimization opportunities.', tags: ['Backlinks', 'SERP'] },
              { name: 'Klaviyo', domain: 'klaviyo.com', category: 'Email & SMS', description: 'Agents build email and SMS segments, trigger automated flows, and analyze customer engagement metrics.', tags: ['Email/SMS', 'Segmentation'] },
              { name: 'WordPress', domain: 'wordpress.com', category: 'CMS', description: 'Agents publish content, optimize on-page SEO, and manage editorial workflows and publishing schedules.', tags: ['CMS', 'Publishing'] },
              { name: 'Slack', domain: 'slack.com', category: 'Communication', description: 'Agents post campaign updates, route creative feedback, and coordinate cross-functional marketing activity.', tags: ['Messaging', 'Channels'] },
              { name: 'Notion', domain: 'notion.so', category: 'Knowledge Management', description: 'Agents manage content calendars, organize campaign briefs, and maintain marketing team knowledge bases.', tags: ['Wiki', 'Content Calendar'] },
              { name: 'Mailchimp', domain: 'mailchimp.com', category: 'Email Marketing', description: 'Agents build email campaigns, manage audience segments, and automate lifecycle marketing workflows.', tags: ['Email', 'Automation'] },
              { name: 'ActiveCampaign', domain: 'activecampaign.com', category: 'Email & Automation', description: 'Agents orchestrate email sequences, manage CRM records, and automate customer experience flows.', tags: ['Automation', 'CRM'] },
              { name: 'Braze', domain: 'braze.com', category: 'Customer Engagement', description: 'Agents orchestrate cross-channel messaging across push, email, in-app, and SMS touchpoints.', tags: ['Cross-Channel', 'Engagement'] },
              { name: 'Marketo', domain: 'marketo.com', category: 'Marketing Automation', description: 'Agents manage B2B nurture programs, score leads, and track revenue cycle analytics.', tags: ['B2B', 'Nurturing'] },
              { name: 'Segment', domain: 'segment.com', category: 'Data Platform', description: 'Agents collect customer events, clean data pipelines, and route signals across marketing tools.', tags: ['CDP', 'Data Routing'] },
              { name: 'Hootsuite', domain: 'hootsuite.com', category: 'Social Media', description: 'Agents schedule social posts, monitor brand mentions, and compile engagement analytics reports.', tags: ['Social Mgmt', 'Scheduling'] },
              { name: 'Sprout Social', domain: 'sproutsocial.com', category: 'Social Media', description: 'Agents listen to brand sentiment, manage publishing queues, and generate social performance reports.', tags: ['Social Listening', 'Publishing'] },
              { name: 'Buffer', domain: 'buffer.com', category: 'Social Media', description: 'Agents schedule content across platforms, track post performance, and optimize publishing cadence.', tags: ['Scheduling', 'Analytics'] },
              { name: 'Constant Contact', domain: 'constantcontact.com', category: 'Email Marketing', description: 'Agents build email campaigns, manage event promotions, and segment subscriber lists.', tags: ['Email', 'Events'] },
              { name: 'Meltwater', domain: 'meltwater.com', category: 'Media Intelligence', description: 'Agents monitor media coverage, track brand sentiment, and compile PR analytics reports.', tags: ['Media Monitoring', 'PR'] },
              { name: 'Instagram', domain: 'instagram.com', category: 'Social Platform', description: 'Agents schedule posts, track story and reel performance, and analyze audience engagement metrics.', tags: ['Visual Content', 'Reels'] },
              { name: 'Twitter/X', domain: 'x.com', category: 'Social Platform', description: 'Agents manage brand posts, monitor engagement trends, and track real-time conversation sentiment.', tags: ['Engagement', 'Community'] },
              { name: 'TikTok Business', domain: 'tiktok.com', category: 'Social Platform', description: 'Agents manage short-form video campaigns, analyze creator partnerships, and optimize audience targeting.', tags: ['Video Ads', 'Creators'] },
              { name: 'YouTube Analytics', domain: 'youtube.com', category: 'Video Analytics', description: 'Agents track video performance metrics, analyze audience retention, and surface content optimization insights.', tags: ['Video Analytics', 'Audience'] },
              { name: 'Google Analytics', domain: 'analytics.google.com', category: 'Analytics', description: 'Agents analyze web traffic, measure conversion funnels, and generate audience insight reports.', tags: ['Web Analytics', 'Conversions'] },
              { name: 'Tableau', domain: 'tableau.com', category: 'Analytics', description: 'Agents build marketing performance dashboards, visualize campaign data, and surface attribution insights.', tags: ['Visualization', 'Dashboards'] },
              { name: 'Looker', domain: 'looker.com', category: 'Analytics', description: 'Agents model marketing data, embed analytics in reports, and power performance dashboards.', tags: ['Analytics', 'Data Modeling'] },
              { name: 'Shopify', domain: 'shopify.com', category: 'Ecommerce', description: 'Agents track ecommerce conversions, analyze purchase behavior, and sync customer data to marketing tools.', tags: ['Ecommerce', 'Conversions'] },
              { name: 'Typeform', domain: 'typeform.com', category: 'Forms & Surveys', description: 'Agents build lead capture forms, run customer feedback surveys, and collect market research data.', tags: ['Forms', 'Lead Capture'] },
              { name: 'SurveyMonkey', domain: 'surveymonkey.com', category: 'Forms & Surveys', description: 'Agents run brand tracking studies, collect audience feedback, and compile market research findings.', tags: ['Surveys', 'Research'] },
              { name: 'Zapier', domain: 'zapier.com', category: 'Automation', description: 'Agents connect marketing tools, automate data routing, and trigger cross-platform workflow actions.', tags: ['Automation', 'No-Code'] },
              { name: 'Make', domain: 'make.com', category: 'Automation', description: 'Agents build complex marketing automations, transform data between platforms, and orchestrate multi-step workflows.', tags: ['Automation', 'Workflows'] },
            ].map((tool, index) => (
              <motion.div
                key={tool.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: index * 0.02 }}
                viewport={{ once: true }}
                className="w-full p-4 border aspect-square flex flex-col bg-[#F5F5F5] border-[#F5F5F5] group transition-colors"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={tool.logo || `https://www.google.com/s2/favicons?domain=${tool.domain}&sz=128`}
                    alt={tool.name}
                    className="w-8 h-8 object-contain flex-shrink-0"
                    loading="lazy"
                  />
                  <div>
                    <h3 className="text-sm font-normal tracking-[-0.07em] text-black leading-tight">
                      {tool.name}
                    </h3>
                    <span className="text-xs font-normal tracking-[-0.07em] text-gray-400">
                      {tool.category}
                    </span>
                  </div>
                </div>
                <p className="mt-4 text-xs font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                  {tool.description}
                </p>
                <div className="flex-1" />
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {tool.tags.map((tag) => (
                    <span key={tag} className="text-[10px] font-normal tracking-[-0.07em] text-gray-400 bg-white px-2 py-0.5">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-auto pt-3 border-t border-gray-200">
                  <p className="text-xs font-normal tracking-[-0.07em] text-gray-500">
                    Integration
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <IndustryAgentsSection 
        industry="Marketing" 
        title="Your Marketing Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Marketing intelligence that measures what matters"
        description="From media-mix modeling to NRR decomposition, Cyrenza's marketing agents analyze performance the way a growth team with a data science budget does — with the attribution models, incrementality testing, and statistical rigor your CMO expects."
        industry="Marketing"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default MarketingPage;
