import React, { useState } from 'react';
import OutputResultsPanel from '../components/ai-employee/OutputResultsPanel';
import { FileText, Users, Zap, Download } from 'lucide-react';

// Sample output data matching the OutputResult interface
const sampleOutputData = [
  {
    id: 'output-1',
    title: 'Q4 Market Analysis Report',
    type: 'report' as const,
    status: 'final' as const,
    content: `# Q4 Market Analysis Report

## Executive Summary
Comprehensive analysis of competitive landscape reveals significant opportunities in enterprise segment. Key insights include 23% feature gap in AI automation and pricing optimization potential.

## Key Findings
- Market opportunity in AI-powered features (67% gap)
- Premium pricing strategy viable (15% increase potential)
- Real-time collaboration represents differentiator

## Strategic Recommendations
1. Position AI features as premium tier
2. Implement dynamic pricing model
3. Accelerate collaboration feature development

## Next Quarter Actions
- Executive review scheduled
- Product roadmap alignment
- Marketing strategy integration`,
    summary: 'Comprehensive competitive analysis identifying market gaps and pricing opportunities for Q4 strategic planning.',
    metadata: {
      requestor: 'Sarah Chen (VP Strategy)',
      aiEmployee: 'Maya (Data Analyst)',
      timestamp: '2025-01-15T14:30:00Z',
      executionTime: 847,
      confidence: 92,
      linkedContext: 'Q4 Strategic Planning Initiative'
    },
    size: '2.3 MB',
    nextSteps: [
      'Present findings to executive team',
      'Update product roadmap priorities',
      'Develop competitive positioning strategy'
    ],
    canExport: true,
    canShare: true
  },
  {
    id: 'output-2',
    title: 'Social Media Launch Calendar',
    type: 'spreadsheet' as const,
    status: 'draft' as const,
    content: `PRODUCT LAUNCH CONTENT CALENDAR

=== Week 1: Teaser Phase ===
Monday: LinkedIn thought leadership
Tuesday: Twitter problem statement
Wednesday: Instagram behind-scenes
Thursday: Product teaser release
Friday: Influencer engagement

=== Week 2: Launch Phase ===
Monday: Official announcement
Tuesday: Feature deep dive
Wednesday: Customer testimonials
Thursday: Live demo sessions
Friday: Community celebration

Metrics to track:
- Engagement rates
- Click-through rates
- Sign-up conversions
- Social mentions`,
    summary: 'Two-week social media content calendar for upcoming product launch with engagement strategy.',
    metadata: {
      requestor: 'Mike Rodriguez (Marketing)',
      aiEmployee: 'Taylor (Social Media Manager)',
      timestamp: '2025-01-15T11:15:00Z',
      executionTime: 432,
      confidence: 88,
      linkedContext: 'Product Launch Campaign Q1'
    },
    size: '156 KB',
    nextSteps: [
      'Review with brand guidelines team',
      'Schedule content in management system',
      'Set up analytics tracking'
    ],
    canExport: true,
    canShare: true
  },
  {
    id: 'output-3',
    title: 'Customer Onboarding Email Sequence',
    type: 'email' as const,
    status: 'pending-review' as const,
    content: `EMAIL SEQUENCE: 5-Part Onboarding

Email 1: Welcome + Quick Setup
Subject: Welcome! Get started in 5 minutes 🚀

Email 2: First Value (24h)
Subject: See your first results today

Email 3: Advanced Features (3 days)
Subject: Unlock the full potential

Email 4: Community + Support (7 days)
Subject: You're not alone - join the community

Email 5: Success Stories (14 days)
Subject: How others achieved success

Each email includes:
- Clear call-to-action
- Progress indicators
- Help resources
- Personal touches`,
    summary: 'Five-email automated sequence designed to improve user activation and reduce early churn.',
    metadata: {
      requestor: 'Lisa Park (Customer Success)',
      aiEmployee: 'Jordan (Automation Specialist)',
      timestamp: '2025-01-15T09:45:00Z',
      executionTime: 623,
      confidence: 85,
      linkedContext: 'Customer Activation Improvement'
    },
    size: '89 KB',
    nextSteps: [
      'A/B test subject lines',
      'Setup automation triggers',
      'Define success metrics'
    ],
    canExport: true,
    canShare: false
  }
];

const EmployeeWorkspaceIntegration: React.FC = () => {
  const [activeTab, setActiveTab] = useState('outputs');

  const handleExportOutput = (outputId: string) => {
    const output = sampleOutputData.find(o => o.id === outputId);
    if (output) {
      // Create download
      const blob = new Blob([output.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${output.title.replace(/\s+/g, '_')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleShareOutput = (outputId: string) => {
    console.log('Sharing output:', outputId);
    // TODO: Implement sharing logic
  };

  const handleRateOutput = (outputId: string, rating: number) => {
    console.log(`Rating output ${outputId}: ${rating} stars`);
    // TODO: Implement rating logic
  };

  const handleViewFullOutput = (output: any) => {
    console.log('Viewing full output:', output.title);
    // TODO: Open full output modal/page
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Employee Workspace</h1>
              <p className="text-gray-600 mt-1">AI-powered outputs and enterprise deliverables</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors">
                <Download className="h-4 w-4" />
                Export All
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'outputs', label: 'Output Results', icon: FileText, count: sampleOutputData.length },
              { id: 'tasks', label: 'Active Tasks', icon: Zap, count: 5 },
              { id: 'team', label: 'AI Employees', icon: Users, count: 8 }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
                <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {activeTab === 'outputs' && (
          <div className="space-y-6">
            {/* Output Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Outputs</p>
                    <p className="text-2xl font-semibold text-gray-900">{sampleOutputData.length}</p>
                  </div>
                  <FileText className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Final Results</p>
                    <p className="text-2xl font-semibold text-green-600">
                      {sampleOutputData.filter(o => o.status === 'final').length}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-semibold">✓</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Avg Confidence</p>
                    <p className="text-2xl font-semibold text-purple-600">
                      {Math.round(sampleOutputData.reduce((acc, o) => acc + o.metadata.confidence, 0) / sampleOutputData.length)}%
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <Zap className="h-4 w-4 text-purple-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Ready to Share</p>
                    <p className="text-2xl font-semibold text-orange-600">
                      {sampleOutputData.filter(o => o.canShare).length}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <span className="text-orange-600 font-semibold">↗</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Output Results Panel */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <OutputResultsPanel
                outputs={sampleOutputData}
                onExport={handleExportOutput}
                onShare={handleShareOutput}
                onRate={handleRateOutput}
                onViewFull={handleViewFullOutput}
                compact={false}
              />
            </div>
          </div>
        )}
        
        {activeTab === 'tasks' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Tasks</h2>
            <p className="text-gray-600">Task management interface would be integrated here...</p>
          </div>
        )}
        
        {activeTab === 'team' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Employee Team</h2>
            <p className="text-gray-600">AI employee management interface would be integrated here...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeWorkspaceIntegration;
