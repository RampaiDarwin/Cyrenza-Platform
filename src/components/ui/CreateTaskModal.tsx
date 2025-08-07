import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '@/components/ui/dotted-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Clock,
  AlertTriangle,
  X,
  Play,
  FileText,
  Briefcase,
  Settings,
  CheckCircle2
} from 'lucide-react';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateTask: (taskData: any) => void;
}

interface AIEmployee {
  id: string;
  name: string;
  role: string;
  avatar: string;
  status: 'online' | 'busy' | 'offline';
  responseTime: string;
}

const aiEmployees: AIEmployee[] = [
  {
    id: '1',
    name: 'Content Writer AI',
    role: 'Content Creation Specialist',
    avatar: '✍️',
    status: 'online',
    responseTime: '2-5 min'
  },
  {
    id: '2', 
    name: 'Data Analyst AI',
    role: 'Data Analysis Expert',
    avatar: '📊',
    status: 'online',
    responseTime: '5-10 min'
  },
  {
    id: '3',
    name: 'Research Assistant AI',
    role: 'Research & Documentation',
    avatar: '🔍',
    status: 'busy',
    responseTime: '10-15 min'
  },
  {
    id: '4',
    name: 'Marketing AI',
    role: 'Marketing & Strategy',
    avatar: '📈',
    status: 'online',
    responseTime: '3-8 min'
  }
];

const priorityOptions = [
  { value: 'low', label: 'Low Priority', color: 'green', icon: Clock },
  { value: 'medium', label: 'Medium Priority', color: 'yellow', icon: Clock },
  { value: 'high', label: 'High Priority', color: 'red', icon: AlertTriangle }
];

const categoryOptions = [
  { value: 'content', label: 'Content Creation', icon: FileText },
  { value: 'analysis', label: 'Data Analysis', icon: FileText },
  { value: 'research', label: 'Research', icon: FileText },
  { value: 'marketing', label: 'Marketing', icon: Briefcase },
  { value: 'automation', label: 'Automation', icon: Settings },
  { value: 'other', label: 'Other', icon: FileText }
];

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ 
  isOpen, 
  onClose, 
  onCreateTask 
}) => {
  const [step, setStep] = useState<'basic' | 'assign' | 'details'>('basic');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedAI: '',
    priority: 'medium',
    category: '',
    outputFormat: 'document',
    estimatedTime: '2-4 hours',
    tags: [] as string[]
  });

  const [selectedEmployee, setSelectedEmployee] = useState<AIEmployee | null>(null);

  const handleSubmit = () => {
    const taskData = {
      id: Date.now().toString(),
      ...formData,
      status: 'not-started' as const,
      createdAt: new Date().toISOString(),
      assignedEmployee: selectedEmployee
    };

    onCreateTask(taskData);
    handleClose();
  };

  const handleClose = () => {
    setStep('basic');
    setFormData({
      title: '',
      description: '',
      assignedAI: '',
      priority: 'medium',
      category: '',
      outputFormat: 'document',
      estimatedTime: '2-4 hours',
      tags: []
    });
    setSelectedEmployee(null);
    onClose();
  };

  const getStepTitle = () => {
    switch (step) {
      case 'basic': return 'Create New Task';
      case 'assign': return 'Select AI Employee';
      case 'details': return 'Task Configuration';
      default: return 'Create New Task';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'busy': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto border-0 bg-white/95 backdrop-blur-sm">
        <DialogHeader className="pb-4">
          <DialogTitle className="sr-only">
            {getStepTitle()}
          </DialogTitle>
        </DialogHeader>

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-2xl tracking-tighter font-regular text-foreground">
              {getStepTitle()}
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <div className={`w-2 h-2 rounded-full ${step === 'basic' ? 'bg-primary' : 'bg-gray-300'}`} />
              <div className={`w-2 h-2 rounded-full ${step === 'assign' ? 'bg-primary' : 'bg-gray-300'}`} />
              <div className={`w-2 h-2 rounded-full ${step === 'details' ? 'bg-primary' : 'bg-gray-300'}`} />
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Step Content */}
        <div className="py-4">
          {step === 'basic' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Task Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-primary"
                  placeholder="What needs to be accomplished?"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={4}
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-primary"
                  placeholder="Provide details about the task requirements, expected outcomes, and any specific instructions..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Priority
                  </label>
                  <div className="space-y-2">
                    {priorityOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setFormData({...formData, priority: option.value})}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                          formData.priority === option.value 
                            ? getPriorityColor(option.value)
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <option.icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Category
                  </label>
                  <div className="space-y-2">
                    {categoryOptions.slice(0, 3).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setFormData({...formData, category: option.value})}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                          formData.category === option.value 
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <option.icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 'assign' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Select the best AI employee for this task based on their expertise and availability.
              </p>
              
              <div className="grid gap-3">
                {aiEmployees.map((employee) => (
                  <button
                    key={employee.id}
                    type="button"
                    onClick={() => {
                      setSelectedEmployee(employee);
                      setFormData({...formData, assignedAI: employee.name});
                    }}
                    className={`w-full flex items-center gap-4 p-4 rounded-lg border text-left transition-colors ${
                      selectedEmployee?.id === employee.id
                        ? 'bg-primary/10 border-primary'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="relative">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">
                        {employee.avatar}
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getStatusColor(employee.status)}`} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-foreground">{employee.name}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {employee.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{employee.role}</p>
                      <p className="text-xs text-muted-foreground">Response time: {employee.responseTime}</p>
                    </div>

                    {selectedEmployee?.id === employee.id && (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Expected Output Format
                  </label>
                  <select
                    value={formData.outputFormat}
                    onChange={(e) => setFormData({...formData, outputFormat: e.target.value})}
                    className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-primary"
                  >
                    <option value="document">Document</option>
                    <option value="presentation">Presentation</option>
                    <option value="spreadsheet">Spreadsheet</option>
                    <option value="report">Report</option>
                    <option value="code">Code</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Estimated Time
                  </label>
                  <select
                    value={formData.estimatedTime}
                    onChange={(e) => setFormData({...formData, estimatedTime: e.target.value})}
                    className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-primary"
                  >
                    <option value="30 minutes">30 minutes</option>
                    <option value="1 hour">1 hour</option>
                    <option value="2-4 hours">2-4 hours</option>
                    <option value="4-8 hours">4-8 hours</option>
                    <option value="1 day">1 day</option>
                    <option value="2-3 days">2-3 days</option>
                  </select>
                </div>
              </div>

              {/* Task Summary */}
              <div className="p-4 rounded-lg bg-muted border border-border">
                <h3 className="text-sm font-medium text-foreground mb-3">Task Summary</h3>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium">Title:</span> {formData.title || 'Untitled Task'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium">Assigned to:</span> {selectedEmployee?.name || 'No AI selected'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium">Priority:</span> {formData.priority}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium">Estimated time:</span> {formData.estimatedTime}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-gray-100">
          <div className="flex flex-col sm:flex-row gap-3">
            {step === 'basic' && (
              <>
                <Button variant="outline" className="flex-1" onClick={handleClose}>
                  Cancel
                </Button>
                <Button 
                  className="flex-1 gap-2" 
                  onClick={() => setStep('assign')}
                  disabled={!formData.title.trim()}
                >
                  Continue <Play className="w-4 h-4" />
                </Button>
              </>
            )}

            {step === 'assign' && (
              <>
                <Button variant="outline" className="flex-1" onClick={() => setStep('basic')}>
                  Back
                </Button>
                <Button 
                  className="flex-1 gap-2" 
                  onClick={() => setStep('details')}
                  disabled={!selectedEmployee}
                >
                  Continue <Play className="w-4 h-4" />
                </Button>
              </>
            )}

            {step === 'details' && (
              <>
                <Button variant="outline" className="flex-1" onClick={() => setStep('assign')}>
                  Back
                </Button>
                <Button 
                  className="flex-1 gap-2 bg-primary text-primary-foreground hover:bg-primary/90" 
                  onClick={handleSubmit}
                >
                  Create Task <CheckCircle2 className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
