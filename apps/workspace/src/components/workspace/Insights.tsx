import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  Lightbulb,
  ChevronsRight,
  ChevronDown
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { agentsService, insightsService } from '@/services';
import type { Agent } from '@/services/agents.service';
import { useWorkspace } from '@/store/workspace';

interface InsightItem {
  id: string;
  title: string;
  description: string;
  type: 'finding' | 'recommendation' | 'report' | 'alert' | 'prediction' | 'anomaly';
  category: string;
  preview: {
    type: 'chart' | 'document' | 'metric' | 'suggestion';
    value?: string | number;
    trend?: 'up' | 'down' | 'stable';
    data?: any;
  };
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  tags: string[];
  aiEmployee?: string;
  status: 'completed' | 'in-progress' | 'pending' | 'archived';
  priority: 'high' | 'medium' | 'low';
}

type CategoryType = 'all' | 'finding' | 'recommendation' | 'report' | 'alert' | 'prediction' | 'anomaly';

export const Insights: React.FC = () => {
  // ==================== STATE & HOOKS ====================
  const { currentWorkspace } = useWorkspace();
  const [activeCategory, setActiveCategory] = useState<CategoryType>('all');
  const [selectedInsight, setSelectedInsight] = useState<InsightItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [_isLoading, _setIsLoading] = useState(true);
  const [_backendInsights, _setBackendInsights] = useState<InsightItem[]>([]);
  
  // Filter states
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [selectedAIEmployee, setSelectedAIEmployee] = useState<string>('all');
  
  // ==================== PHASE 4: AI AGENT INTEGRATION ====================
  const [analystAgents, setAnalystAgents] = useState<Agent[]>([]);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);

  // Load analyst agents
  useEffect(() => {
    const loadAnalystAgents = async () => {
      try {
        const agents = await agentsService.getAgentsByMultipleCapabilities(
          ['data_analysis', 'research', 'financial_modeling']
        );
        setAnalystAgents(agents);
        console.log('[INSIGHTS] Loaded', agents.length, 'analyst agents');
      } catch (error) {
        console.error('[INSIGHTS] Failed to load analyst agents:', error);
        // Gracefully handle - no agents available in demo mode
        setAnalystAgents([]);
      }
    };
    loadAnalystAgents();
  }, []);

  // Generate insights with agent
  const generateInsightsWithAgent = async (agentId: string) => {
    if (!currentWorkspace) {
      console.warn('[INSIGHTS] No workspace available');
      return;
    }
    
    setIsGeneratingInsights(true);
    try {
      console.log('[INSIGHTS] Generating insights...');
      
      // Generate workspace insights using insightsService
      const result = await insightsService.analyze(currentWorkspace.id, {
        types: ['FINDING', 'RECOMMENDATION', 'TREND', 'ALERT'],
        time_range: 'week',
        include_recommendations: true,
      });
      
      console.log('[INSIGHTS] Generated', result.insights_generated, 'new insights');
      
      // Transform and add new insights
      const newTransformed: InsightItem[] = result.insights.map((insight: any) => ({
        id: insight.id,
        title: insight.title,
        description: insight.content,
        type: insight.type.toLowerCase() as any,
        category: insight.metadata?.category || 'general',
        preview: {
          type: 'metric' as const,
          value: insight.metadata?.preview_value,
          trend: insight.metadata?.trend,
        },
        createdAt: insight.created_at,
        updatedAt: insight.created_at,
        createdBy: insight.metadata?.created_by || 'AI Employee',
        tags: insight.metadata?.tags || [],
        aiEmployee: insight.metadata?.ai_employee || agentId,
        status: 'pending',
        priority: insight.priority.toLowerCase() as any,
      }));
      
      _setBackendInsights(prev => [...newTransformed, ...prev]);
    } catch (error) {
      console.error('[INSIGHTS] Insight generation failed:', error);
      alert('Failed to generate insights. Please try again.');
    } finally {
      setIsGeneratingInsights(false);
    }
  };
  // ==================== END PHASE 4 ====================

  // Load insights from backend on mount
  useEffect(() => {
    const loadInsights = async () => {
      if (!currentWorkspace?.id) return;
      
      try {
        _setIsLoading(true);
        console.log('[INSIGHTS] Loading insights from backend...');
        
        // Load all insights from backend
        const backendInsights = await insightsService.list(currentWorkspace.id, {});
        console.log('[INSIGHTS] Loaded', backendInsights.length, 'insights');
        
        // Transform backend insights to InsightItem format
        const transformed: InsightItem[] = backendInsights.map((insight: any) => ({
          id: insight.id,
          title: insight.title,
          description: insight.content,
          type: insight.type.toLowerCase() as any,
          category: insight.metadata?.category || 'general',
          preview: {
            type: 'metric' as const,
            value: insight.metadata?.preview_value,
            trend: insight.metadata?.trend,
          },
          createdAt: insight.created_at,
          updatedAt: insight.created_at,
          createdBy: insight.metadata?.created_by || 'AI Employee',
          tags: insight.metadata?.tags || [],
          aiEmployee: insight.metadata?.ai_employee,
          status: insight.status === 'READ' ? 'completed' : 'pending',
          priority: insight.priority.toLowerCase() as any,
        }));
        
        _setBackendInsights(transformed);
        _setIsLoading(false);
      } catch (err) {
        console.error('[INSIGHTS] Failed to load insights:', err);
        _setIsLoading(false);
        // Continue with empty insights
      }
    };

    loadInsights();
  }, [currentWorkspace?.id]);

  const openInsightModal = async (insight: InsightItem) => {
    setSelectedInsight(insight);
    setIsModalOpen(true);
    
    // Mark as read if not already read
    if (insight.status !== 'completed') {
      try {
        await insightsService.markRead(insight.id);
        // Update local state
        _setBackendInsights(prev => prev.map(i => 
          i.id === insight.id ? { ...i, status: 'completed' as const } : i
        ));
      } catch (error) {
        console.error('[INSIGHTS] Failed to mark as read:', error);
      }
    }
  };

  const closeInsightModal = () => {
    setIsModalOpen(false);
    setSelectedInsight(null);
  };

  // Use backend insights if available, otherwise empty
  const allInsights = _backendInsights;

  // Get unique industries and AI employees for filter options
  const industries = ['all', ...Array.from(new Set(allInsights.map(i => i.category)))];
  const aiEmployees = ['all', ...Array.from(new Set(allInsights.map(i => i.aiEmployee).filter(Boolean)))];

  // Filter insights based on active category, industry, and AI employee
  const filteredInsights = allInsights.filter(insight => {
    // Filter by insight type
    const typeMatch = activeCategory === 'all' || insight.type === activeCategory;
    
    // Filter by industry
    const industryMatch = selectedIndustry === 'all' || insight.category === selectedIndustry;
    
    // Filter by AI employee
    const aiEmployeeMatch = selectedAIEmployee === 'all' || insight.aiEmployee === selectedAIEmployee;
    
    return typeMatch && industryMatch && aiEmployeeMatch;
  });



  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        
        {/* Header with View Selector */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-normal tracking-tighter text-gray-900 mb-1">
                Insights
              </h1>
            </div>
            
            {/* AI Agent Controls */}
            <div className="flex items-center gap-2">
              {/* Agent Selector */}
              {analystAgents.length > 0 && (
                <select
                  onChange={(e) => {
                    if (e.target.value && !isGeneratingInsights) {
                      generateInsightsWithAgent(e.target.value);
                    }
                  }}
                  disabled={isGeneratingInsights}
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-50 font-normal tracking-tighter"
                >
                  <option value="">Select AI Analyst...</option>
                  {analystAgents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* View Tabs */}
          <div className="flex border-b border-gray-200 gap-2">
            {[
              { key: 'all', label: 'All' },
              { key: 'finding', label: 'Finding' },
              { key: 'recommendation', label: 'Recommendation' },
              { key: 'report', label: 'Report' },
              { key: 'alert', label: 'Alert' },
              { key: 'prediction', label: 'Prediction' },
              { key: 'anomaly', label: 'Anomaly' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveCategory(tab.key as CategoryType)}
                className={`px-4 py-2 text-sm font-normal tracking-tighter border-b-2 transition-colors ${
                  activeCategory === tab.key
                    ? 'border-gray-900 text-gray-900'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Filter Controls */}
          <div className="mt-4 flex items-center gap-2">
            {/* Industry Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-gray-600 border border-gray-100 rounded focus:outline-none font-normal tracking-tighter">
                  {selectedIndustry === 'all' ? 'Industry' : selectedIndustry}
                  <ChevronDown className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="font-normal tracking-tighter">
                {industries.map((industry) => (
                  <DropdownMenuItem 
                    key={industry} 
                    onClick={() => setSelectedIndustry(industry)}
                    className="font-normal tracking-tighter"
                  >
                    {industry === 'all' ? 'All Industries' : industry}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* AI Employee Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-gray-600 border border-gray-100 rounded focus:outline-none font-normal tracking-tighter">
                  {selectedAIEmployee === 'all' ? 'AI Employee' : selectedAIEmployee}
                  <ChevronDown className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="font-normal tracking-tighter max-h-[300px] overflow-y-auto">
                {aiEmployees.map((employee) => (
                  <DropdownMenuItem 
                    key={employee} 
                    onClick={() => setSelectedAIEmployee(employee || 'all')}
                    className="font-normal tracking-tighter"
                  >
                    {employee === 'all' ? 'All AI Employees' : employee}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Reset Filters Button */}
            {(selectedIndustry !== 'all' || selectedAIEmployee !== 'all') && (
              <button
                onClick={() => {
                  setSelectedIndustry('all');
                  setSelectedAIEmployee('all');
                }}
                className="px-2 py-1 text-xs text-gray-600 hover:text-gray-900 font-normal tracking-tighter"
              >
                Reset
              </button>
            )}

            {/* Results count */}
            <span className="ml-auto text-xs text-gray-500 font-normal tracking-tighter">
              {filteredInsights.length} {filteredInsights.length === 1 ? 'insight' : 'insights'}
            </span>
          </div>
        </div>

        {/* Main Insights Grid */}
        {/* Content Grid */}
      <div className="flex-1">
        {filteredInsights.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3">
              <BarChart3 className="w-6 h-6 text-gray-300" />
            </div>
            <p className="text-sm text-gray-400 font-normal tracking-tight">
              No insights yet
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 auto-rows-fr">
              {filteredInsights.map((insight, index) => {
                const getIcon = () => {
                  switch (insight.preview.type) {
                    case 'metric':
                      return BarChart3;
                    case 'chart':
                      return BarChart3;
                    case 'suggestion':
                      return Lightbulb;
                    default:
                      return BarChart3;
                  }
                };
                
                const IconComponent = getIcon();
                
                return (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="h-full"
              >
                <div 
                  className="relative p-5 border min-h-[320px] flex flex-col bg-[#F5F5F5] border-[#F5F5F5] hover:shadow-lg cursor-pointer group transition-all duration-200 h-full"
                  onClick={() => openInsightModal(insight)}
                >
                  {/* Type Badge and Icon */}
                  <div className="flex items-start justify-between mb-4 flex-shrink-0">
                    <span className="text-xs px-2.5 py-1.5 text-black border border-white bg-white font-normal tracking-tighter uppercase">
                      {insight.type}
                    </span>
                    <div className="w-9 h-9 bg-white rounded flex items-center justify-center flex-shrink-0">
                      <IconComponent className="w-4 h-4 text-gray-700" />
                    </div>
                  </div>

                  {/* Main Content - Flexible height */}
                  <div className="mb-4 flex-grow overflow-hidden">
                    <h3 className="text-lg font-normal tracking-tighter text-black mb-2 line-clamp-2 leading-snug">
                      {insight.title}
                    </h3>
                    <p className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed line-clamp-3 mb-3">
                      {insight.description}
                    </p>
                    
                    {/* Metric Value Display */}
                    {insight.preview.value && (
                      <div className="mt-3">
                        <div className={`text-2xl font-normal tracking-tighter inline-flex items-center ${
                          insight.preview.value.toString().includes('+') ? 'text-green-600' :
                          insight.preview.value.toString().includes('-') && !insight.preview.value.toString().includes('h') && !insight.preview.value.toString().includes('days') ? 'text-red-600' :
                          insight.preview.value.toString().includes('%') ? 
                            (insight.preview.trend === 'up' ? 'text-green-600' : 
                             insight.preview.trend === 'down' ? 'text-red-600' : 'text-black') :
                          'text-black'
                        }`}>
                          {insight.preview.value}
                          {insight.preview.trend && (
                            <span className={`ml-2 text-base ${
                              insight.preview.trend === 'up' ? 'text-green-600' :
                              insight.preview.trend === 'down' ? 'text-red-600' :
                              'text-gray-600'
                            }`}>
                              {insight.preview.trend === 'up' ? '↗' : insight.preview.trend === 'down' ? '↘' : '→'}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer - Fixed at bottom */}
                  <div className="mt-auto pt-3 border-t border-white/50 flex-shrink-0">
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <span className="px-2 py-1 text-xs bg-white text-gray-600 border border-white font-normal tracking-tighter whitespace-nowrap">
                        {insight.category}
                      </span>
                      <span className={`px-2 py-1 text-xs border border-white font-normal tracking-tighter whitespace-nowrap ${
                        insight.priority === 'high' ? 'bg-red-100 text-red-800' : 
                        insight.priority === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {insight.priority}
                      </span>
                      <span className={`px-2 py-1 text-xs border border-white font-normal tracking-tighter whitespace-nowrap ${
                        insight.status === 'completed' ? 'bg-green-100 text-green-800' :
                        insight.status === 'in-progress' ? 'bg-gray-100 text-gray-800' :
                        insight.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {insight.status.replace('-', ' ')}
                      </span>
                    </div>
                    
                    {/* Meta Info */}
                    <div className="flex items-center justify-between text-xs text-gray-600">
                      <span className="font-normal tracking-tighter truncate max-w-[60%]" title={insight.aiEmployee || 'AI Employee'}>
                        {insight.aiEmployee || 'AI Employee'}
                      </span>
                      <span className="font-normal tracking-tighter whitespace-nowrap">
                        {formatDate(insight.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
                );
              })}
          </div>
        )}
      </div>
    </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && selectedInsight && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={closeInsightModal}
            />
            
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200, mass: 1.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white shadow-xl border border-gray-200 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-gray-700" />
                    <h2 className="text-lg font-normal tracking-tighter text-gray-900">
                      Insight Details
                    </h2>
                  </div>
                  <button
                    onClick={closeInsightModal}
                    className="p-1.5 hover:bg-gray-100 transition-colors"
                  >
                    <ChevronsRight className="w-4 h-4 text-gray-500" />
                  </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {/* Type Badge */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 text-black border border-white bg-white font-normal tracking-tighter">
                      {selectedInsight.type.toUpperCase()}
                    </span>
                    <span className={`text-xs px-2 py-1 border border-white font-normal tracking-tighter ${
                      selectedInsight.priority === 'high' ? 'bg-red-100 text-red-800' : 
                      selectedInsight.priority === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {selectedInsight.priority} priority
                    </span>
                  </div>

                  {/* Title with KPI */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-2xl font-normal tracking-tighter text-black mb-2">
                        {selectedInsight.title}
                      </h3>
                      <p className="text-sm text-gray-600 font-normal tracking-tighter">
                        {selectedInsight.category} • {selectedInsight.status.replace('-', ' ')}
                      </p>
                    </div>
                    
                    {/* Key Metric in Header */}
                    {selectedInsight.preview.value && (
                      <div className="text-right ml-6">
                        <div className={`text-2xl font-normal tracking-tighter mb-1 ${
                          selectedInsight.preview.value.toString().includes('+') ? 'text-green-600' :
                          selectedInsight.preview.value.toString().includes('-') && !selectedInsight.preview.value.toString().includes('h') ? 'text-red-600' :
                          selectedInsight.preview.value.toString().includes('%') ? 
                            (selectedInsight.preview.trend === 'up' ? 'text-green-600' : 
                             selectedInsight.preview.trend === 'down' ? 'text-red-600' : 'text-black') :
                          'text-black'
                        }`}>
                          {selectedInsight.preview.value}
                          {selectedInsight.preview.trend && (
                            <span className={`ml-1.5 text-lg ${
                              selectedInsight.preview.trend === 'up' ? 'text-green-600' :
                              selectedInsight.preview.trend === 'down' ? 'text-red-600' :
                              'text-gray-600'
                            }`}>
                              {selectedInsight.preview.trend === 'up' ? '↗' : selectedInsight.preview.trend === 'down' ? '↘' : '→'}
                            </span>
                          )}
                        </div>

                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Analysis</h4>
                    <p className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed">
                      {selectedInsight.description}
                    </p>
                  </div>

                  {/* Detailed Findings */}
                  <div>
                    <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Analysis Overview</h4>
                    <div className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed space-y-4">
                      {selectedInsight.category === 'Finance & Investment' && (
                        <>
                          <p>
                            This comprehensive financial analysis encompasses <strong>23 investment vehicles</strong> managing <mark>$47.2 million</mark> in total assets under management. The portfolio spans diverse asset classes including <em>equities, fixed income, alternative investments, and hedge fund strategies</em>. Our analysis incorporates <u>real-time market data</u>, risk metrics, and performance attribution across multiple time horizons to provide a holistic view of portfolio health and optimization opportunities.
                          </p>
                          <p>
                            Using <strong><em>Modern Portfolio Theory</em></strong> frameworks, we applied sophisticated risk-adjusted performance metrics including <strong>Sharpe ratios</strong>, <strong>alpha generation</strong>, and <strong>beta coefficients</strong> to assess portfolio efficiency. The analysis reveals optimal asset allocation achieving a <mark>Sharpe ratio of 1.84</mark>, significantly <u>outperforming benchmark indices</u>. Value-at-Risk calculations indicate controlled downside exposure while maintaining <strong>upside capture ratios of 94.7%</strong> relative to market movements.
                          </p>
                          <p>
                            <strong>SOX 404 compliance</strong> review demonstrates exceptional adherence to regulatory requirements with <mark>98% compliance scores</mark> across all investment vehicles. Internal controls testing reveals <em>robust governance frameworks</em> with only minor procedural enhancements required. The analysis maintains <strong>94% statistical confidence</strong> with a <u>±2.3% margin of error</u> across all performance metrics, validated through <em>Monte Carlo simulations and backtesting methodologies</em>.
                          </p>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Real Estate Operations' && (
                        <>
                          <p>
                            Our commercial real estate analysis covers <strong>347 properties</strong> totaling <mark>2.8 million square feet</mark> across diverse asset classes including <em>Class A office buildings, retail centers, industrial facilities, and mixed-use developments</em>. The portfolio spans multiple geographic markets with concentration in <u>high-growth urban centers</u>. Market data incorporates <strong>comparable sales analysis</strong>, rental rate surveys, and economic indicators to assess property performance and valuation trends.
                          </p>
                          <p>
                            Comparative market analysis reveals <mark>18% year-over-year increase</mark> in <strong>Class A office valuations</strong>, driven primarily by <em>downtown core positioning</em> and premium amenity offerings. Lease rate analysis shows average rates of <strong>$42 per square foot</strong>, representing a <mark>23% premium above market averages</mark>. Occupancy rates maintain <u>94% across the portfolio</u>, with <strong>tenant retention rates of 87%</strong> indicating strong property management and tenant satisfaction.
                          </p>
                          <p>
                            <strong>Cap rate evaluation</strong> indicates favorable investment positioning with current rates averaging <mark>6.2%</mark> compared to market averages of <em>7.1%</em>. The analysis incorporates <u>seasonal leasing patterns</u>, with <strong>89% of tenant turnover</strong> concentrated in <em>Q1 and Q4</em>, presenting strategic lease renewal opportunities. Statistical confidence maintains <strong>96% accuracy</strong> with <u>±1.8% margin</u> across property valuations, validated through automated valuation models and third-party appraisals.
                          </p>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Legal & Compliance' && (
                        <>
                          <p>
                            This legal operations analysis examines <strong>1,247 contracts</strong> and regulatory documents processed through our <em>legal workflow systems</em>. The scope includes <u>employment agreements, vendor contracts, non-disclosure agreements, merger documentation, and regulatory compliance filings</u>. Advanced <strong>natural language processing</strong> and <mark>AI-powered clause extraction</mark> technologies enable comprehensive contract lifecycle management and risk assessment.
                          </p>
                          <p>
                            Contract processing analysis reveals <em>significant efficiency gains</em> through automation, with <strong>AI-powered clause analysis</strong> reducing review times from <mark>8.3 days to 2.8 days</mark> while maintaining <u>100% compliance standards</u>. <strong>Employment law review cycles</strong> show particular improvement, with <em>standardized template matching</em> accelerating contract negotiations and reducing legal exposure. <strong>Regulatory mapping</strong> ensures adherence to changing compliance requirements across multiple jurisdictions.
                          </p>
                          <p>
                            The implementation of <strong><em>automated contract processing</em></strong> creates substantial operational benefits, including <mark>67% reduction</mark> in manual review time and <strong>156 hours</strong> of monthly time savings for legal teams. <u>Risk assessment algorithms</u> identify potential compliance issues with <mark>99.2% accuracy</mark>, enabling <em>proactive mitigation strategies</em>. Analysis maintains <strong>99% statistical confidence</strong> with <u>±0.5% margin</u> in compliance tracking, validated through comprehensive audit trails and regulatory reporting.
                          </p>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Insurance Operations' && (
                        <>
                          <p>
                            Insurance operations analysis encompasses <strong>2,847 claims</strong> processed across multiple lines of business including <em>commercial property, general liability, workers' compensation, and professional indemnity coverage</em>. The analysis incorporates <u>claims data, actuarial models, underwriting criteria</u>, and <mark>fraud detection algorithms</mark> to assess operational efficiency and financial performance. <strong>Real-time processing metrics</strong> enable continuous optimization of claims handling procedures.
                          </p>
                          <p>
                            Claims processing achieves exceptional <mark>96% straight-through processing rate</mark> with average settlement times of <strong>3.2 days</strong>, significantly <u>outperforming industry benchmarks</u> of <em>73% STP and 7.1-day settlement cycles</em>. Enhanced <strong>underwriting criteria</strong> and automated risk assessment drive improved loss ratios with projected <mark>12% reduction</mark> in overall claims costs. <strong>Fraud detection algorithms</strong> identify suspicious patterns with <u>94.3% accuracy</u>, preventing fraudulent claims totaling <mark>$2.4 million annually</mark>.
                          </p>
                          <p>
                            <strong><em>Actuarial modeling</em></strong> incorporates predictive analytics to forecast loss trends and optimize premium pricing strategies. Current <strong>loss ratios of 68.4%</strong> compare favorably to industry averages of <em>74.2%</em>, indicating <u>superior risk selection and claims management</u>. The analysis projects continued improvement through <mark>enhanced data analytics</mark> and machine learning applications. Statistical confidence maintains <strong>91% accuracy</strong> with <u>±3.1% margin</u> across claims processing metrics, validated through independent actuarial review.
                          </p>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Consulting Services' && (
                        <>
                          <p>
                            Strategic consulting analysis examines <strong>67 client engagements</strong> across diverse industries including <em>technology, healthcare, financial services, and manufacturing</em>. The analysis encompasses <u>engagement profitability, client satisfaction metrics, project delivery performance</u>, and <mark>long-term client relationship value</mark>. <strong>Advanced analytics</strong> identify patterns in successful engagements and opportunities for service expansion and revenue optimization.
                          </p>
                          <p>
                            <strong>Client engagement value analysis</strong> reveals significant growth opportunities through <em>expanded implementation services</em>, increasing average engagement values from <mark>$185,000 to $264,000</mark>. The <strong><u>strategy-to-execution model</u></strong> demonstrates <strong>89% client retention rates</strong> with <mark>94% satisfaction scores</mark> across completed projects. Revenue forecasting indicates <strong>28% growth potential</strong> through enhanced service offerings and <em>strategic partnerships</em> with key clients.
                          </p>
                          <p>
                            <strong><em>Implementation service expansion</em></strong> creates substantial competitive advantages, with clients showing <mark>67% higher likelihood</mark> of multi-year engagement commitments when implementation support is included. <u>Cross-selling opportunities</u> within existing client relationships show potential for <strong>34% revenue uplift</strong> through complementary service offerings. Analysis maintains <strong>89% statistical confidence</strong> with <u>±4.2% margin</u> in revenue projections, validated through client pipeline analysis and market demand assessment.
                          </p>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Marketing Operations' && (
                        <>
                          <p>
                            Marketing performance analysis encompasses <strong>84 multi-channel campaigns</strong> across <em>digital advertising, email marketing, content marketing, and social media platforms</em>. The analysis incorporates <u>customer acquisition costs, lifetime value calculations, attribution modeling</u>, and <mark>conversion funnel optimization</mark> to maximize marketing ROI. <strong>Advanced analytics</strong> identify optimal timing, targeting, and creative strategies for campaign performance enhancement.
                          </p>
                          <p>
                            <strong>Campaign timing analysis</strong> reveals <em>dramatic performance variations</em> based on launch schedules, with <mark>Tuesday-Thursday launches achieving 340% higher conversion rates</mark> compared to Monday and Friday campaigns. <strong>Attribution modeling</strong> demonstrates optimal ROI of <mark>$4.20 per dollar spent</mark> with peak performance occurring during <u>afternoon time slots between 2-4 PM EST</u>. <strong><em>Multi-touch attribution</em></strong> reveals <strong>2.3x higher lifetime customer value</strong> for properly timed campaigns.
                          </p>
                          <p>
                            <strong>Conversion funnel optimization</strong> identifies key improvement opportunities at each stage of the <em>customer journey</em>, with particular emphasis on <u>email open rates and click-through performance</u>. <strong>Segmentation analysis</strong> shows mobile users demonstrate <mark>23% higher engagement</mark> with afternoon campaigns, while desktop users prefer <em>morning communications</em>. The analysis maintains <strong>93% statistical confidence</strong> with <u>±2.7% margin</u> in campaign performance metrics, validated through A/B testing and control group analysis.
                          </p>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Business Operations' && (
                        <>
                          <p>
                            Business operations analysis examines <strong>12 critical workflows</strong> spanning <em>client onboarding, supply chain management, human resources, and financial processes</em>. The comprehensive review incorporates <u>process mapping, bottleneck identification, resource allocation analysis</u>, and <mark>automation opportunities</mark>. <strong>Advanced analytics</strong> identify efficiency improvements and cost reduction strategies across all operational functions.
                          </p>
                          <p>
                            <strong>Workflow optimization analysis</strong> reveals <mark>35% efficiency improvement opportunities</mark> primarily concentrated in <em>client onboarding processes</em>, which currently average <strong>14.7 days</strong> from initial contact to full activation. <u>Supply chain analysis</u> identifies resource reallocation opportunities creating potential annual cost savings of <mark>$340,000</mark> through improved <strong>vendor management</strong> and procurement optimization. <em>Human resources analytics</em> suggest strategic workforce planning improvements.
                          </p>
                          <p>
                            <strong><em>Process automation implementation</em></strong> demonstrates significant scalability benefits, with <u>automated workflows</u> reducing manual intervention by <mark>67%</mark> while improving accuracy and consistency. <strong>Cross-functional collaboration analysis</strong> reveals opportunities for <strong>23% improvement</strong> in interdepartmental efficiency through <em>standardized communication protocols</em> and shared performance metrics. The analysis maintains <strong>87% statistical confidence</strong> with <u>±5.1% margin</u> in efficiency improvements, validated through time-motion studies and performance benchmarking.
                          </p>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Project Management' && (
                        <>
                          <p>
                            Project portfolio analysis encompasses <strong>127 active projects</strong> across all business units and industry verticals, representing diverse project types including <em>system implementations, strategic initiatives, regulatory compliance projects, and operational improvements</em>. The analysis incorporates <u>project timeline tracking, resource utilization metrics, scope management</u>, and <mark>delivery quality assessments</mark> to optimize project performance and organizational capability.
                          </p>
                          <p>
                            <strong>Project delivery performance</strong> demonstrates exceptional results with <mark>92% on-time completion rates</mark> and <strong>15% under-budget performance</strong> across the entire portfolio. <u>Resource allocation modeling</u> reveals optimization opportunities enabling <mark>23% faster project completion</mark> through improved <em>team composition and skill matching</em>. <strong>Risk management analysis</strong> identifies proactive mitigation strategies reducing <mark>project failures by 89%</mark> compared to industry averages.
                          </p>
                          <p>
                            <strong><em>Cross-industry project analysis</em></strong> reveals consistent performance patterns with particular strength in <u>technology implementations and process improvement initiatives</u>. <strong>Stakeholder satisfaction scores</strong> average <mark>91.3%</mark> across completed projects, with <strong>87% of stakeholders</strong> expressing willingness to engage in future projects. The analysis maintains <strong>95% statistical confidence</strong> with <u>±1.9% margin</u> in delivery performance metrics, validated through comprehensive project audits and stakeholder feedback analysis.
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Strategic Implementation Roadmap */}
                  <div>
                    <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Strategic Implementation Roadmap</h4>
                    <div className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed space-y-4">
                      {selectedInsight.category === 'Finance & Investment' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 1: Portfolio Optimization (Days 1-7)</h5>
                            <p>
                              Initiate immediate <strong>portfolio rebalancing</strong> to optimize <mark>Sharpe ratio performance</mark> and risk-adjusted returns across all <strong>23 investment vehicles</strong>. Execute <em>dynamic asset allocation adjustments</em> based on current market volatility patterns and implement <u>enhanced risk monitoring protocols</u> with real-time alerts for exposure limits. Deploy <strong>advanced analytics dashboards</strong> for portfolio managers featuring <mark>key performance indicators</mark>, benchmark comparisons, and automated compliance checking. Review <strong><em>SOX 404 compliance procedures</em></strong> and strengthen internal controls documentation to maintain <mark>98% compliance scores</mark> while preparing for quarterly regulatory reporting cycles.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 2: Risk Management Enhancement (Days 8-30)</h5>
                            <p>
                              Develop comprehensive <strong>risk management frameworks</strong> incorporating <em>Value-at-Risk calculations, Monte Carlo simulations, and stress testing scenarios</em> across all asset classes. Implement <u>automated compliance monitoring systems</u> for regulatory requirements with <mark>predictive analytics</mark> for regulatory changes. Establish <strong>enhanced due diligence procedures</strong> for new investment opportunities using <em>standardized evaluation criteria</em> and risk scoring algorithms. Create <strong>quarterly client reporting automation</strong> with detailed performance attribution analysis and benchmark comparisons, enabling <mark>40% reduction in reporting preparation time</mark> while improving accuracy and consistency.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 3: Advanced Analytics Platform (Days 31-90)</h5>
                            <p>
                              Build sophisticated <strong>portfolio analytics platform</strong> with <mark>machine learning capabilities</mark> for <em>predictive modeling, alpha generation, and systematic investment strategies</em>. Implement <u>alternative investment screening tools</u> and develop comprehensive strategies for <strong>private equity, hedge fund, and real estate allocations</strong>. Create <strong><em>client-specific performance dashboards</em></strong> with customizable reporting, benchmarking capabilities, and <mark>interactive risk scenario modeling</mark>. Establish <u>strategic partnerships</u> with leading fintech providers for enhanced data analytics, investment research capabilities, and <strong>ESG integration framework</strong> for sustainable investing initiatives across all managed portfolios.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Real Estate Operations' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 1: Lease Management Optimization (Days 1-7)</h5>
                            <p>
                              Conduct comprehensive review of all Q1 lease renewal opportunities with particular emphasis on downtown core properties commanding 23% premium rates above market averages. Implement immediate market rate analysis to justify premium positioning and prepare strategic renewal negotiations with high-value tenants. Deploy automated lease administration systems for improved tracking of critical dates, rental escalations, and tenant performance metrics. Analyze current occupancy patterns across 2.8 million square feet to identify space optimization opportunities and revenue enhancement strategies through improved tenant mix and amenity utilization.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 2: Premium Positioning Strategy (Days 8-30)</h5>
                            <p>
                              Develop comprehensive premium pricing strategy for Class A office buildings leveraging location advantages, premium amenity offerings, and superior building management services. Implement enhanced property management protocols including concierge services, advanced technology infrastructure, and sustainability initiatives to justify premium rental rates. Create standardized tenant satisfaction programs with regular feedback collection, service improvement protocols, and tenant retention incentives. Launch targeted capital improvement planning for strategic property enhancements that drive rental rate premiums and improve competitive positioning in key markets.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 3: Portfolio Expansion and Analytics (Days 31-90)</h5>
                            <p>
                              Execute strategic acquisition plan targeting high-growth markets with favorable cap rate opportunities, demographic trends supporting commercial real estate demand, and emerging business districts. Implement comprehensive property analytics platform with predictive modeling for market trends, investment opportunities, and optimal acquisition timing. Develop sophisticated tenant creditworthiness assessment tools with automated underwriting for lease applications and risk-based pricing models. Build advanced market research capabilities for emerging real estate trends including coworking spaces, mixed-use developments, and sustainable building technologies to maintain competitive advantage.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Legal & Compliance' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 1: AI Contract Processing Implementation (Days 1-7)</h5>
                            <p>
                              Deploy AI-powered contract review workflows for all new legal engagements, focusing on standardized template matching, automated clause extraction, and risk assessment capabilities across 1,247 active contracts. Implement comprehensive contract lifecycle management systems with automated milestone tracking, renewal notifications, and compliance monitoring. Train legal team on new AI tools while establishing quality control procedures for automated contract analysis to maintain 100% compliance standards. Create standardized contract libraries with pre-approved clauses and terms for common agreement types, enabling 67% reduction in processing time.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 2: Process Standardization and Automation (Days 8-30)</h5>
                            <p>
                              Standardize contract templates across all business units with automated clause insertion, risk assessment features, and regulatory compliance checking. Implement comprehensive regulatory monitoring system with automated alerts for changing compliance requirements across multiple jurisdictions and practice areas. Develop advanced document management platform with version control, collaborative editing capabilities, and integration with existing CRM systems. Create automated compliance reporting tools for various regulatory frameworks and internal audit requirements, reducing manual reporting effort by 73% while improving accuracy and timeliness.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 3: Comprehensive Legal Operations Platform (Days 31-90)</h5>
                            <p>
                              Build comprehensive regulatory monitoring and compliance automation system with predictive analytics for regulatory changes and proactive compliance management. Implement advanced contract analytics platform with risk scoring algorithms, performance benchmarking capabilities, and predictive modeling for contract negotiations. Create legal spend management system with vendor analysis, cost optimization recommendations, and budget forecasting tools. Develop strategic legal planning capabilities with litigation risk assessment, regulatory impact analysis, and comprehensive integration with external legal research platforms for competitive intelligence and market analysis.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Insurance Operations' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 1: Enhanced Processing Deployment (Days 1-7)</h5>
                            <p>
                              Deploy enhanced fraud detection algorithms across all claims processing workflows with real-time risk scoring, automated flagging capabilities, and integration with external fraud databases. Implement straight-through processing improvements targeting 96% automation rate for routine claims while maintaining quality standards and regulatory compliance. Optimize underwriting workflows with AI-powered risk assessment tools and automated decision-making capabilities for standard policy applications. Create comprehensive performance dashboards for claims processing metrics including settlement times, customer satisfaction scores, and operational efficiency indicators.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 2: Predictive Analytics Integration (Days 8-30)</h5>
                            <p>
                              Roll out predictive underwriting models incorporating machine learning algorithms for enhanced risk assessment, premium optimization, and policy customization based on individual risk profiles. Implement advanced claims analytics with pattern recognition for fraud prevention, loss trend analysis, and predictive modeling for claims frequency and severity. Develop sophisticated customer segmentation tools for personalized policy offerings, risk-based pricing strategies, and targeted marketing campaigns. Create automated regulatory compliance monitoring for insurance operations across multiple jurisdictions with real-time updates and compliance reporting.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 3: Comprehensive Insurance Platform (Days 31-90)</h5>
                            <p>
                              Build comprehensive actuarial modeling platform with Monte Carlo simulations, scenario analysis capabilities, and strategic decision-making tools for product development and pricing optimization. Implement advanced telematics integration for usage-based insurance products with dynamic premium adjustments and real-time risk monitoring. Create comprehensive customer analytics platform with lifetime value modeling, retention prediction algorithms, and personalized service recommendations. Develop strategic partnerships with InsurTech providers for innovative product development, distribution channel optimization, and integrated catastrophe modeling with reinsurance optimization strategies.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Consulting Services' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 1: Client Value Assessment Launch (Days 1-7)</h5>
                            <p>
                              Launch comprehensive client engagement value assessment across all 67 active consulting projects, systematically identifying expansion opportunities and implementation service potential with each client relationship. Conduct structured client satisfaction surveys and stakeholder interviews to understand service gaps, enhancement opportunities, and competitive positioning. Implement detailed project profitability analysis with cost allocation tracking and resource utilization optimization. Create comprehensive client relationship mapping with key stakeholder identification, influence analysis, and strategic engagement planning to maximize relationship value and retention potential.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 2: Service Expansion and Implementation (Days 8-30)</h5>
                            <p>
                              Expand implementation services offerings for existing clients with standardized delivery methodologies, project management frameworks, and quality assurance protocols. Develop strategic account management programs for high-value clients featuring dedicated relationship managers, customized service packages, and preferential pricing structures. Create systematic cross-selling tools and opportunity identification systems for complementary service offerings within existing client relationships. Implement advanced project management platforms with collaboration tools, real-time progress tracking, and automated client reporting to improve delivery efficiency and client satisfaction.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 3: Strategic Growth Platform (Days 31-90)</h5>
                            <p>
                              Establish strategic partnerships with complementary service providers to expand capability offerings, market reach, and competitive positioning in key industry verticals. Build comprehensive client analytics platform with predictive modeling for client needs assessment, engagement opportunity identification, and revenue forecasting. Create thought leadership and content marketing programs to enhance market positioning, attract high-value prospects, and establish expertise in emerging business areas. Develop specialized industry expertise centers for healthcare, technology, financial services, and manufacturing sectors with dedicated resources and tailored service offerings.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Marketing Operations' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 1: Campaign Timing Optimization (Days 1-7)</h5>
                            <p>
                              Implement immediate campaign timing optimization focusing on Tuesday-Thursday launches to capture demonstrated 340% conversion rate improvements across all marketing channels. Deploy automated campaign scheduling tools with optimal timing algorithms based on detailed audience behavior patterns, engagement analytics, and conversion data. Create real-time performance monitoring dashboards for campaign managers with automated alert systems for underperforming campaigns and immediate optimization recommendations. Optimize email marketing schedules with comprehensive A/B testing for send times, frequency optimization, and audience segmentation strategies.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 2: Attribution and ROI Enhancement (Days 8-30)</h5>
                            <p>
                              Implement comprehensive multi-touch attribution modeling for improved ROI tracking across all marketing channels, customer touchpoints, and conversion paths. Deploy advanced customer segmentation tools with behavioral analytics, predictive modeling, and personalization engines for highly targeted campaign delivery. Create detailed conversion funnel optimization programs with comprehensive analysis of drop-off points, user experience enhancements, and conversion rate improvement strategies. Develop sophisticated customer lifetime value modeling with predictive analytics for acquisition cost optimization and strategic budget allocation across marketing channels.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 3: Customer Journey Analytics Platform (Days 31-90)</h5>
                            <p>
                              Build comprehensive customer journey analytics platform with real-time personalization capabilities, dynamic content optimization, and automated customer experience enhancement. Implement advanced marketing mix modeling with artificial intelligence for optimal budget allocation across channels, campaigns, and customer segments. Create sophisticated customer prediction models for churn prevention, upselling opportunity identification, and lifetime value optimization. Develop integrated social media analytics with sentiment analysis, brand monitoring capabilities, and competitive intelligence gathering to maintain market leadership and identify emerging opportunities.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Business Operations' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 1: Process Mapping and Bottleneck Analysis (Days 1-7)</h5>
                            <p>
                              Initiate comprehensive process mapping for all 12 critical operational workflows, systematically identifying bottlenecks and inefficiencies in client onboarding, supply chain management, and core business processes. Deploy time-motion analysis tools to quantify current performance baselines, establish improvement targets, and create detailed workflow documentation. Implement advanced workflow visualization platforms for cross-functional collaboration and process optimization initiatives. Create detailed resource allocation assessment focusing on high-impact areas with immediate improvement potential and establish performance monitoring systems with real-time analytics.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 2: Automation and Efficiency Implementation (Days 8-30)</h5>
                            <p>
                              Deploy comprehensive automation solutions targeting high-impact workflow improvements with particular focus on client onboarding acceleration and supply chain optimization initiatives. Implement strategic resource reallocation to capture identified $340,000 in annual cost savings opportunities through improved vendor management, procurement optimization, and operational efficiency enhancements. Create standardized communication protocols and shared performance metrics for achieving 23% improvement in interdepartmental efficiency. Launch employee training programs for new automated systems and establish continuous improvement frameworks with regular performance reviews.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 3: Comprehensive Operations Platform (Days 31-90)</h5>
                            <p>
                              Scale automation across all operational functions with integrated business intelligence, predictive analytics capabilities, and strategic decision-making tools. Build comprehensive vendor management platform with automated procurement workflows, strategic supplier relationship management, and performance optimization tools. Create advanced workforce planning capabilities with skills matching algorithms, resource optimization for project assignments, and strategic capacity planning. Implement enterprise performance management system with integrated KPIs, strategic alignment metrics, and development of strategic operations consulting capabilities to monetize internal efficiency improvements.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Project Management' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 1: Resource Allocation Review (Days 1-7)</h5>
                            <p>
                              Conduct comprehensive review of resource allocation across all 127 active projects, identifying specific optimization opportunities for achieving 23% faster completion rates through improved resource utilization and skill matching. Implement advanced project portfolio analytics with real-time performance monitoring, predictive modeling for delivery success, and automated risk assessment. Deploy enhanced project management protocols with standardized methodologies, performance metrics, and quality assurance procedures across all business units. Create sophisticated skill matching algorithms for optimal team composition and resource utilization maximization.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 2: Standardization and Performance Enhancement (Days 8-30)</h5>
                            <p>
                              Establish standardized project management protocols with integrated collaboration tools, automated workflow management systems, and comprehensive performance tracking capabilities. Implement sophisticated stakeholder management platform with communication automation, satisfaction tracking, and engagement optimization across all project stakeholders. Create advanced risk management frameworks with proactive mitigation strategies, predictive modeling for project success factors, and automated early warning systems. Deploy resource optimization algorithms for cross-project resource sharing, skill development planning, and strategic capacity management.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Phase 3: Advanced Portfolio Management System (Days 31-90)</h5>
                            <p>
                              Implement sophisticated project portfolio management platform with artificial intelligence for strategic project selection, resource optimization, and predictive analytics for portfolio performance. Build comprehensive project analytics system with predictive modeling for timeline accuracy, budget performance, and delivery quality assessment. Create strategic capacity planning tools with demand forecasting, resource acquisition planning, and growth strategy development. Develop cross-industry project management consulting services leveraging internal expertise, proven methodologies, and establish project management center of excellence with best practices documentation and knowledge sharing platforms.
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Comprehensive Impact Analysis */}
                  <div>
                    <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Comprehensive Impact Assessment</h4>
                    <div className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed space-y-4">
                      {selectedInsight.category === 'Finance & Investment' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Financial Performance Enhancement</h5>
                            <p>
                              <strong>Portfolio optimization initiatives</strong> are projected to generate additional <mark>$2.3 million</mark> in risk-adjusted returns annually, representing a <strong>12.4% improvement</strong> over current performance levels. The enhanced <mark>Sharpe ratio of 1.84</mark> positions the portfolio in the <u>top decile</u> of institutional investment performance. Implementation of <em>advanced risk management frameworks</em> is expected to reduce portfolio volatility by <strong>18%</strong> while maintaining <mark>upside capture ratios above 94%</mark>. <strong><em>SOX 404 compliance improvements</em></strong> will eliminate regulatory risks valued at approximately <mark>$1.7 million</mark> in potential penalties and audit costs.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Operational Excellence Benefits</h5>
                            <p>
                              <strong>Automated portfolio management systems</strong> will reduce administrative overhead by <mark>23%</mark>, freeing up <strong>340 hours monthly</strong> for strategic analysis and client relationship management. <u>Enhanced compliance monitoring</u> eliminates manual regulatory reporting, saving <strong>67 hours quarterly</strong> while improving accuracy to <mark>99.2%</mark>. <em>Client reporting automation</em> reduces preparation time by <strong>40%</strong> while enabling <u>real-time performance dashboards</u> and customized analytics. The implementation creates <strong><em>scalable infrastructure</em></strong> supporting portfolio growth up to <mark>$75 million</mark> without proportional increases in operational costs.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Strategic Market Positioning</h5>
                            <p>
                              Advanced analytics capabilities establish competitive differentiation in institutional investment management, enabling pursuit of larger mandate opportunities and premium fee structures. ESG integration framework positions the organization for emerging regulatory requirements and investor preferences, potentially accessing $12 billion in ESG-focused capital. Predictive modeling capabilities create opportunities for alternative investment strategies and systematic alpha generation, establishing foundation for proprietary investment products and expanded service offerings.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Real Estate Operations' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Asset Value Optimization</h5>
                            <p>
                              Strategic premium positioning and enhanced property management are projected to drive $4.7 million in portfolio appreciation within 12 months, representing an 18% increase in total asset values. Downtown core properties commanding 23% rental premiums above market averages will generate additional $890,000 in annual rental income. Improved tenant retention rates of 87% will reduce vacancy costs by $340,000 annually while minimizing capital expenditures for tenant improvements and re-leasing expenses.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Operational Efficiency Gains</h5>
                            <p>
                              Automated lease administration systems will reduce property management costs by 15%, saving approximately $280,000 annually while improving accuracy and responsiveness to tenant needs. Enhanced market analysis capabilities will optimize acquisition timing and pricing, potentially improving investment returns by 12% on future transactions. Predictive maintenance programs will reduce operating expenses by 8% through proactive equipment management and energy efficiency improvements, generating $165,000 in annual savings across the portfolio.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Market Leadership Establishment</h5>
                            <p>
                              Premium service offerings and sustainability initiatives position properties as preferred locations for high-quality tenants, enabling continued rate premiums and reduced marketing costs. Strategic acquisition capabilities in emerging markets create opportunities for portfolio expansion and geographic diversification. Enhanced analytics platform enables development of real estate investment advisory services, creating new revenue streams estimated at $450,000 annually through consulting and advisory fees.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Legal & Compliance' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Cost Reduction and Efficiency</h5>
                            <p>
                              AI-powered contract processing automation is projected to save $890,000 annually in operational costs through 67% reduction in processing time and 156 hours monthly in legal team productivity gains. Automated compliance monitoring eliminates manual regulatory tracking, reducing compliance costs by 45% while improving accuracy to 100%. Standardized contract templates and automated clause analysis will reduce external legal expenses by $230,000 annually through reduced need for specialized review services.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Risk Mitigation and Compliance</h5>
                            <p>
                              Enhanced contract analysis capabilities will identify and mitigate potential legal risks worth an estimated $1.4 million in avoided litigation and regulatory penalties. Automated compliance monitoring provides proactive alerts for regulatory changes, preventing compliance failures and associated costs. Comprehensive audit trails and documentation reduce regulatory examination time by 60%, saving $120,000 in professional fees annually. Risk assessment algorithms improve contract negotiation outcomes, potentially saving 8% on vendor costs through better terms identification.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Strategic Legal Operations</h5>
                            <p>
                              Advanced legal analytics platform enables transformation of legal department from cost center to strategic business partner, providing data-driven insights for business decisions. Contract intelligence capabilities create competitive advantages in negotiations and vendor management. Regulatory monitoring system positions organization ahead of regulatory changes, enabling proactive compliance and competitive positioning. Legal operations expertise creates consulting opportunities with estimated $180,000 annual revenue potential.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Insurance Operations' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Operational Cost Reduction</h5>
                            <p>
                              Enhanced claims processing achieving 96% straight-through processing rate will reduce operational costs by $1.2 million annually through reduced manual intervention and improved processing efficiency. Fraud detection improvements preventing $2.4 million in fraudulent claims annually while reducing investigation costs by 35%. Automated underwriting reduces processing time by 73%, enabling capacity for 40% more policies without proportional increases in staffing costs, creating scalable growth opportunities.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Loss Ratio Optimization</h5>
                            <p>
                              Predictive underwriting models and enhanced risk assessment are projected to improve loss ratios by 12%, representing $3.8 million in reduced claims costs annually. Actuarial modeling improvements will optimize premium pricing strategies, potentially increasing revenue by 8% while maintaining competitive positioning. Advanced analytics enable product diversification and usage-based insurance offerings, creating new revenue streams estimated at $680,000 annually. Customer segmentation improvements will reduce marketing costs by 25% while improving policy conversion rates.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Competitive Market Position</h5>
                            <p>
                              Superior claims processing performance creates significant competitive advantages in customer acquisition and retention, potentially increasing market share by 15% in key segments. Advanced analytics capabilities enable innovative product development and personalized policy offerings, establishing market leadership in emerging insurance technologies. Strategic partnerships with InsurTech providers create opportunities for technology licensing and joint venture revenue, estimated at $290,000 annually.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Consulting Services' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Revenue Growth Acceleration</h5>
                            <p>
                              Implementation services expansion is projected to generate additional $3.4 million in annual consulting revenue, representing 28% growth over current levels. Average engagement values increasing from $185,000 to $264,000 through expanded service offerings and implementation support. Client retention improvements to 89% will reduce business development costs by $450,000 annually while creating predictable revenue streams. Cross-selling opportunities within existing relationships project 34% revenue uplift through complementary service integration.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Operational Excellence and Margins</h5>
                            <p>
                              Enhanced project management capabilities will improve delivery efficiency by 23%, increasing project margins through reduced resource requirements and faster completion times. Knowledge management systems will accelerate project delivery by 15% through best practices sharing and accelerated team onboarding. Strategic account management programs will increase high-value client engagement by 67%, improving overall practice profitability. Standardized delivery methodologies will reduce project risks and enable more predictable financial performance.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Market Leadership and Innovation</h5>
                            <p>
                              Thought leadership initiatives and content marketing programs will enhance market positioning, potentially attracting 25% more high-value opportunities annually. Specialized industry expertise centers will command premium rates 15-20% above market averages in healthcare, technology, and financial services sectors. Strategic partnerships will expand capability offerings and market reach, creating opportunities for joint ventures valued at $1.2 million annually. Advanced analytics capabilities will enable innovative consulting methodologies and proprietary intellectual property development.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Marketing Operations' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Revenue and Conversion Enhancement</h5>
                            <p>
                              Campaign timing optimization achieving 340% conversion rate improvements will generate estimated $850,000 in additional quarterly revenue, with annual impact projected at $3.4 million. Multi-touch attribution modeling will improve ROI by 4.2x through better budget allocation and channel optimization. Customer lifetime value improvements of 23% through personalized campaigns will increase overall marketing effectiveness and reduce customer acquisition costs by 28%. Advanced segmentation will enable premium pricing strategies and targeted upselling opportunities.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Operational Efficiency and Cost Reduction</h5>
                            <p>
                              Marketing automation and optimization will reduce campaign management costs by 35%, saving approximately $320,000 annually in operational expenses. Real-time performance monitoring will eliminate underperforming campaigns earlier, reducing wasted ad spend by 45%. Customer journey analytics will improve conversion funnel efficiency by 67%, reducing the cost per acquisition while increasing overall campaign effectiveness. Automated reporting and analytics will save 28 hours weekly in manual analysis and reporting tasks.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Strategic Market Intelligence</h5>
                            <p>
                              Advanced customer analytics will provide competitive intelligence and market insights, enabling proactive strategy adjustments and first-mover advantages in emerging opportunities. Predictive modeling capabilities will identify market trends 60-90 days earlier than competitors, creating strategic advantages in product positioning and marketing timing. Social media analytics and sentiment monitoring will enable rapid response to market changes and competitive threats, protecting brand value and market share.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Business Operations' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Direct Cost Savings and Efficiency</h5>
                            <p>
                              Comprehensive workflow optimization will create $340,000 in direct annual cost savings through improved resource allocation and process automation. Client onboarding acceleration from 14.7 days to 8.5 days will improve customer satisfaction and reduce service delivery costs by 23%. Supply chain optimization through vendor management improvements will generate additional $180,000 in procurement savings. Cross-functional efficiency improvements of 23% will create capacity for 30% more client volume without proportional increases in operational costs.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-Black mb-2">Scalability and Growth Enablement</h5>
                            <p>
                              Automation initiatives will create scalable operational infrastructure supporting business growth up to 150% of current volume without proportional increases in staffing requirements. Standardized processes and performance metrics will improve quality consistency and reduce error rates by 67%, minimizing rework and customer service issues. Enhanced workforce planning capabilities will optimize talent allocation and reduce recruitment costs by 35% through better internal resource utilization and skills development programs.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Strategic Operational Excellence</h5>
                            <p>
                              Enterprise performance management system will provide strategic decision-making capabilities and competitive intelligence through comprehensive business analytics. Operational consulting capabilities developed from internal efficiency improvements create new revenue opportunities estimated at $280,000 annually. Best-in-class operational processes will enhance competitive positioning and enable premium service offerings. Continuous improvement frameworks will ensure sustained competitive advantages and ongoing optimization benefits.
                            </p>
                          </div>
                        </>
                      )}
                      
                      {selectedInsight.category === 'Project Management' && (
                        <>
                          <div>
                            <h5 className="font-semibold text-black mb-2">Delivery Performance and Cost Optimization</h5>
                            <p>
                              Resource allocation optimization enabling 23% faster project completion will save estimated $680,000 annually in operational costs while improving client satisfaction through accelerated delivery. Under-budget performance of 15% across projects creates financial flexibility and improved margins on fixed-price engagements. 92% on-time delivery rate significantly exceeds industry standards, creating competitive advantages in client acquisition and retention. Enhanced project management capabilities reduce project failures by 89%, minimizing write-offs and rework costs.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Resource Utilization and Capacity</h5>
                            <p>
                              Advanced resource optimization algorithms will improve utilization rates by 28%, enabling increased project capacity without proportional increases in staffing costs. Skill matching capabilities will reduce project ramp-up time by 34%, improving overall efficiency and reducing training costs. Cross-project resource sharing will optimize talent allocation and reduce bench time, improving overall profitability. Predictive analytics for resource planning will enable proactive capacity management and strategic workforce development.
                            </p>
                          </div>
                          
                          <div>
                            <h5 className="font-semibold text-black mb-2">Strategic Service Expansion</h5>
                            <p>
                              Project management expertise and proven methodologies create opportunities for consulting services expansion, with estimated $450,000 annual revenue potential. Advanced portfolio analytics enable strategic project selection and optimization, improving overall portfolio performance and ROI. Center of excellence development will create intellectual property and standardized methodologies for licensing opportunities. Cross-industry project management capabilities position organization for larger, more complex engagements with higher value and margins.
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Related Analysis */}
                  <div>
                    <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Related Analysis</h4>
                    <div className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed">
                      <p className="mb-2">
                        • Industry Benchmarking: {selectedInsight.category === 'Finance & Investment' ? 'Performance metrics exceed industry average by 34% with superior risk management' :
                        selectedInsight.category === 'Real Estate Operations' ? 'Property performance outpaces regional market by 23% across all asset classes' :
                        selectedInsight.category === 'Legal & Compliance' ? 'Contract processing speed 3.2x faster than industry standard with maintained quality' :
                        selectedInsight.category === 'Insurance Operations' ? 'Claims processing exceeds industry benchmarks by 28% in speed and accuracy' :
                        selectedInsight.category === 'Consulting Services' ? 'Client engagement value 45% above consulting industry average' :
                        selectedInsight.category === 'Marketing Operations' ? 'Campaign performance exceeds industry benchmarks by 190% in conversion rates' :
                        selectedInsight.category === 'Business Operations' ? 'Operational efficiency 42% above industry standard with scalable processes' :
                        'Project delivery performance exceeds industry standard by 31% across all metrics'}
                      </p>
                      <p className="mb-2">
                        • Seasonal Patterns: {selectedInsight.category === 'Finance & Investment' ? 'Q4 portfolio rebalancing opportunities with tax-loss harvesting strategies' :
                        selectedInsight.category === 'Real Estate Operations' ? 'Q1 and Q4 tenant renewal cycles create seasonal leasing optimization opportunities' :
                        selectedInsight.category === 'Legal & Compliance' ? 'Year-end compliance reviews benefit from automated processing during peak periods' :
                        selectedInsight.category === 'Insurance Operations' ? 'Claims volume peaks in Q1 and Q3 align with enhanced processing capabilities' :
                        selectedInsight.category === 'Consulting Services' ? 'Strategic planning cycles in Q1 and Q3 drive higher engagement values' :
                        selectedInsight.category === 'Marketing Operations' ? 'Q4 campaigns show 67% higher performance due to increased consumer spending' :
                        selectedInsight.category === 'Business Operations' ? 'Q2 and Q4 optimization cycles align with budget planning and review periods' :
                        'Project initiation timing shows 28% better success rates when started in Q2 or Q3'}
                      </p>
                      <p>
                        • Cross-functional Impact: Analysis reveals opportunities for integrated optimization across departments, with potential for 15-25% additional efficiency gains through coordinated implementation strategies.
                      </p>
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedInsight.tags.map((tag: string) => (
                        <span key={tag} className="px-2 py-1 text-xs bg-gray-100 text-gray-700 border border-gray-200 font-normal tracking-tighter">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="pt-4 border-t border-gray-200">
                    <div className="text-xs text-gray-500 font-normal tracking-tighter space-y-1">
                      <p>Created by {selectedInsight.createdBy} • Generated by {selectedInsight.aiEmployee}</p>
                      <p>Analysis Date: {formatDate(selectedInsight.createdAt)} • Last Updated: {formatDate(selectedInsight.updatedAt)}</p>
                      <p>Report ID: RPT-{selectedInsight.id.toUpperCase()}-2025</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
