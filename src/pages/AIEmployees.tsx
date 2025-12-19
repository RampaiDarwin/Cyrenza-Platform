import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  CheckCircle,
  XCircle,
  PauseCircle,
  Play,
  Copy,
  X,
  Download,
  Eye,
  Clock,
  Plus
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '../components/ui/dotted-dialog';
import { useTaskManagement } from '@/store/taskManagement';
import { useOutputManagement } from '@/store/outputManagement';
import { AIEmployeeSidebar, SidebarBody, AIEmployeeSidebarContent } from '@/components/ai-employee/AIEmployeeSidebar';
import EnhancedChatInterface from '@/components/ai-employee/EnhancedChatInterface';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import CompactTaskManagement from '@/components/ai-employee/CompactTaskManagement';
import { Analytics } from '@/components/ai-employee/Analytics';
import FilesDocuments from '@/components/ai-employee/FilesDocuments';
import Connections from '@/components/connections/Connections';
import OutputResultsPanel from '@/components/ai-employee/OutputResultsPanel';
import DedicatedOutputsSection from '@/components/ai-employee/DedicatedOutputsSection';
import { CreateTaskModal } from '@/components/ui/CreateTaskModal';
import { getEmployeeById } from '@/utils/aiEmployees';

// Task data and types - matching the Tasks component
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed' | 'paused';
  priority: 'low' | 'medium' | 'high';
  category: 'data-processing' | 'content-creation' | 'integration' | 'analysis' | 'automation' | 'marketing' | 'research' | 'financial';
  toolsUsed: string[];
  estimatedTime: string;
  completedTime?: string;
  createdAt: string;
  dueDate?: string;
  assignedEmployeeId?: string;
}

const recentTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Q1 2025 SaaS Market Competitive Analysis',
    description: 'Comprehensive analysis of AI automation competitors, pricing strategies, market positioning, and opportunity gaps for Cyrenza Platform expansion',
    status: 'completed',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['market-intelligence', 'competitor-analysis', 'data-visualization'],
    estimatedTime: '4 hours',
    completedTime: '3.8 hours',
    createdAt: '2025-08-08',
    dueDate: '2025-08-09',
    assignedEmployeeId: 'cy-strategic-market-analyst'
  },
  {
    id: 'sales-forecast-h2',
    title: 'H2 2025 Revenue Forecasting & Pipeline Analysis',
    description: 'Advanced sales forecasting model with predictive analytics, territory optimization, and quota recommendations based on current pipeline data',
    status: 'in-progress',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['salesforce', 'predictive-analytics', 'financial-modeling'],
    estimatedTime: '5 hours',
    createdAt: '2025-08-07',
    dueDate: '2025-08-12',
    assignedEmployeeId: 'cy-revenue-operations-specialist'
  },
  {
    id: 'customer-health-analysis',
    title: 'Enterprise Customer Health Score & Churn Prevention',
    description: 'ML-powered customer health analysis identifying at-risk accounts, expansion opportunities, and automated intervention recommendations',
    status: 'completed',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['customer-data-platform', 'machine-learning', 'risk-analytics'],
    estimatedTime: '3 hours',
    completedTime: '2.9 hours',
    createdAt: '2025-08-06',
    dueDate: '2025-08-07',
    assignedEmployeeId: 'cy-customer-success-intelligence'
  },
  {
    id: 'product-roadmap-q4',
    title: 'AI Platform Feature Prioritization & Roadmap',
    description: 'Data-driven product roadmap analysis combining user feedback, usage analytics, and market demand to prioritize Q4 feature development',
    status: 'not-started',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['user-analytics', 'feedback-analysis', 'market-research'],
    estimatedTime: '6 hours',
    createdAt: '2025-08-09',
    dueDate: '2025-08-12',
    assignedEmployeeId: 'cy-product-strategy-analyst'
  },
  {
    id: 'compliance-audit-soc2',
    title: 'SOC 2 Type II Compliance Gap Analysis',
    description: 'Comprehensive security and compliance audit identifying gaps, remediation plans, and implementation timeline for SOC 2 Type II certification',
    status: 'in-progress',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['security-scanning', 'compliance-frameworks', 'risk-assessment'],
    estimatedTime: '8 hours',
    createdAt: '2025-08-05',
    dueDate: '2025-08-15',
    assignedEmployeeId: 'cy-compliance-security-auditor'
  },
  {
    id: 'hr-talent-acquisition',
    title: 'Senior Engineering Talent Acquisition Strategy',
    description: 'Comprehensive hiring strategy for scaling engineering team including sourcing channels, compensation benchmarks, and interview process optimization',
    status: 'completed',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['job-market-analysis', 'compensation-data', 'recruiting-platforms'],
    estimatedTime: '4 hours',
    completedTime: '4.2 hours',
    createdAt: '2025-08-04',
    dueDate: '2025-08-05',
    assignedEmployeeId: 'cy-talent-acquisition-specialist'
  },
  {
    id: 'marketing-campaign-roi',
    title: 'Omnichannel Marketing Campaign Performance Analysis',
    description: 'Cross-platform marketing attribution analysis with ROI optimization recommendations and budget reallocation strategy for Q4 campaigns',
    status: 'completed',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['google-analytics', 'attribution-modeling', 'marketing-mix'],
    estimatedTime: '3 hours',
    completedTime: '2.7 hours',
    createdAt: '2025-08-03',
    dueDate: '2025-08-04',
    assignedEmployeeId: 'cy-marketing-performance-analyst'
  },
  {
    id: 'task-8',
    title: 'Customer Data Migration',
    description: 'Migrate customer data from legacy CRM to new Salesforce instance with validation',
    status: 'paused',
    priority: 'high',
    category: 'data-processing',
    toolsUsed: ['salesforce', 'mysql', 'python', 'data-validation'],
    estimatedTime: '8 hours',
    createdAt: '2025-07-26',
    dueDate: '2025-08-02',
    assignedEmployeeId: 'cy-data-analyst'
  },
  {
    id: 'task-9',
    title: 'Competitor Analysis Dashboard',
    description: 'Create automated dashboard tracking competitor pricing, features, and market positioning',
    status: 'in-progress',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['web-scraping', 'tableau', 'power-bi', 'python'],
    estimatedTime: '6 hours',
    createdAt: '2025-07-29',
    dueDate: '2025-08-01',
    assignedEmployeeId: 'cy-innovations'
  },
  {
    id: 'task-10',
    title: 'Employee Onboarding Automation',
    description: 'Automate new employee onboarding process including account setup and documentation',
    status: 'not-started',
    priority: 'low',
    category: 'automation',
    toolsUsed: ['slack', 'google-workspace', 'notion', 'zapier'],
    estimatedTime: '5 hours',
    createdAt: '2025-07-30',
    dueDate: '2025-08-05',
    assignedEmployeeId: 'cy-strategic-analyst'
  },
  {
    id: 'task-11',
    title: 'API Documentation Generation',
    description: 'Generate comprehensive API documentation from codebase and create interactive examples',
    status: 'completed',
    priority: 'medium',
    category: 'content-creation',
    toolsUsed: ['swagger', 'postman', 'markdown', 'github'],
    estimatedTime: '3 hours',
    completedTime: '2.5 hours',
    createdAt: '2025-07-25',
    dueDate: '2025-07-27',
    assignedEmployeeId: 'cy-data-analyst'
  },
  {
    id: 'task-12',
    title: 'Inventory Management Optimization',
    description: 'Analyze inventory levels and create automated reorder point calculations',
    status: 'in-progress',
    priority: 'high',
    category: 'automation',
    toolsUsed: ['excel', 'python', 'warehouse-api', 'machine-learning'],
    estimatedTime: '7 hours',
    createdAt: '2025-07-28',
    dueDate: '2025-08-03',
    assignedEmployeeId: 'cy-data-analyst'
  },
  {
    id: 'task-13',
    title: 'Customer Feedback Sentiment Analysis',
    description: 'Analyze customer reviews and feedback to identify satisfaction trends and improvement areas',
    status: 'completed',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['natural-language-processing', 'python', 'survey-data', 'sentiment-analysis'],
    estimatedTime: '4 hours',
    completedTime: '4 hours',
    createdAt: '2025-07-21',
    dueDate: '2025-07-23',
    assignedEmployeeId: 'cy-marketing-specialist'
  },
  {
    id: 'task-14',
    title: 'Financial Forecasting Model',
    description: 'Build predictive model for quarterly revenue forecasting based on historical data',
    status: 'failed',
    priority: 'high',
    category: 'financial',
    toolsUsed: ['python', 'machine-learning', 'financial-data', 'tableau'],
    estimatedTime: '10 hours',
    createdAt: '2025-07-20',
    dueDate: '2025-07-25',
    assignedEmployeeId: 'cy-innovations'
  },
  {
    id: 'task-15',
    title: 'Lead Generation Campaign',
    description: 'Create and execute automated lead generation campaign with personalized outreach',
    status: 'in-progress',
    priority: 'high',
    category: 'marketing',
    toolsUsed: ['linkedin-api', 'email-automation', 'crm', 'personalization'],
    estimatedTime: '6 hours',
    createdAt: '2025-07-29',
    dueDate: '2025-08-02',
    assignedEmployeeId: 'cy-strategic-analyst'
  },
  {
    id: 'task-16',
    title: 'Database Performance Optimization',
    description: 'Analyze and optimize database queries to improve application response time',
    status: 'not-started',
    priority: 'medium',
    category: 'data-processing',
    toolsUsed: ['postgresql', 'query-optimization', 'monitoring', 'indexing'],
    estimatedTime: '5 hours',
    createdAt: '2025-07-30',
    dueDate: '2025-08-04',
    assignedEmployeeId: 'cy-data-analyst'
  },
  {
    id: 'task-17',
    title: 'Market Research Report',
    description: 'Comprehensive market analysis for new product launch including competitor landscape',
    status: 'paused',
    priority: 'medium',
    category: 'research',
    toolsUsed: ['survey-tools', 'data-analysis', 'market-research', 'reporting'],
    estimatedTime: '8 hours',
    createdAt: '2025-07-27',
    dueDate: '2025-08-01',
    assignedEmployeeId: 'cy-innovations'
  },
  {
    id: 'task-18',
    title: 'Content Personalization Engine',
    description: 'Develop AI-powered content recommendation system for website visitors',
    status: 'in-progress',
    priority: 'low',
    category: 'automation',
    toolsUsed: ['machine-learning', 'user-analytics', 'content-api', 'personalization'],
    estimatedTime: '12 hours',
    createdAt: '2025-07-26',
    dueDate: '2025-08-05',
    assignedEmployeeId: 'cy-marketing-specialist'
  },
  {
    id: 'task-19',
    title: 'Expense Report Automation',
    description: 'Automate expense report processing and approval workflow with receipt scanning',
    status: 'completed',
    priority: 'medium',
    category: 'financial',
    toolsUsed: ['ocr', 'workflow-automation', 'expense-software', 'approval-system'],
    estimatedTime: '4 hours',
    completedTime: '3.5 hours',
    createdAt: '2025-07-24',
    dueDate: '2025-07-26',
    assignedEmployeeId: 'cy-data-analyst'
  },
  {
    id: 'task-20',
    title: 'SEO Optimization Audit',
    description: 'Comprehensive SEO audit of website with actionable improvement recommendations',
    status: 'not-started',
    priority: 'medium',
    category: 'marketing',
    toolsUsed: ['seo-tools', 'google-analytics', 'keyword-research', 'site-audit'],
    estimatedTime: '6 hours',
    createdAt: '2025-07-30',
    dueDate: '2025-08-03',
    assignedEmployeeId: 'cy-strategic-analyst'
  }
];

// Rich text formatting function for AI Employee output content
const formatAIEmployeeOutputContent = (text: string): string => {
  let formattedText = text;
  
  // Format financial figures and percentages
  formattedText = formattedText.replace(/\$[\d,]+\.?\d*[KMB]?/g, '<mark>$&</mark>');
  formattedText = formattedText.replace(/\d+\.?\d*%/g, '<mark>$&</mark>');
  
  // Format metrics and measurements
  formattedText = formattedText.replace(/\d+\.?\d*\s*(million|billion|thousand|days|hours|years|months)/gi, '<mark>$&</mark>');
  
  // Format important business terms
  formattedText = formattedText.replace(/\b(portfolio|compliance|analysis|risk|revenue|profit|growth|efficiency|optimization|strategy|implementation)\b/gi, '<strong>$&</strong>');
  
  // Format legal and compliance terms
  formattedText = formattedText.replace(/\b(SOX 404|regulatory|contract|agreement|clause|terms|conditions|liability|indemnity)\b/gi, '<strong>$&</strong>');
  
  // Format technical terms and methodologies
  formattedText = formattedText.replace(/\b(AI-powered|automated|machine learning|predictive|analytics|algorithm|modeling|framework|methodology)\b/gi, '<em>$&</em>');
  
  // Format process descriptions and qualifications
  formattedText = formattedText.replace(/\b(real-time|straight-through|end-to-end|best practices|quality assurance|performance monitoring)\b/gi, '<u>$&</u>');
  
  // Format comparative terms
  formattedText = formattedText.replace(/\b(outperforming|exceeding|above average|benchmark|industry standard|compared to|versus)\b/gi, '<u>$&</u>');
  
  // Handle line breaks for better readability
  formattedText = formattedText.replace(/\n/g, '<br/>');
  
  return formattedText;
};

export const AIEmployees: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { processUserMessage, isProcessing, tasks } = useTaskManagement();
  const { outputs, initializeDemoData } = useOutputManagement();
  const [activeTab, setActiveTab] = useState('tasks');
  const [selectedOutput, setSelectedOutput] = useState<any>(null);
  const [isOutputModalOpen, setIsOutputModalOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [hasTaskBeenCreated, setHasTaskBeenCreated] = useState(false);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  
  // Recent Tasks Modal State
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

    // Handle initial employee selection from URL parameter
  useEffect(() => {
    const employeeParam = searchParams.get('employee');
    const taskIdParam = searchParams.get('taskId');
    const taskTitleParam = searchParams.get('taskTitle');
    const isRerunParam = searchParams.get('rerun') === 'true';
    const viewParam = searchParams.get('view');
    
    if (employeeParam) {
      const employee = getEmployeeById(employeeParam);
      if (employee) {
        console.log(`Working with ${employee.name}`);
      }
    }
    
    // Handle direct task execution from URL
    if (taskIdParam && taskTitleParam) {
      const decodedTitle = decodeURIComponent(taskTitleParam);
      console.log(`${isRerunParam ? 'Rerunning' : 'Running'} task: ${decodedTitle}`);
      
      // If view=task-execution, switch to task execution view for rerun scenarios
      if (viewParam === 'task-execution') {
        setActiveTab('task-execution');
      } else {
        // Switch to tasks tab to show execution
        setActiveTab('tasks');
      }
      
      setHasTaskBeenCreated(true);
      
      // TaskViewPanel will handle the execution automatically via URL parameters
    }
  }, [searchParams]);

  // Show all tasks instead of filtering by employee
  const filteredRecentTasks = recentTasks;

  // Initialize demo data on component mount
  useEffect(() => {
    initializeDemoData();
  }, [initializeDemoData]);

  // Handle task execution (run/rerun) with proper logic
  const handleTaskExecution = async (task: Task, isRerun: boolean = false) => {
    console.log(`${isRerun ? 'Rerunning' : 'Running'} task:`, task.id, '-', task.title);
    
    // Navigate to task management with proper parameters for execution
    navigate(`/task-management?taskId=${task.id}&action=${isRerun ? 'rerun' : 'run'}`);
  };

  // Handle viewing task details in modal
  const handleViewTaskDetails = (task: Task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  // Update the task creation flag when tasks are created
  useEffect(() => {
    if (tasks.length > 0 && !hasTaskBeenCreated) {
      setHasTaskBeenCreated(true);
      // Only auto-switch if we're still on the welcome screen (tasks tab with no tasks)
      if (activeTab === 'tasks') {
        setActiveTab('tasks'); // Stay on tasks tab which now shows TaskViewPanel
      }
    }
  }, [tasks.length, hasTaskBeenCreated]);

  const handleSendMessage = async (message: string) => {
    try {
      await processUserMessage(message);
    } catch (error) {
      console.error("Error processing message:", error);
    }
  };

  const handleCreateTask = async (taskData: any) => {
    console.log('Creating task via modal:', taskData);
    // Switch to task execution view to show the TaskViewPanel for new task
    setActiveTab('task-execution');
    setActiveTab('tasks');
    setShowCreateTaskModal(false);
    try {
      // Format the task data into a message for the AI employee
      const message = `Create a new task: ${taskData.title}. ${taskData.description ? `Description: ${taskData.description}` : ''}`;
      await processUserMessage(message);
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    console.log(`Switched to ${tab} tab`);
    // TODO: Implement tab-specific logic
  };

  // Output System handlers
  const handleExportOutput = (outputId: string) => {
    const output = outputs.find(o => o.id === outputId);
    if (output) {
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
    const output = outputs.find(o => o.id === outputId);
    if (output && navigator.share) {
      // Use Web Share API if available (mobile/modern browsers)
      navigator.share({
        title: output.title,
        text: output.summary,
        url: window.location.href + `?output=${outputId}`
      }).catch(err => console.log('Error sharing:', err));
    } else if (output) {
      // Fallback: Copy shareable link to clipboard
      const shareableContent = `${output.title}\n\n${output.summary}\n\nGenerated by: AI Assistant\nConfidence: ${output.metadata.confidence}%\n\n${output.content.substring(0, 200)}${output.content.length > 200 ? '...' : ''}`;
      navigator.clipboard.writeText(shareableContent).then(() => {
        alert('Output details copied to clipboard! You can now paste and share.');
      }).catch(err => {
        console.error('Failed to copy:', err);
        alert('Failed to copy to clipboard');
      });
    }
  };

  const handleRateOutput = (outputId: string, rating: number) => {
    console.log(`Rating output ${outputId}: ${rating} stars`);
    // TODO: Update output rating in backend
  };

  const handleViewFullOutput = (output: any) => {
    setSelectedOutput(output);
    setIsOutputModalOpen(true);
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-3 w-3 text-green-500" />;
      case 'in-progress':
        return <Clock className="h-3 w-3 text-blue-500" />;
      case 'failed':
        return <XCircle className="h-3 w-3 text-red-500" />;
      case 'paused':
        return <PauseCircle className="h-3 w-3 text-yellow-500" />;
      default:
        return <Clock className="h-3 w-3 text-gray-400" />;
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'in-progress':
        return 'bg-card text-primary border-border';
      case 'failed':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'paused':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="h-screen flex bg-white">
      {/* Sidebar */}
      <AIEmployeeSidebar>
        <SidebarBody>
          <AIEmployeeSidebarContent
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />
        </SidebarBody>
      </AIEmployeeSidebar>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative bg-white">
        {/* Hidden page title for SEO */}
        <h1 className="sr-only">AI Employees Dashboard</h1>
        
        {/* Header - Mobile Responsive */}
        <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">
          <div className="flex items-center">
            <h2 className="text-lg font-semibold text-gray-900 hidden sm:block">AI Employees</h2>
          </div>
          
          {/* Right section - Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCreateTaskModal(true)}
              className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Create Task</span>
            </button>
            <button
              onClick={() => navigate(`/task-management`)}
              className="hidden sm:flex items-center px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Task Dashboard
            </button>
            <div className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
              <span className="hidden sm:inline">Available</span>
            </div>
            <div className="hidden md:block text-xs text-gray-500">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>
        
        {/* Welcome/Chat state - show when on tasks tab (not task-execution) */}
        {activeTab === 'tasks' ? (
          <div className="flex-1 overflow-y-auto bg-white">
            <div className="min-h-full flex items-start justify-center py-4 sm:py-8 bg-white">
              <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 bg-white">
                <div className="text-center mb-6 sm:mb-8">
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-4">
                    AI Employee Workspace
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8">
                    Assign tasks to your AI employees. Type your request below to begin.
                  </p>
                </div>
                <div className="max-w-3xl mx-auto">
                  <EnhancedChatInterface 
                    onSendMessage={handleSendMessage}
                    disabled={isProcessing}
                    placeholder={isProcessing ? "AI is processing your request..." : "What can I help you with today?"}
                  />
                </div>
              
              {/* Recent Tasks Section - More Compact design */}
              {filteredRecentTasks.length > 0 ? (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Recent Tasks</h3>
                      <p className="text-sm text-gray-600">Continue working on previous tasks or start fresh</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('task-list')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      View all {filteredRecentTasks.length} tasks
                    </button>
                  </div>
                  
                  {/* More Compact Recent Task Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {filteredRecentTasks.slice(0, 8).map((task) => (
                      <div
                        key={task.id}
                        className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-sm transition-all duration-200 cursor-pointer group"
                        onClick={() => handleViewTaskDetails(task)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            {getStatusIcon(task.status)}
                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium border ${getStatusColor(task.status)}`}>
                              {task.status.replace('-', ' ')}
                            </span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTaskExecution(task, task.status === 'completed' || task.status === 'failed');
                            }}
                            className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors opacity-0 group-hover:opacity-100"
                            title={task.status === 'completed' || task.status === 'failed' ? "Re-run task" : "Run task"}
                          >
                            <Play className="h-3 w-3" />
                          </button>
                        </div>
                        
                        <h4 className="text-sm font-medium text-gray-900 mb-1 line-clamp-1">
                          {task.title}
                        </h4>
                        
                        <p className="text-xs text-gray-600 line-clamp-1 mb-2">
                          {task.description}
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{task.estimatedTime}</span>
                          <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                            task.priority === 'high' ? 'bg-red-100 text-red-700' :
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Task Results Preview - New Addition */}
                  {filteredRecentTasks.filter(t => t.status === 'completed').length > 0 && (
                    <div className="mt-6">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">Recent Results</h3>
                          <p className="text-sm text-gray-600">Latest completed task outputs</p>
                        </div>
                        <span className="text-sm text-gray-500">
                          {filteredRecentTasks.filter(t => t.status === 'completed').length} completed
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {filteredRecentTasks
                          .filter(task => task.status === 'completed')
                          .slice(0, 4)
                          .map((task) => (
                            <div key={`result-${task.id}`} className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 hover:shadow-sm transition-all duration-200">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                                  <CheckCircle className="h-3 w-3 text-green-600" />
                                </div>
                                <div className="flex-1">
                                  <h4 className="text-sm font-medium text-gray-900 line-clamp-1">
                                    {task.title}
                                  </h4>
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-xs text-gray-600">
                                <span>Completed {task.completedTime || task.estimatedTime}</span>
                                <button className="text-blue-600 hover:text-blue-800 font-medium">
                                  View Result
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
              </div>
            </div>
          </div>
        ) : activeTab === 'task-execution' ? (
          <div className="flex-1 overflow-y-auto bg-gray-50">
            <div className="min-h-full flex items-start justify-center py-6">
              <div className="w-full max-w-5xl mx-auto px-6">
                <TaskViewPanel />
              </div>
            </div>
          </div>
        ) : activeTab === 'task-list' ? (
          <div className="flex-1 overflow-hidden bg-gray-50 p-4">
            <div className="h-full bg-white rounded-lg border border-gray-200 p-4">
              <CompactTaskManagement />
            </div>
          </div>
        ) : activeTab === 'files' ? (
          <div className="flex-1 overflow-hidden bg-gray-50 p-6">
            <div className="h-full bg-white rounded-lg border border-gray-200 overflow-hidden">
              <FilesDocuments isActive={true} />
            </div>
          </div>
        ) : activeTab === 'connections' ? (
          <div className="flex-1 overflow-hidden bg-gray-50 p-6">
            <div className="h-full bg-white rounded-lg border border-gray-200 overflow-hidden">
              <Connections />
            </div>
          </div>
        ) : activeTab === 'outputs' ? (
          <div className="flex-1 overflow-hidden bg-gray-50 p-6">
            <div className="h-full bg-white rounded-lg border border-gray-200 overflow-hidden">
              <OutputResultsPanel
                outputs={outputs}
                onExport={handleExportOutput}
                onShare={handleShareOutput}
                onRate={handleRateOutput}
                onViewFull={handleViewFullOutput}
                compact={false}
              />
            </div>
          </div>
        ) : activeTab === 'analytics' ? (
          <div className="flex-1 overflow-hidden">
            <Analytics />
          </div>
        ) : activeTab === 'dedicated-outputs' ? (
          <div className="flex-1 overflow-hidden bg-gray-50 p-6">
            <div className="h-full bg-white rounded-lg border border-gray-200 overflow-hidden">
              <DedicatedOutputsSection />
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden">
            <div className="p-6">
              <h2 className="heading-quaternary text-gray-900">
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </h2>
              <p className="text-caption text-gray-600 mt-2">This section is coming soon...</p>
            </div>
          </div>
        )}
      </div>

      {/* Output Full View Modal */}
      {isOutputModalOpen && selectedOutput && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {/* Use the same icon logic from OutputResultsPanel */}
                  {selectedOutput.type === 'pdf' && (
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg" 
                      alt="PDF"
                      className="w-6 h-6"
                    />
                  )}
                  {selectedOutput.type === 'xlsx' && (
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/3/34/Microsoft_Office_Excel_%282019%E2%80%93present%29.svg" 
                      alt="Excel"
                      className="w-6 h-6"
                    />
                  )}
                  {selectedOutput.type === 'docx' && (
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/f/fd/Microsoft_Office_Word_%282019%E2%80%93present%29.svg" 
                      alt="Word"
                      className="w-6 h-6"
                    />
                  )}
                  {selectedOutput.type === 'pptx' && (
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/0/0d/Microsoft_Office_PowerPoint_%282019%E2%80%93present%29.svg" 
                      alt="PowerPoint"
                      className="w-6 h-6"
                    />
                  )}
                  {selectedOutput.type === 'email' && (
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/d/df/Microsoft_Office_Outlook_%282018%E2%80%93present%29.svg" 
                      alt="Outlook"
                      className="w-6 h-6"
                    />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{selectedOutput.title}</h2>
                  <p className="text-sm text-gray-600">{selectedOutput.summary}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const blob = new Blob([selectedOutput.content], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${selectedOutput.title.replace(/\s+/g, '_')}.txt`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/80 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Export
                </button>
                
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    navigator.clipboard.writeText(selectedOutput.content).then(() => {
                      setCopySuccess(true);
                      setTimeout(() => setCopySuccess(false), 3000);
                    }).catch(err => {
                      console.error('Failed to copy:', err);
                      alert('Failed to copy to clipboard');
                    });
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </button>
                
                <button
                  onClick={() => setIsOutputModalOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              {/* Metadata */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div>
                  <span className="text-xs font-medium text-gray-700">AI Employee</span>
                  <p className="text-sm text-gray-900 mt-1">{selectedOutput.metadata.aiEmployee}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-700">Created</span>
                  <p className="text-sm text-gray-900 mt-1">
                    {new Date(selectedOutput.metadata.timestamp).toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-700">Confidence</span>
                  <p className="text-sm text-gray-900 mt-1">{selectedOutput.metadata.confidence}%</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-700">Size</span>
                  <p className="text-sm text-gray-900 mt-1">{selectedOutput.size}</p>
                </div>
              </div>
              
              {/* Content */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Full Content</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div 
                    className="text-sm text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ 
                      __html: formatAIEmployeeOutputContent(selectedOutput.content) 
                    }}
                  />
                </div>
              </div>
              
              {/* Next Steps */}
              {selectedOutput.nextSteps && selectedOutput.nextSteps.length > 0 && (
                <div className="mt-6 bg-muted border border-border rounded-lg p-4">
                  <h3 className="text-sm font-medium text-foreground mb-3">Recommended Next Steps</h3>
                  <ul className="space-y-2">
                    {selectedOutput.nextSteps.map((step: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Task Details Modal */}
      <Dialog open={isTaskModalOpen} onOpenChange={setIsTaskModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                {selectedTask && getStatusIcon(selectedTask.status)}
                <span className={`px-2 py-1 rounded text-sm font-medium border ${selectedTask && getStatusColor(selectedTask.status)}`}>
                  {selectedTask?.status.replace('-', ' ')}
                </span>
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900">{selectedTask?.title}</h2>
                <p className="text-sm text-gray-600">{selectedTask?.category}</p>
              </div>
            </DialogTitle>
          </DialogHeader>
          
          {/* Modal Body */}
          <div className="overflow-y-auto max-h-[calc(80vh-120px)] space-y-4">
            {/* Task Metadata - Compact Grid */}
            <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg text-sm">
              <div>
                <span className="text-xs font-medium text-gray-700">Priority</span>
                <p className={`font-medium ${
                  selectedTask?.priority === 'high' ? 'text-red-600' :
                  selectedTask?.priority === 'medium' ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {selectedTask?.priority ? selectedTask.priority.charAt(0).toUpperCase() + selectedTask.priority.slice(1) : ''}
                </p>
              </div>
              <div>
                <span className="text-xs font-medium text-gray-700">Estimated Time</span>
                <p className="text-gray-900">{selectedTask?.estimatedTime}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-gray-700">Created</span>
                <p className="text-gray-900">
                  {selectedTask && new Date(selectedTask.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <span className="text-xs font-medium text-gray-700">Due Date</span>
                <p className="text-gray-900">
                  {selectedTask?.dueDate ? new Date(selectedTask.dueDate).toLocaleDateString() : 'No due date'}
                </p>
              </div>
            </div>
            
            {/* Task Description */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-2">Description</h3>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-sm text-gray-700">{selectedTask?.description}</p>
              </div>
            </div>
            
            {/* Tools Used - Compact */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-2">Tools & Technologies</h3>
              <div className="flex flex-wrap gap-1">
                {selectedTask?.toolsUsed.map((tool, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full"
                  >
                    {tool.replace('-', ' ')}
                  </span>
                ))}
              </div>
            </div>
            
            {/* Assigned AI Employee */}
            {selectedTask?.assignedEmployeeId && (
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">Assigned AI Employee</h3>
                <div className="bg-white border border-gray-200 rounded-lg p-3">
                  <p className="text-sm text-gray-700 font-medium">
                    {selectedTask.assignedEmployeeId.replace(/^cy-/, 'Cy ').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </p>
                </div>
              </div>
            )}
            
            {/* Completion Time (if completed) */}
            {selectedTask?.completedTime && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <h3 className="text-sm font-medium text-green-900 mb-1">Task Completed</h3>
                <p className="text-sm text-green-700">
                  Completed in {selectedTask.completedTime} (estimated: {selectedTask.estimatedTime})
                </p>
              </div>
            )}
          </div>
          
          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200">
            <button
              onClick={() => setIsTaskModalOpen(false)}
              className="px-3 py-1.5 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                if (selectedTask) {
                  handleTaskExecution(selectedTask, selectedTask.status === 'completed' || selectedTask.status === 'failed');
                  setIsTaskModalOpen(false);
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Play className="h-4 w-4" />
              {selectedTask?.status === 'completed' || selectedTask?.status === 'failed' ? 'Re-run' : 'Run'} Task
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={showCreateTaskModal}
        onClose={() => setShowCreateTaskModal(false)}
        onCreateTask={handleCreateTask}
      />
      
      {/* Copy Success Toast */}
      {copySuccess && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-green-500 text-white px-4 py-2 shadow-lg">
          <CheckCircle className="h-4 w-4" />
          <span className="text-sm font-medium">Copied to clipboard!</span>
        </div>
      )}
    </div>
  );
};
