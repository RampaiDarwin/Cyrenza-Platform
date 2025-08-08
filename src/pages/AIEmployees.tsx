import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { useTaskManagement } from '../store/taskManagement';
import { useOutputManagement } from '../store/outputManagement';
import { AIEmployeeSidebar, SidebarBody, AIEmployeeSidebarContent } from '../components/ai-employee/AIEmployeeSidebar';
import AIChatBar from '../components/ai-employee/AIChatBar';
import TaskViewPanel from '../components/ai-employee/TaskViewPanel';
import CompactTaskManagement from '../components/ai-employee/CompactTaskManagement';
import FilesDocuments from '../components/ai-employee/FilesDocuments';
import Connections from '../components/connections/Connections';
import OutputResultsPanel from '../components/ai-employee/OutputResultsPanel';
import DedicatedOutputsSection from '../components/ai-employee/DedicatedOutputsSection';
import { CreateTaskModal } from '../components/ui/CreateTaskModal';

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
    title: 'Sync Notion Database with Airtable',
    description: 'Automatically synchronize project data between Notion workspace and Airtable base',
    status: 'completed',
    priority: 'high',
    category: 'integration',
    toolsUsed: ['notion', 'airtable', 'python'],
    estimatedTime: '2 hours',
    completedTime: '1.5 hours',
    createdAt: '2025-07-26',
    dueDate: '2025-07-28',
    assignedEmployeeId: 'cy-data-analyst'
  },
  {
    id: 'task-2',
    title: 'Generate Weekly Team Report',
    description: 'Compile and analyze team productivity metrics from multiple sources',
    status: 'in-progress',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['github', 'slack', 'notion'],
    estimatedTime: '3 hours',
    createdAt: '2025-07-27',
    dueDate: '2025-07-29',
    assignedEmployeeId: 'cy-data-analyst'
  },
  {
    id: 'task-3',
    title: 'Customer Support Ticket Analysis',
    description: 'Analyze support tickets and categorize them by type and urgency',
    status: 'failed',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['discord', 'airtable'],
    estimatedTime: '2.5 hours',
    createdAt: '2025-07-25',
    dueDate: '2025-07-27',
    assignedEmployeeId: 'cy-marketing-specialist'
  },
  {
    id: 'task-4',
    title: 'Create Marketing Campaign Analysis',
    description: 'Analyze marketing campaign performance and provide optimization recommendations',
    status: 'completed',
    priority: 'medium',
    category: 'marketing',
    toolsUsed: ['google-analytics', 'hubspot', 'tableau'],
    estimatedTime: '4 hours',
    completedTime: '3.5 hours',
    createdAt: '2025-07-24',
    dueDate: '2025-07-26',
    assignedEmployeeId: 'cy-strategic-analyst'
  },
  {
    id: 'task-5',
    title: 'Innovation Trend Research',
    description: 'Research emerging technology trends and their potential business applications',
    status: 'completed',
    priority: 'low',
    category: 'research',
    toolsUsed: ['web-scraping', 'academic-databases', 'ai-analysis'],
    estimatedTime: '6 hours',
    completedTime: '5.5 hours',
    createdAt: '2025-07-23',
    dueDate: '2025-07-25',
    assignedEmployeeId: 'cy-innovations'
  },
  {
    id: 'task-6',
    title: 'Budget Optimization Analysis',
    description: 'Analyze current spending patterns and identify cost optimization opportunities',
    status: 'in-progress',
    priority: 'high',
    category: 'financial',
    toolsUsed: ['excel', 'quickbooks', 'python'],
    estimatedTime: '5 hours',
    createdAt: '2025-07-28',
    dueDate: '2025-07-30',
    assignedEmployeeId: 'cy-data-analyst'
  },
  {
    id: 'task-7',
    title: 'Automated Social Media Content Creation',
    description: 'Generate and schedule social media content for the next month across all platforms',
    status: 'completed',
    priority: 'medium',
    category: 'content-creation',
    toolsUsed: ['canva', 'hootsuite', 'chatgpt', 'instagram-api'],
    estimatedTime: '4 hours',
    completedTime: '3.5 hours',
    createdAt: '2025-07-22',
    dueDate: '2025-07-24',
    assignedEmployeeId: 'cy-marketing-specialist'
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

export const AIEmployees: React.FC = () => {
  const navigate = useNavigate();
  const { processUserMessage, isProcessing, tasks } = useTaskManagement();
  const { outputs, initializeDemoData } = useOutputManagement();
  const [activeTab, setActiveTab] = useState('tasks');
  const [selectedOutput, setSelectedOutput] = useState<any>(null);
  const [isOutputModalOpen, setIsOutputModalOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [isChatExpanded, setIsChatExpanded] = useState(false);
  const [hasTaskBeenCreated, setHasTaskBeenCreated] = useState(false);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);

  // Show all tasks instead of filtering by employee
  const filteredRecentTasks = recentTasks;

  // Initialize demo data on component mount
  useEffect(() => {
    initializeDemoData();
  }, [initializeDemoData]);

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

  const handleChatExpandToggle = () => {
    setIsChatExpanded(!isChatExpanded);
  };

    const handleRerunTask = async (taskId: string, taskTitle: string) => {
    console.log(`Re-running task: ${taskId} - ${taskTitle}`);
    // Switch to tasks to show the TaskViewPanel
    setActiveTab('tasks');
    try {
      await processUserMessage(`Re-run the task: ${taskTitle}`);
    } catch (error) {
      console.error("Error re-running task:", error);
    }
  };

  const handleCreateTask = async (taskData: any) => {
    console.log('Creating task via modal:', taskData);
    // Switch to tasks to show the TaskViewPanel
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
    <div className="h-screen flex">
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
      <div className="flex-1 flex flex-col relative">
        {/* Header - Simplified */}
        <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-end px-4">
          {/* Right section - Actions */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowCreateTaskModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Task
            </button>
            <button
              onClick={() => navigate(`/task-management`)}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Task Dashboard
            </button>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
              Available
            </div>
            <div className="text-xs text-gray-500">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>
        
        {/* Welcome/Chat state - only show when no tasks have been created AND on the default tab */}
        {!hasTaskBeenCreated && activeTab === 'tasks' ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-full max-w-3xl mx-auto px-6">
              <div className="text-center mb-8">
                <h1 className="heading-tertiary text-gray-900 mb-4">
                  Welcome to Your AI Employee
                </h1>
                <p className="text-body-small text-gray-600 mb-8">
                  Ask your AI employee to help with any task. Just type your request below to get started.
                </p>
              </div>
              <AIChatBar 
                onSendMessage={handleSendMessage}
                disabled={isProcessing}
                placeholder={isProcessing ? "AI is processing your request..." : "What can I help you with today?"}
                isExpanded={false}
                onExpandToggle={handleChatExpandToggle}
                taskCreated={hasTaskBeenCreated}
              />
              
              {/* Recent Tasks Section - Compact design */}
              {filteredRecentTasks.length > 0 ? (
                <div className="mt-8">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="heading-quaternary text-gray-900">Recent Tasks</h3>
                      <p className="text-body-small text-gray-600">Continue working on previous tasks or start fresh</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('task-list')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      View all {filteredRecentTasks.length}
                    </button>
                  </div>
                  
                  {/* Compact Recent Task Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {filteredRecentTasks.slice(0, 8).map((task) => (
                      <div
                        key={task.id}
                        className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-all duration-200 cursor-pointer group"
                        onClick={() => handleRerunTask(task.id, task.title)}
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
                              handleRerunTask(task.id, task.title);
                            }}
                            className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors opacity-0 group-hover:opacity-100"
                            title="Re-run task"
                          >
                            <Play className="h-3 w-3" />
                          </button>
                        </div>
                        
                        <h4 className="text-label text-gray-900 mb-1 line-clamp-2">
                          {task.title}
                        </h4>
                        
                        <p className="text-caption text-gray-600 line-clamp-1 mb-2">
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
                </div>
              ) : null}
            </div>
          </div>
        ) : activeTab === 'tasks' ? (
          <>
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* TaskViewPanel - Centered as a box with integrated chat */}
              <div className="flex-1 flex items-center justify-center min-h-0 p-6">
                <div className="w-full max-w-4xl mx-auto">
                  <TaskViewPanel 
                    onSendMessage={handleSendMessage}
                    disabled={isProcessing}
                    isProcessing={isProcessing}
                  />
                </div>
              </div>
            </div>
            {/* Bottom Chat Bar - Outside TaskViewPanel at bottom of page */}
            <div className="fixed bottom-4 right-4 left-4 z-50 flex justify-center">
              <div className="w-full max-w-3xl">
                <AIChatBar 
                  onSendMessage={handleSendMessage}
                  disabled={isProcessing}
                  placeholder={isProcessing ? "AI is processing your request..." : "Ask the AI employee to perform a task..."}
                  isExpanded={isChatExpanded}
                  onExpandToggle={handleChatExpandToggle}
                  taskCreated={hasTaskBeenCreated}
                  className="shadow-lg"
                />
              </div>
            </div>
          </>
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
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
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
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono overflow-x-auto">
                    {selectedOutput.content}
                  </pre>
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

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={showCreateTaskModal}
        onClose={() => setShowCreateTaskModal(false)}
        onCreateTask={handleCreateTask}
      />
      
      {/* Copy Success Toast */}
      {copySuccess && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg">
          <CheckCircle className="h-4 w-4" />
          <span className="text-sm font-medium">Copied to clipboard!</span>
        </div>
      )}
    </div>
  );
};
