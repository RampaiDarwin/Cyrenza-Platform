import React, { useState } from 'react';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import AIChatBar from '@/components/ai-employee/AIChatBar';
import FilesDocuments from '@/components/ai-employee/FilesDocuments';
import Connections from '@/components/connections/Connections';
import Tasks from '@/components/tasks/Tasks';
import OutputResultsPanel from '@/components/ai-employee/OutputResultsPanel';
import DedicatedOutputsSection from '@/components/ai-employee/DedicatedOutputsSection';
import { 
  AIEmployeeSidebar, 
  SidebarBody, 
  AIEmployeeSidebarContent 
} from '@/components/ai-employee/AIEmployeeSidebar';
import { useTaskManagement } from '@/store/taskManagement';
import { useOutputManagement } from '@/store/outputManagement';
import { CheckCircle, Play, XCircle, PauseCircle, FileText, Activity, Share2, Eye, Clock, X, Download, Copy } from 'lucide-react';

// Task data and types - matching the Tasks component
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed' | 'paused';
  priority: 'low' | 'medium' | 'high';
  category: 'data-processing' | 'content-creation' | 'integration' | 'analysis' | 'automation';
  toolsUsed: string[];
  estimatedTime: string;
  completedTime?: string;
  createdAt: string;
  dueDate?: string;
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
    dueDate: '2025-07-28'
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
    dueDate: '2025-07-29'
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
    dueDate: '2025-07-27'
  }
];

export const AIEmployees: React.FC = () => {
  const { processUserMessage, isProcessing, clearAllTasks } = useTaskManagement();
  const { outputs } = useOutputManagement();
  const [activeTab, setActiveTab] = useState('tasks');
  const [selectedOutput, setSelectedOutput] = useState<any>(null);
  const [isOutputModalOpen, setIsOutputModalOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const handleSendMessage = async (message: string) => {
    try {
      await processUserMessage(message);
    } catch (error) {
      console.error("Error processing message:", error);
    }
  };

  const handleVoiceInput = () => {
    console.log("Starting voice input...");
    // TODO: Implement voice input
  };

  const handleFileAttach = () => {
    console.log("Attaching file...");
    // TODO: Implement file attachment
  };

  const handleReloadSession = () => {
    console.log("Running task...");
    // Switch to task-view to show the TaskViewPanel
    setActiveTab('task-view');
    clearAllTasks();
    // TODO: Implement task run logic
  };

  const handleRerunTask = async (taskId: string, taskTitle: string) => {
    console.log(`Re-running task: ${taskId} - ${taskTitle}`);
    // Switch to task-view to show the TaskViewPanel
    setActiveTab('task-view');
    // Clear existing tasks for a clean slate
    clearAllTasks();
    // Trigger the task management system to re-run the specific task
    try {
      await processUserMessage(`Re-run the task: ${taskTitle}`);
    } catch (error) {
      console.error("Error re-running task:", error);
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
        return 'bg-blue-50 text-blue-700 border-blue-200';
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
            onReloadSession={handleReloadSession}
          />
        </SidebarBody>
      </AIEmployeeSidebar>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        {activeTab === 'tasks' ? (
          <div className="flex-1 overflow-hidden">
            <Tasks onRerunTask={handleRerunTask} />
          </div>
        ) : activeTab === 'files' ? (
          <div className="flex-1 overflow-hidden">
            <FilesDocuments isActive={true} />
          </div>
        ) : activeTab === 'connections' ? (
          <div className="flex-1 overflow-hidden">
            <Connections />
          </div>
        ) : activeTab === 'outputs' ? (
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-900 mb-1">AI Employee Outputs</h2>
                <p className="text-sm text-gray-600">Enterprise-grade deliverables and results from your AI workforce</p>
              </div>
              
              {/* Compact Output Statistics */}
              <div className="grid grid-cols-4 gap-3">
                <div className="bg-white rounded-lg border border-gray-200 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600">Total</p>
                      <p className="text-lg font-semibold text-gray-900">{outputs.length}</p>
                    </div>
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
                
                <div className="bg-white rounded-lg border border-gray-200 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600">Final</p>
                      <p className="text-lg font-semibold text-green-600">
                        {outputs.filter(o => o.status === 'final').length}
                      </p>
                    </div>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                </div>
                
                <div className="bg-white rounded-lg border border-gray-200 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600">Confidence</p>
                      <p className="text-lg font-semibold text-purple-600">
                        {outputs.length > 0 ? Math.round(outputs.reduce((acc, o) => acc + o.metadata.confidence, 0) / outputs.length) : 0}%
                      </p>
                    </div>
                    <Activity className="h-4 w-4 text-purple-600" />
                  </div>
                </div>
                
                <div className="bg-white rounded-lg border border-gray-200 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600">Shareable</p>
                      <p className="text-lg font-semibold text-orange-600">
                        {outputs.filter(o => o.canShare).length}
                      </p>
                    </div>
                    <Share2 className="h-4 w-4 text-orange-600" />
                  </div>
                </div>
              </div>
              
              {/* View Dedicated Outputs Button */}
              <div className="mt-4">
                <button
                  onClick={() => setActiveTab('dedicated-outputs')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Eye className="h-4 w-4" />
                  View All Outputs in Dedicated Section
                </button>
              </div>
            </div>

            {/* Scrollable Output Results */}
            <div className="flex-1 overflow-y-auto p-4">
              <OutputResultsPanel
                outputs={outputs}
                onExport={handleExportOutput}
                onShare={handleShareOutput}
                onRate={handleRateOutput}
                onViewFull={handleViewFullOutput}
                compact={true}
              />
            </div>
          </div>
        ) : activeTab === 'task-view' ? (
          <>
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* TaskViewPanel - Centered in the heart of the page */}
              <div className="flex-1 flex items-center justify-center min-h-0">
                <div className="w-full max-w-4xl mx-auto px-6">
                  <TaskViewPanel />
                </div>
              </div>
              
              {/* Recent Tasks Section - Positioned below */}
              <div className="px-6 pb-6 border-t border-gray-200">
                <div className="max-w-4xl mx-auto pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-900">Recent Tasks</h3>
                    <button
                      onClick={() => setActiveTab('tasks')}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      <Eye className="h-3 w-3" />
                      View all
                    </button>
                  </div>
                  
                  {/* Minimal Task Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {recentTasks.map((task) => (
                      <div
                        key={task.id}
                        className="bg-white border border-gray-200 rounded-md p-3 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(task.status)}
                            <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(task.status)}`}>
                              {task.status.replace('-', ' ')}
                            </span>
                          </div>
                          <button
                            onClick={() => handleRerunTask(task.id, task.title)}
                            className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                            title="Re-run task"
                          >
                            <Play className="h-3 w-3" />
                          </button>
                        </div>
                        
                        <h4 className="text-xs font-medium text-gray-900 mb-1 line-clamp-2">
                          {task.title}
                        </h4>
                        
                        <p className="text-xs text-gray-600 line-clamp-2 mb-2">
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
              </div>
            </div>
            <div className="fixed bottom-0 left-0 right-0 bg-gray-50/80 backdrop-blur-sm border-t border-gray-200">
              <div className="flex justify-center p-6">
                <div className="w-full max-w-2xl">
                  <AIChatBar 
                    onSendMessage={handleSendMessage}
                    onVoiceInput={handleVoiceInput}
                    onFileAttach={handleFileAttach}
                    disabled={isProcessing}
                    placeholder={isProcessing ? "AI is processing your request..." : "Ask the AI employee to perform a task..."}
                  />
                </div>
              </div>
            </div>
          </>
        ) : activeTab === 'dedicated-outputs' ? (
          <DedicatedOutputsSection />
        ) : (
          <div className="flex-1 overflow-hidden">
            <div className="p-6">
              <h2 className="text-2xl font-semibold text-gray-900">
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </h2>
              <p className="text-gray-600 mt-2">This section is coming soon...</p>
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
                  className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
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
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-blue-900 mb-3">Recommended Next Steps</h3>
                  <ul className="space-y-2">
                    {selectedOutput.nextSteps.map((step: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-blue-800">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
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
