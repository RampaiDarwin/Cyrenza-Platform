import React, { useState } from 'react';
import { InlineDropdown } from '../components/ui/InlineDropdown';
import { 
  Download, 
  Share2, 
  Copy, 
  Eye,
  FileText,
  Image,
  Code,
  FileSpreadsheet,
  Presentation,
  Mail,
  Video,
  User,
  Target,
  Star,
  MoreHorizontal,
  Filter,
  ArrowUpRight,
  CheckCircle,
  Bookmark,
  Database
} from 'lucide-react';

// Output types and interfaces
interface OutputMetadata {
  requestor: string;
  aiEmployee: string;
  timestamp: string;
  executionTime: number;
  inputSummary: string;
  linkedContext: {
    type: 'client' | 'goal' | 'campaign' | 'project';
    name: string;
    id: string;
  };
  reasoning?: string;
  confidence: number;
}

interface OutputDeliverable {
  id: string;
  title: string;
  type: 'text' | 'pdf' | 'slides' | 'code' | 'spreadsheet' | 'image' | 'video' | 'email' | 'report';
  status: 'draft' | 'final' | 'pending-review' | 'approved';
  priority: 'high' | 'medium' | 'low';
  content: string;
  attachments?: string[];
  metadata: OutputMetadata;
  outputMode: 'concise' | 'detailed';
  audienceMode: 'internal' | 'client-facing';
  formatMode: 'text' | 'visual';
  finalityMode: 'draft' | 'final';
  size: string;
  quality: 'high' | 'medium' | 'low';
  userRating?: number;
  feedback?: string;
  isBookmarked?: boolean;
  tags: string[];
  nextSteps?: string[];
  relatedOutputs?: string[];
}

// Sample output data
const sampleOutputs: OutputDeliverable[] = [
  {
    id: 'output-1',
    title: 'Q4 Competitive Analysis Report',
    type: 'report',
    status: 'final',
    priority: 'high',
    content: `# Q4 Competitive Analysis Report

## Executive Summary
Our comprehensive analysis of 15 key competitors reveals significant market opportunities in the enterprise SaaS segment. Key findings include a 23% gap in AI-powered features and pricing strategies that suggest room for premium positioning.

## Key Insights
- **Market Gap**: 67% of competitors lack AI automation features
- **Pricing Opportunity**: Average 15% under-pricing in enterprise tier
- **Feature Differentiation**: Real-time collaboration missing in 8/15 platforms

## Strategic Recommendations
1. Position AI features as premium differentiator
2. Increase enterprise pricing by 12-18%
3. Accelerate real-time collaboration development

## Competitive Landscape Matrix
[Detailed competitor comparison table would be here]

## Next Quarter Action Items
- Initiate pricing strategy review
- Begin AI feature marketing campaign
- Evaluate partnership opportunities with underserved segments`,
    metadata: {
      requestor: 'Sarah Chen (VP Strategy)',
      aiEmployee: 'Maya (Data Analyst)',
      timestamp: '2025-01-15T14:30:00Z',
      executionTime: 847,
      inputSummary: 'Analyze Q4 competitive landscape for strategic planning with focus on pricing and feature gaps',
      linkedContext: {
        type: 'goal',
        name: 'Q4 Strategic Planning',
        id: 'goal-q4-strategy'
      },
      reasoning: 'Based on comprehensive data analysis of 15 competitors across 8 key metrics including pricing, features, market positioning, and customer feedback patterns.',
      confidence: 92
    },
    outputMode: 'detailed',
    audienceMode: 'internal',
    formatMode: 'text',
    finalityMode: 'final',
    size: '2.3 MB',
    quality: 'high',
    userRating: 5,
    isBookmarked: true,
    tags: ['strategy', 'competitive-analysis', 'q4-planning', 'pricing'],
    nextSteps: [
      'Review with executive team',
      'Update pricing strategy document', 
      'Share with product team for feature roadmap'
    ],
    relatedOutputs: ['output-3', 'output-7']
  },
  {
    id: 'output-2',
    title: 'Social Media Content Calendar',
    type: 'spreadsheet',
    status: 'draft',
    priority: 'medium',
    content: `SOCIAL MEDIA CONTENT CALENDAR - PRODUCT LAUNCH
Week 1-2 Planning Overview

=== WEEK 1: TEASER PHASE ===
Mon: LinkedIn thought leadership post about industry trends
Tue: Twitter thread on problem we're solving  
Wed: Instagram behind-the-scenes content
Thu: LinkedIn product teaser with demo GIF
Fri: Twitter engagement with industry influencers

=== WEEK 2: ANNOUNCEMENT PHASE ===
Mon: Official product announcement across all channels
Tue: LinkedIn detailed feature breakdown
Wed: Customer success story highlight
Thu: Instagram launch day celebration
Fri: Twitter community celebration and next steps

Content Themes: Innovation, Problem-solving, Community, Results
Hashtags: #ProductLaunch #Innovation #SaaSTool #Productivity
Visual Style: Modern, bright, consistent brand colors`,
    metadata: {
      requestor: 'Mike Rodriguez (Marketing Director)',
      aiEmployee: 'Taylor (Social Media Manager)',
      timestamp: '2025-01-15T11:15:00Z',
      executionTime: 432,
      inputSummary: 'Create comprehensive 2-week social media calendar for upcoming product launch',
      linkedContext: {
        type: 'campaign',
        name: 'Product Launch Q1 2025',
        id: 'campaign-launch-q1'
      },
      confidence: 88
    },
    outputMode: 'detailed',
    audienceMode: 'internal',
    formatMode: 'text',
    finalityMode: 'draft',
    size: '156 KB',
    quality: 'high',
    tags: ['social-media', 'content-calendar', 'product-launch', 'marketing'],
    nextSteps: [
      'Review with brand team',
      'Get approval from legal for claims',
      'Schedule in content management system'
    ]
  },
  {
    id: 'output-3',
    title: 'Customer Onboarding Email Sequence',
    type: 'email',
    status: 'pending-review',
    priority: 'high',
    content: `EMAIL SEQUENCE: NEW CUSTOMER ONBOARDING (5 emails)

=== EMAIL 1: WELCOME & FIRST STEPS ===
Subject: Welcome to [Company]! Your success journey starts here 🚀
Send: Immediately after signup

Hi [FirstName],

Welcome to [Company]! We're thrilled to have you on board and can't wait to see what you'll accomplish with our platform.

Your account is ready to go. Here's how to get started in the next 5 minutes:

1. ✅ Complete your profile setup
2. 🎯 Set your first business goal  
3. 🔗 Connect your essential tools
4. 📊 Import your existing data

[GET STARTED BUTTON]

Questions? Reply to this email - we're here to help!

Best regards,
The [Company] Team

=== EMAIL 2: QUICK WINS ===
Subject: Get your first results today (3 simple steps)
Send: 24 hours after signup

Hi [FirstName],

Ready to see [Company] in action? Let's get you some quick wins...

[Continues with emails 3-5...]`,
    metadata: {
      requestor: 'Lisa Park (Customer Success)',
      aiEmployee: 'Jordan (Automation Specialist)',
      timestamp: '2025-01-15T09:45:00Z',
      executionTime: 623,
      inputSummary: 'Design 5-email onboarding sequence to improve activation rates and reduce churn',
      linkedContext: {
        type: 'goal',
        name: 'Improve Customer Activation',
        id: 'goal-activation'
      },
      reasoning: 'Structured based on user behavior data showing optimal timing and content preferences for new signups.',
      confidence: 85
    },
    outputMode: 'detailed',
    audienceMode: 'client-facing',
    formatMode: 'text',
    finalityMode: 'draft',
    size: '89 KB',
    quality: 'high',
    tags: ['email-marketing', 'onboarding', 'customer-success', 'automation'],
    nextSteps: [
      'A/B test subject lines',
      'Setup in email automation platform',
      'Define success metrics and tracking'
    ]
  },
  {
    id: 'output-4',
    title: 'API Integration Code',
    type: 'code',
    status: 'final',
    priority: 'medium',
    content: `// Slack Integration Module
// Auto-sync task completions with team channels

import { SlackAPI } from '@slack/web-api';
import { TaskManager } from '../core/TaskManager';

export class SlackIntegration {
  private slack: SlackAPI;
  private taskManager: TaskManager;
  
  constructor(token: string) {
    this.slack = new SlackAPI(token);
    this.taskManager = new TaskManager();
  }

  async syncTaskCompletion(taskId: string, channelId: string) {
    try {
      const task = await this.taskManager.getTask(taskId);
      
      const message = {
        channel: channelId,
        text: \`🎉 Task completed: \${task.title}\`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: \`*\${task.title}* has been completed by \${task.assignedAI}\`
            }
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn',
                text: \`Completed in \${task.completionTime} | Priority: \${task.priority}\`
              }
            ]
          }
        ]
      };
      
      await this.slack.chat.postMessage(message);
      
    } catch (error) {
      console.error('Slack sync failed:', error);
      throw error;
    }
  }
}`,
    metadata: {
      requestor: 'Alex Thompson (Engineering Lead)',
      aiEmployee: 'Jordan (Automation Specialist)',
      timestamp: '2025-01-15T16:20:00Z',
      executionTime: 291,
      inputSummary: 'Create TypeScript code for Slack integration to auto-notify task completions',
      linkedContext: {
        type: 'project',
        name: 'Team Communication Integration',
        id: 'project-comm-integration'
      },
      reasoning: 'Implemented using official Slack Web API with error handling and structured message formatting for optimal team visibility.',
      confidence: 94
    },
    outputMode: 'detailed',
    audienceMode: 'internal',
    formatMode: 'text',
    finalityMode: 'final',
    size: '12 KB',
    quality: 'high',
    userRating: 4,
    tags: ['code', 'integration', 'slack', 'automation', 'typescript'],
    nextSteps: [
      'Add to main codebase',
      'Setup environment variables',
      'Test with staging Slack workspace'
    ]
  }
];

const EmployeeWorkspaceOutput: React.FC = () => {
  const [selectedOutput, setSelectedOutput] = useState<OutputDeliverable | null>(null);
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [showMetadata, setShowMetadata] = useState(false);
  const [outputMode, setOutputMode] = useState<'concise' | 'detailed'>('detailed');
  const [audienceMode, setAudienceMode] = useState<'internal' | 'client-facing'>('internal');
  const [formatMode, setFormatMode] = useState<'text' | 'visual'>('text');
  const [finalityMode, setFinalityMode] = useState<'draft' | 'final'>('final');

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'report': return <FileText className="h-4 w-4" />;
      case 'spreadsheet': return <FileSpreadsheet className="h-4 w-4" />;
      case 'slides': return <Presentation className="h-4 w-4" />;
      case 'code': return <Code className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      case 'image': return <Image className="h-4 w-4" />;
      case 'video': return <Video className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'final': return 'bg-green-100 text-green-700 border-green-200';
      case 'approved': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'pending-review': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'draft': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleCopyOutput = (output: OutputDeliverable) => {
    navigator.clipboard.writeText(output.content);
    // TODO: Show toast notification
  };

  const handleDownload = (output: OutputDeliverable) => {
    const blob = new Blob([output.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${output.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = (output: OutputDeliverable) => {
    // TODO: Implement sharing functionality
    console.log('Sharing output:', output.id);
  };

  const handleRating = (outputId: string, rating: number) => {
    // TODO: Update output rating
    console.log(`Rating output ${outputId}: ${rating} stars`);
  };

  const filteredOutputs = sampleOutputs.filter(output => {
    if (filterType !== 'all' && output.type !== filterType) return false;
    if (filterStatus !== 'all' && output.status !== filterStatus) return false;
    if (filterEmployee !== 'all' && !output.metadata.aiEmployee.includes(filterEmployee)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">AI Employee Outputs</h1>
              <p className="text-gray-600 mt-1">Enterprise-grade deliverables and results from your AI workforce</p>
            </div>
            
            {/* Output Mode Controls */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-600">Mode:</span>
                <InlineDropdown
                  options={[
                    { label: 'Concise', value: 'concise' },
                    { label: 'Detailed', value: 'detailed' }
                  ]}
                  value={outputMode}
                  onChange={(value) => setOutputMode(value as 'concise' | 'detailed')}
                />
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-600">Audience:</span>
                <InlineDropdown
                  options={[
                    { label: 'Internal', value: 'internal' },
                    { label: 'Client-Facing', value: 'client-facing' }
                  ]}
                  value={audienceMode}
                  onChange={(value) => setAudienceMode(value as 'internal' | 'client-facing')}
                />
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-600">Format:</span>
                <InlineDropdown
                  options={[
                    { label: 'Text', value: 'text' },
                    { label: 'Visual Summary', value: 'visual' }
                  ]}
                  value={formatMode}
                  onChange={(value) => setFormatMode(value as 'text' | 'visual')}
                />
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-600">State:</span>
                <InlineDropdown
                  options={[
                    { label: 'Draft', value: 'draft' },
                    { label: 'Final', value: 'final' }
                  ]}
                  value={finalityMode}
                  onChange={(value) => setFinalityMode(value as 'draft' | 'final')}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>
          
          <InlineDropdown
            options={[
              { label: 'All Types', value: 'all' },
              { label: 'Reports', value: 'report' },
              { label: 'Spreadsheets', value: 'spreadsheet' },
              { label: 'Code', value: 'code' },
              { label: 'Emails', value: 'email' },
              { label: 'Presentations', value: 'slides' }
            ]}
            value={filterType}
            onChange={setFilterType}
          />
          
          <InlineDropdown
            options={[
              { label: 'All Status', value: 'all' },
              { label: 'Final', value: 'final' },
              { label: 'Draft', value: 'draft' },
              { label: 'Pending Review', value: 'pending-review' },
              { label: 'Approved', value: 'approved' }
            ]}
            value={filterStatus}
            onChange={setFilterStatus}
          />
          
          <InlineDropdown
            options={[
              { label: 'All Employees', value: 'all' },
              { label: 'Maya (Data Analyst)', value: 'Maya' },
              { label: 'Taylor (Social Media)', value: 'Taylor' },
              { label: 'Jordan (Automation)', value: 'Jordan' }
            ]}
            value={filterEmployee}
            onChange={setFilterEmployee}
          />
          
          <button
            onClick={() => setShowMetadata(!showMetadata)}
            className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
              showMetadata 
                ? 'bg-primary-50 text-primary-700 border-primary-200' 
                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {showMetadata ? 'Hide' : 'Show'} Metadata
          </button>
        </div>

        {/* Output Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredOutputs.map((output) => (
            <div key={output.id} className="bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
              {/* Output Header */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(output.type)}
                    <h3 className="font-semibold text-gray-900 line-clamp-2">{output.title}</h3>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {output.isBookmarked && (
                      <Bookmark className="h-4 w-4 text-yellow-500 fill-current" />
                    )}
                    <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                {/* Status and Priority */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(output.status)}`}>
                    {output.status.replace('-', ' ')}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(output.priority)}`}>
                    {output.priority} priority
                  </span>
                </div>
                
                {/* Metadata Preview */}
                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <User className="h-3 w-3" />
                    <span>{output.metadata.aiEmployee}</span>
                    <span>•</span>
                    <span>{new Date(output.metadata.timestamp).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Target className="h-3 w-3" />
                    <span className="truncate">{output.metadata.inputSummary}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Database className="h-3 w-3" />
                    <span>{output.metadata.linkedContext.name}</span>
                    <span className="text-gray-400">({output.metadata.linkedContext.type})</span>
                  </div>
                </div>
              </div>
              
              {/* Content Preview */}
              <div className="p-4">
                <div className="bg-gray-50 rounded-md p-3 mb-4">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap line-clamp-4 font-mono">
                    {outputMode === 'concise' 
                      ? output.content.substring(0, 200) + '...'
                      : output.content.substring(0, 300) + '...'
                    }
                  </pre>
                </div>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {output.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs">
                      {tag}
                    </span>
                  ))}
                  {output.tags.length > 3 && (
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
                      +{output.tags.length - 3} more
                    </span>
                  )}
                </div>
                
                {/* Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyOutput(output)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                      title="Copy to clipboard"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDownload(output)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleShare(output)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                      title="Share"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => setSelectedOutput(output)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                      title="View full output"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                  
                  {/* Quality Indicators */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-gray-500">
                        {output.metadata.confidence}%
                      </span>
                      <div className={`w-2 h-2 rounded-full ${
                        output.metadata.confidence >= 90 ? 'bg-green-400' :
                        output.metadata.confidence >= 75 ? 'bg-yellow-400' :
                        'bg-red-400'
                      }`} />
                    </div>
                    
                    {output.userRating && (
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-400 fill-current" />
                        <span className="text-xs text-gray-600">{output.userRating}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Extended Metadata */}
              {showMetadata && (
                <div className="border-t border-gray-100 p-4 bg-gray-50">
                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="font-medium text-gray-700">Requestor:</span>
                      <span className="ml-2 text-gray-600">{output.metadata.requestor}</span>
                    </div>
                    
                    <div>
                      <span className="font-medium text-gray-700">Execution Time:</span>
                      <span className="ml-2 text-gray-600">{output.metadata.executionTime}ms</span>
                    </div>
                    
                    <div>
                      <span className="font-medium text-gray-700">File Size:</span>
                      <span className="ml-2 text-gray-600">{output.size}</span>
                    </div>
                    
                    {output.metadata.reasoning && (
                      <div>
                        <span className="font-medium text-gray-700">AI Reasoning:</span>
                        <p className="mt-1 text-gray-600 leading-relaxed">{output.metadata.reasoning}</p>
                      </div>
                    )}
                    
                    {output.nextSteps && output.nextSteps.length > 0 && (
                      <div>
                        <span className="font-medium text-gray-700">Next Steps:</span>
                        <ul className="mt-1 space-y-1">
                          {output.nextSteps.map((step, index) => (
                            <li key={index} className="flex items-center gap-2 text-gray-600">
                              <ArrowUpRight className="h-3 w-3 flex-shrink-0" />
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Full Output Modal */}
      {selectedOutput && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{selectedOutput.title}</h2>
                <p className="text-sm text-gray-600 mt-1">Generated by {selectedOutput.metadata.aiEmployee}</p>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyOutput(selectedOutput)}
                  className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Copy
                </button>
                <button
                  onClick={() => handleDownload(selectedOutput)}
                  className="px-3 py-1.5 text-sm bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                >
                  Download
                </button>
                <button
                  onClick={() => setSelectedOutput(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-md"
                >
                  ✕
                </button>
              </div>
            </div>
            
            {/* Modal Content */}
            <div className="overflow-y-auto max-h-[70vh] p-6">
              <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-mono">
                {selectedOutput.content}
              </pre>
              
              {/* Next Steps */}
              {selectedOutput.nextSteps && selectedOutput.nextSteps.length > 0 && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Recommended Next Steps:</h4>
                  <ul className="space-y-2">
                    {selectedOutput.nextSteps.map((step, index) => (
                      <li key={index} className="flex items-center gap-2 text-blue-800">
                        <CheckCircle className="h-4 w-4 flex-shrink-0" />
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {/* Rating Section */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Rate this output:</h4>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => handleRating(selectedOutput.id, rating)}
                      className={`p-1 rounded transition-colors ${
                        selectedOutput.userRating && rating <= selectedOutput.userRating
                          ? 'text-yellow-400'
                          : 'text-gray-300 hover:text-yellow-400'
                      }`}
                    >
                      <Star className="h-5 w-5 fill-current" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeWorkspaceOutput;
