import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Eye, 
  MousePointer, 
  Globe, 
  BarChart3,
  AlertCircle,
  CheckCircle,
  Clock,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

interface SEOMetrics {
  impressions: number;
  clicks: number;
  averagePosition: number;
  ctr: number;
  indexedPages: number;
  totalPages: number;
  topKeywords: Array<{
    keyword: string;
    position: number;
    clicks: number;
    impressions: number;
  }>;
  topPages: Array<{
    page: string;
    clicks: number;
    impressions: number;
    ctr: number;
  }>;
  sitemap: {
    submitted: number;
    indexed: number;
    errors: number;
  };
}

interface SEOIssue {
  type: 'error' | 'warning' | 'info';
  title: string;
  description: string;
  url?: string;
  priority: 'high' | 'medium' | 'low';
}

export const SEOMonitoringDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SEOMetrics | null>(null);
  const [issues, setIssues] = useState<SEOIssue[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '28d' | '3m'>('28d');
  const [loading, setLoading] = useState(true);

  // Simulated data - in production, connect to Google Search Console API
  useEffect(() => {
    const fetchSEOData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockMetrics: SEOMetrics = {
        impressions: 12547,
        clicks: 892,
        averagePosition: 8.2,
        ctr: 7.1,
        indexedPages: 24,
        totalPages: 26,
        topKeywords: [
          { keyword: 'AI employees', position: 3.2, clicks: 156, impressions: 2234 },
          { keyword: 'business automation', position: 5.8, clicks: 98, impressions: 1876 },
          { keyword: 'AI workforce platform', position: 4.1, clicks: 134, impressions: 1654 },
          { keyword: 'intelligent automation', position: 7.3, clicks: 76, impressions: 1432 },
          { keyword: 'AI business transformation', position: 6.2, clicks: 89, impressions: 1298 }
        ],
        topPages: [
          { page: '/ai-employees', clicks: 234, impressions: 3456, ctr: 6.8 },
          { page: '/blog/cyrenza-platform', clicks: 189, impressions: 2876, ctr: 6.6 },
          { page: '/pricing', clicks: 167, impressions: 2543, ctr: 6.6 },
          { page: '/blog/ai-in-finance', clicks: 143, impressions: 2234, ctr: 6.4 },
          { page: '/features', clicks: 98, impressions: 1876, ctr: 5.2 }
        ],
        sitemap: {
          submitted: 26,
          indexed: 24,
          errors: 0
        }
      };

      const mockIssues: SEOIssue[] = [
        {
          type: 'info',
          title: 'Google Search Console Setup Required',
          description: 'Add your actual verification code to complete GSC setup',
          priority: 'high'
        },
        {
          type: 'warning',
          title: 'Page Loading Speed',
          description: '2 pages have loading times over 3 seconds',
          priority: 'medium'
        },
        {
          type: 'info',
          title: 'Sitemap Successfully Submitted',
          description: 'All 3 sitemaps submitted and processing normally',
          priority: 'low'
        }
      ];

      setMetrics(mockMetrics);
      setIssues(mockIssues);
      setLoading(false);
    };

    fetchSEOData();
  }, [selectedPeriod]);

  const getMetricChange = (isPositive: boolean = true) => {
    const change = Math.random() * 20 - 10; // -10% to +10%
    const isUp = isPositive ? change > 0 : change < 0;
    return {
      change: Math.abs(change).toFixed(1),
      isUp
    };
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-gray-300 border-t-black rounded-full animate-spin"></div>
            <span className="text-gray-600">Loading SEO metrics...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!metrics) return null;

  const impressionsChange = getMetricChange(true);
  const clicksChange = getMetricChange(true);
  const positionChange = getMetricChange(false);
  const ctrChange = getMetricChange(true);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-black">SEO Performance Dashboard</h1>
          <p className="text-gray-600 mt-1">Monitor search performance and optimization status</p>
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-0 focus:border-gray-300"
          >
            <option value="7d">Last 7 days</option>
            <option value="28d">Last 28 days</option>
            <option value="3m">Last 3 months</option>
          </select>
          
          <button className="p-2 text-gray-600 hover:text-black border border-gray-200 rounded-md hover:bg-gray-50 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600">Impressions</span>
            </div>
            <div className={`flex items-center gap-1 text-xs ${impressionsChange.isUp ? 'text-green-600' : 'text-red-600'}`}>
              {impressionsChange.isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {impressionsChange.change}%
            </div>
          </div>
          <div className="text-2xl font-semibold text-black">
            {metrics.impressions.toLocaleString()}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <MousePointer className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600">Clicks</span>
            </div>
            <div className={`flex items-center gap-1 text-xs ${clicksChange.isUp ? 'text-green-600' : 'text-red-600'}`}>
              {clicksChange.isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {clicksChange.change}%
            </div>
          </div>
          <div className="text-2xl font-semibold text-black">
            {metrics.clicks.toLocaleString()}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600">Avg Position</span>
            </div>
            <div className={`flex items-center gap-1 text-xs ${positionChange.isUp ? 'text-green-600' : 'text-red-600'}`}>
              {positionChange.isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {positionChange.change}%
            </div>
          </div>
          <div className="text-2xl font-semibold text-black">
            {metrics.averagePosition.toFixed(1)}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600">CTR</span>
            </div>
            <div className={`flex items-center gap-1 text-xs ${ctrChange.isUp ? 'text-green-600' : 'text-red-600'}`}>
              {ctrChange.isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {ctrChange.change}%
            </div>
          </div>
          <div className="text-2xl font-semibold text-black">
            {metrics.ctr.toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Keywords */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-black mb-4">Top Keywords</h3>
          <div className="space-y-3">
            {metrics.topKeywords.map((keyword, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex-1">
                  <div className="font-medium text-black text-sm">{keyword.keyword}</div>
                  <div className="text-xs text-gray-600">
                    Position {keyword.position.toFixed(1)} • {keyword.impressions.toLocaleString()} impressions
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-black text-sm">{keyword.clicks}</div>
                  <div className="text-xs text-gray-600">clicks</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Pages */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-black mb-4">Top Pages</h3>
          <div className="space-y-3">
            {metrics.topPages.map((page, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex-1">
                  <div className="font-medium text-black text-sm">{page.page}</div>
                  <div className="text-xs text-gray-600">
                    CTR {page.ctr.toFixed(1)}% • {page.impressions.toLocaleString()} impressions
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-black text-sm">{page.clicks}</div>
                  <div className="text-xs text-gray-600">clicks</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sitemap Status */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-black mb-4">Sitemap Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Pages Submitted</span>
              <span className="font-medium text-black">{metrics.sitemap.submitted}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Pages Indexed</span>
              <span className="font-medium text-black">{metrics.sitemap.indexed}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Errors</span>
              <span className="font-medium text-black">{metrics.sitemap.errors}</span>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-gray-600">
                  {((metrics.sitemap.indexed / metrics.sitemap.submitted) * 100).toFixed(0)}% indexed
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SEO Issues */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-black mb-4">SEO Issues & Recommendations</h3>
          <div className="space-y-3">
            {issues.map((issue, index) => {
              const Icon = issue.type === 'error' ? AlertCircle : 
                          issue.type === 'warning' ? Clock : CheckCircle;
              const iconColor = issue.type === 'error' ? 'text-red-600' : 
                              issue.type === 'warning' ? 'text-yellow-600' : 'text-green-600';
              
              return (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-md">
                  <Icon className={`w-4 h-4 mt-0.5 ${iconColor}`} />
                  <div className="flex-1">
                    <div className="font-medium text-black text-sm">{issue.title}</div>
                    <div className="text-xs text-gray-600 mt-1">{issue.description}</div>
                    {issue.url && (
                      <a 
                        href={issue.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:text-blue-800 mt-1 inline-flex items-center gap-1"
                      >
                        View details <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    issue.priority === 'high' ? 'bg-red-100 text-red-700' :
                    issue.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {issue.priority}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 bg-white border border-gray-200 rounded-lg p-4">
        <h3 className="text-lg font-medium text-black mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a 
            href="https://search.google.com/search-console" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
          >
            <Globe className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-black">Open Search Console</span>
            <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
          </a>

          <a 
            href="https://cyrenza.com/sitemap.xml" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
          >
            <Search className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-black">View Sitemap</span>
            <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
          </a>

          <a 
            href="https://cyrenza.com/seo-audit.html" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
          >
            <BarChart3 className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-black">SEO Audit Report</span>
            <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
          </a>
        </div>
      </div>
    </div>
  );
};
