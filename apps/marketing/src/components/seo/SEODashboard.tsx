import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, 
  TrendingUp, 
  Globe, 
  CheckCircle, 
  AlertCircle, 
  XCircle,
  ExternalLink,
  RefreshCw,
  BarChart3,
  FileText,
  Image,
  Link
} from 'lucide-react';

interface SEOMetrics {
  indexedPages: number;
  totalPages: number;
  structuredData: number;
  sitemaps: number;
  averagePageSpeed: number;
  coreWebVitals: {
    lcp: number;
    fid: number;
    cls: number;
  };
  backlinks: number;
  organicTraffic: number;
  keywordRankings: Array<{
    keyword: string;
    position: number;
    change: number;
  }>;
}

interface SEOIssue {
  type: 'error' | 'warning' | 'info';
  title: string;
  description: string;
  url?: string;
  fix?: string;
}

const SEODashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SEOMetrics | null>(null);
  const [issues, setIssues] = useState<SEOIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockMetrics: SEOMetrics = {
      indexedPages: 24,
      totalPages: 26,
      structuredData: 4,
      sitemaps: 3,
      averagePageSpeed: 92,
      coreWebVitals: {
        lcp: 1.2,
        fid: 45,
        cls: 0.08
      },
      backlinks: 156,
      organicTraffic: 2847,
      keywordRankings: [
        { keyword: 'AI employees', position: 12, change: +3 },
        { keyword: 'AI knowledge workers', position: 8, change: +1 },
        { keyword: 'business automation', position: 15, change: -2 },
        { keyword: 'AI platform', position: 25, change: +5 },
        { keyword: 'digital transformation', position: 18, change: 0 }
      ]
    };

    const mockIssues: SEOIssue[] = [
      {
        type: 'warning',
        title: 'Missing Alt Text',
        description: '3 images are missing alt text attributes',
        fix: 'Add descriptive alt text to all images for better accessibility and SEO'
      },
      {
        type: 'info',
        title: 'Meta Description Length',
        description: '2 pages have meta descriptions shorter than 150 characters',
        fix: 'Expand meta descriptions to 150-160 characters for better SERP display'
      },
      {
        type: 'error',
        title: 'Broken Internal Link',
        description: '1 internal link returns 404',
        url: '/old-page-url',
        fix: 'Update or remove the broken link'
      }
    ];

    setTimeout(() => {
      setMetrics(mockMetrics);
      setIssues(mockIssues);
      setLoading(false);
    }, 1000);
  }, []);

  const refreshData = () => {
    setLoading(true);
    setLastUpdated(new Date());
    // Simulate API call
    setTimeout(() => setLoading(false), 1000);
  };

  const getIssueIcon = (type: SEOIssue['type']) => {
    switch (type) {
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'info': return <CheckCircle className="w-4 h-4 text-blue-500" />;
    }
  };

  const getVitalStatus = (vital: number, thresholds: { good: number; poor: number }) => {
    if (vital <= thresholds.good) return 'good';
    if (vital <= thresholds.poor) return 'needs-improvement';
    return 'poor';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin mr-2" />
        Loading SEO data...
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">SEO Dashboard</h1>
          <p className="text-gray-600">Monitor and optimize your search engine performance</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </span>
          <Button variant="outline" size="sm" onClick={refreshData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Indexed Pages</p>
                <p className="text-2xl font-bold">{metrics?.indexedPages}/{metrics?.totalPages}</p>
              </div>
              <Search className="w-8 h-8 text-green-500" />
            </div>
            <Badge variant={metrics?.indexedPages === metrics?.totalPages ? "default" : "secondary"}>
              {((metrics?.indexedPages! / metrics?.totalPages!) * 100).toFixed(0)}%
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Page Speed</p>
                <p className="text-2xl font-bold">{metrics?.averagePageSpeed}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
            <Badge variant={metrics?.averagePageSpeed! > 90 ? "default" : "secondary"}>
              {metrics?.averagePageSpeed! > 90 ? "Excellent" : "Good"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Backlinks</p>
                <p className="text-2xl font-bold">{metrics?.backlinks}</p>
              </div>
              <Link className="w-8 h-8 text-purple-500" />
            </div>
            <Badge variant="outline">+12 this month</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Organic Traffic</p>
                <p className="text-2xl font-bold">{metrics?.organicTraffic}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-orange-500" />
            </div>
            <Badge variant="default">+18% vs last month</Badge>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
          <TabsTrigger value="technical">Technical</TabsTrigger>
          <TabsTrigger value="issues">Issues</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Core Web Vitals */}
          <Card>
            <CardHeader>
              <CardTitle>Core Web Vitals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">LCP (Largest Contentful Paint)</p>
                  <p className="text-2xl font-bold">{metrics?.coreWebVitals.lcp}s</p>
                  <Badge variant={getVitalStatus(metrics?.coreWebVitals.lcp!, { good: 2.5, poor: 4 }) === 'good' ? "default" : "destructive"}>
                    {getVitalStatus(metrics?.coreWebVitals.lcp!, { good: 2.5, poor: 4 })}
                  </Badge>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">FID (First Input Delay)</p>
                  <p className="text-2xl font-bold">{metrics?.coreWebVitals.fid}ms</p>
                  <Badge variant={getVitalStatus(metrics?.coreWebVitals.fid!, { good: 100, poor: 300 }) === 'good' ? "default" : "destructive"}>
                    {getVitalStatus(metrics?.coreWebVitals.fid!, { good: 100, poor: 300 })}
                  </Badge>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">CLS (Cumulative Layout Shift)</p>
                  <p className="text-2xl font-bold">{metrics?.coreWebVitals.cls}</p>
                  <Badge variant={getVitalStatus(metrics?.coreWebVitals.cls!, { good: 0.1, poor: 0.25 }) === 'good' ? "default" : "destructive"}>
                    {getVitalStatus(metrics?.coreWebVitals.cls!, { good: 0.1, poor: 0.25 })}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SEO Assets */}
          <Card>
            <CardHeader>
              <CardTitle>SEO Assets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-medium">Sitemaps</p>
                    <p className="text-sm text-gray-600">{metrics?.sitemaps} active</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Globe className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium">Structured Data</p>
                    <p className="text-sm text-gray-600">{metrics?.structuredData} schemas</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-medium">robots.txt</p>
                    <p className="text-sm text-gray-600">Valid</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Image className="w-5 h-5 text-purple-500" />
                  <div>
                    <p className="font-medium">Image SEO</p>
                    <p className="text-sm text-gray-600">89% optimized</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keywords" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Keyword Rankings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {metrics?.keywordRankings.map((keyword, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{keyword.keyword}</p>
                      <p className="text-sm text-gray-600">Position {keyword.position}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant={keyword.change > 0 ? "default" : keyword.change < 0 ? "destructive" : "secondary"}
                      >
                        {keyword.change > 0 ? `+${keyword.change}` : keyword.change}
                      </Badge>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="technical" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Technical SEO Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Site Structure</h4>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">HTTPS</span>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Mobile Friendly</span>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Canonical URLs</span>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Content Quality</h4>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Meta Descriptions</span>
                        <AlertCircle className="w-4 h-4 text-yellow-500" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Image Alt Text</span>
                        <AlertCircle className="w-4 h-4 text-yellow-500" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Internal Linking</span>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="issues" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SEO Issues & Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {issues.map((issue, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      {getIssueIcon(issue.type)}
                      <div className="flex-1">
                        <h4 className="font-medium">{issue.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                        {issue.url && (
                          <p className="text-xs text-gray-500 mt-1">URL: {issue.url}</p>
                        )}
                        {issue.fix && (
                          <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                            <strong>Fix:</strong> {issue.fix}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SEODashboard;
