import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Play, CheckCircle, Clock, Download, FileText, ArrowLeft, Loader2, ListTodo } from 'lucide-react';
import { generateFileOutput, downloadFile, type FileOutput } from '@/utils/fileGeneration';
import { sampleTasks } from '@/data/sampleTasks';
import TaskViewPanel from './TaskViewPanel';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/button';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';

interface TaskExecutionStatus {
  status: 'idle' | 'running' | 'completed' | 'error';
  progress: number;
  currentStep: string;
  output?: FileOutput;
}

export const AIEmployeeInterface: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const taskId = searchParams.get('taskId');
  
  // Find the task from sample data
  const task = sampleTasks.find(t => t.id === taskId);
  
  const [executionStatus, setExecutionStatus] = useState<TaskExecutionStatus>({
    status: 'idle',
    progress: 0,
    currentStep: 'Ready to execute task',
  });
  
  // State for TaskViewPanel
  const [isTaskViewOpen, setIsTaskViewOpen] = useState(false);

  // Auto-start execution if task is found
  useEffect(() => {
    if (task && executionStatus.status === 'idle') {
      executeTask();
    }
  }, [task]);

  const executeTask = async () => {
    if (!task) return;

    setExecutionStatus({
      status: 'running',
      progress: 0,
      currentStep: 'Initializing task execution...',
    });

    const steps = [
      { step: 'Analyzing task requirements...', progress: 10, delay: 800 },
      { step: 'Gathering required data sources...', progress: 25, delay: 1200 },
      { step: 'Processing with AI algorithms...', progress: 45, delay: 1500 },
      { step: 'Generating insights and analysis...', progress: 65, delay: 1000 },
      { step: 'Creating output document...', progress: 80, delay: 800 },
      { step: 'Finalizing and formatting results...', progress: 95, delay: 600 },
    ];

    try {
      for (const { step, progress, delay } of steps) {
        setExecutionStatus(prev => ({
          ...prev,
          progress,
          currentStep: step,
        }));
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      // Generate the actual file output
      const output = await generateFileOutput(
        task.id,
        task.title,
        task.outputFormat,
        task.description
      );

      setExecutionStatus({
        status: 'completed',
        progress: 100,
        currentStep: 'Task completed successfully!',
        output,
      });

    } catch (error) {
      setExecutionStatus({
        status: 'error',
        progress: 0,
        currentStep: 'Error occurred during task execution',
      });
    }
  };

  const handleDownload = () => {
    if (executionStatus.output) {
      downloadFile(executionStatus.output);
    }
  };

  const handleReturnToTasks = () => {
    navigate('/tasks');
  };

  if (!task) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 mb-4">
            <FileText className="h-12 w-12 mx-auto" />
          </div>
          <h2 className="heading-tertiary text-gray-900 mb-2">Task Not Found</h2>
          <p className="text-gray-600 mb-6">The requested task could not be found.</p>
          <button
            onClick={handleReturnToTasks}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors mx-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Tasks
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={handleReturnToTasks}
                className="flex items-center gap-2 px-3 py-1.5 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Tasks
              </button>
              <div className="h-6 border-l border-gray-300" />
              <div className="flex items-center gap-3">
                <img src={cyrenzaLogo} alt="Cyrenza" className="h-6 w-6" />
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">AI Employee Workspace</h1>
                  <p className="text-sm text-gray-500">{task.assignedAI}</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setIsTaskViewOpen(true)}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <ListTodo className="h-4 w-4" />
                Task View
              </Button>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                executionStatus.status === 'running' ? 'bg-blue-100 text-blue-700' :
                executionStatus.status === 'completed' ? 'bg-green-100 text-green-700' :
                executionStatus.status === 'error' ? 'bg-red-100 text-red-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {executionStatus.status === 'running' && <Loader2 className="inline-block h-3 w-3 mr-1 animate-spin" />}
                {executionStatus.status === 'completed' && <CheckCircle className="inline-block h-3 w-3 mr-1" />}
                {executionStatus.status === 'idle' && <Clock className="inline-block h-3 w-3 mr-1" />}
                {executionStatus.status.charAt(0).toUpperCase() + executionStatus.status.slice(1)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Task Information */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Task Details</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Title</label>
                  <p className="mt-1 text-sm text-gray-900">{task.title}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="mt-1 text-sm text-gray-900 leading-relaxed">{task.description}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Output Format</label>
                  <p className="mt-1 text-sm text-gray-900 capitalize">{task.outputFormat}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Priority</label>
                  <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${
                    task.priority === 'high' ? 'bg-red-100 text-red-700' :
                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                  </span>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Estimated Time</label>
                  <p className="mt-1 text-sm text-gray-900">{task.estimatedTime}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Execution Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Task Execution</h2>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <img src={cyrenzaLogo} alt="AI" className="h-4 w-4" />
                  {task.assignedAI}
                </div>
              </div>

              {/* Progress Section */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Progress</span>
                  <span className="text-sm text-gray-600">{executionStatus.progress}%</span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className={`h-2.5 rounded-full transition-all duration-500 ${
                      executionStatus.status === 'completed' ? 'bg-green-500' :
                      executionStatus.status === 'error' ? 'bg-red-500' :
                      'bg-blue-500'
                    }`}
                    style={{ width: `${executionStatus.progress}%` }}
                  />
                </div>
                
                <p className="mt-3 text-sm text-gray-600">{executionStatus.currentStep}</p>
              </div>

              {/* Execution Log */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Execution Log</h3>
                <div className="bg-gray-50 rounded-lg p-4 h-48 overflow-y-auto">
                  <div className="space-y-2 font-mono text-xs">
                    <div className="text-gray-600">[{new Date().toLocaleTimeString()}] Task execution initiated</div>
                    <div className="text-gray-600">[{new Date().toLocaleTimeString()}] Loading AI model: {task.assignedAI}</div>
                    <div className="text-gray-600">[{new Date().toLocaleTimeString()}] Analyzing task parameters</div>
                    {executionStatus.status !== 'idle' && (
                      <>
                        <div className="text-blue-600">[{new Date().toLocaleTimeString()}] {executionStatus.currentStep}</div>
                        {executionStatus.progress > 25 && (
                          <div className="text-gray-600">[{new Date().toLocaleTimeString()}] Data sources connected successfully</div>
                        )}
                        {executionStatus.progress > 45 && (
                          <div className="text-gray-600">[{new Date().toLocaleTimeString()}] AI processing algorithms activated</div>
                        )}
                        {executionStatus.progress > 65 && (
                          <div className="text-gray-600">[{new Date().toLocaleTimeString()}] Generating insights and recommendations</div>
                        )}
                        {executionStatus.progress > 80 && (
                          <div className="text-gray-600">[{new Date().toLocaleTimeString()}] Creating output document</div>
                        )}
                        {executionStatus.status === 'completed' && (
                          <div className="text-green-600">[{new Date().toLocaleTimeString()}] Task completed successfully!</div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Output Section */}
              {executionStatus.status === 'completed' && executionStatus.output && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Generated Output</h3>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-100 rounded-lg p-2">
                          <FileText className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{executionStatus.output.name}</p>
                          <p className="text-xs text-gray-600">
                            {(executionStatus.output.size / 1024).toFixed(1)} KB • Generated {new Date(executionStatus.output.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      
                      <button
                        onClick={handleDownload}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-6 border-t border-gray-200">
                {executionStatus.status === 'idle' && (
                  <button
                    onClick={executeTask}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Play className="h-4 w-4" />
                    Start Execution
                  </button>
                )}
                
                {executionStatus.status === 'completed' && (
                  <button
                    onClick={executeTask}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Play className="h-4 w-4" />
                    Run Again
                  </button>
                )}
                
                <button
                  onClick={handleReturnToTasks}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Return to Tasks
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TaskViewPanel Dialog */}
      <Dialog open={isTaskViewOpen} onOpenChange={setIsTaskViewOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Task Management</DialogTitle>
          </DialogHeader>
          <TaskViewPanel />
        </DialogContent>
      </Dialog>
    </div>
  );
};