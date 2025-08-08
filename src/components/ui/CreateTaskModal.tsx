import React, { useState, useRef } from 'react';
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
  CheckCircle2,
  Calendar,
  Upload,
  Trash2,
  Users,
  MessageSquare,
  Mail,
  Database,
  Zap,
  Globe,
  Video,
  Image,
  FileSpreadsheet,
  Workflow,
  Bot,
  Shield,
  User,
  AlertCircle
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
  specialties: string[];
}

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  logo?: string;
  category: 'communication' | 'productivity' | 'data' | 'automation' | 'design' | 'development';
  isIntegrated: boolean;
}

interface AttachedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}

interface ValidationErrors {
  title?: string;
  description?: string;
  deadline?: string;
  assignedAI?: string;
  tools?: string;
  general?: string;
}

const aiEmployees: AIEmployee[] = [
  {
    id: 'cy-strategic-analyst',
    name: 'Cy Strategic Analyst',
    role: 'Strategic Analyst',
    avatar: '',
    status: 'online',
    responseTime: '2-5 min',
    specialties: ['Business Strategy', 'Market Analysis', 'Competitive Intelligence', 'Strategic Planning']
  },
  {
    id: 'cy-marketing-specialist', 
    name: 'Cy Marketing Specialist',
    role: 'Marketing Specialist',
    avatar: '',
    status: 'online',
    responseTime: '3-8 min',
    specialties: ['Digital Campaigns', 'Customer Engagement', 'Brand Strategy', 'Campaign Creation']
  },
  {
    id: 'cy-operations',
    name: 'Cy Operations',
    role: 'Operations Manager',
    avatar: '',
    status: 'busy',
    responseTime: '1-3 min',
    specialties: ['Process Optimization', 'Efficiency', 'Workflow Management', 'System Design']
  },
  {
    id: 'cy-data-analyst',
    name: 'Cy Data Analyst',
    role: 'Data Analyst',
    avatar: '',
    status: 'online',
    responseTime: '5-10 min',
    specialties: ['Advanced Analytics', 'Business Intelligence', 'Data Science', 'Statistical Analysis']
  },
  {
    id: 'cy-innovations',
    name: 'Cy Innovations',
    role: 'Innovation Consultant',
    avatar: '',
    status: 'online',
    responseTime: '10-15 min',
    specialties: ['Creative Solutions', 'Emerging Technology', 'Innovation Strategy', 'Technology Research']
  }
];

const availableTools: Tool[] = [
  // Communication Tools
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Send and manage emails',
    icon: Mail,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg',
    category: 'communication',
    isIntegrated: true
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Team communication and messaging',
    icon: MessageSquare,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Slack_icon_2019.svg',
    category: 'communication',
    isIntegrated: true
  },
  {
    id: 'zoom',
    name: 'Zoom',
    description: 'Video conferencing and meetings',
    icon: Video,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5f/Zoom_Communications_Logo.svg',
    category: 'communication',
    isIntegrated: false
  },
  // Productivity Tools
  {
    id: 'notion',
    name: 'Notion',
    description: 'Documentation and knowledge management',
    icon: FileText,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png',
    category: 'productivity',
    isIntegrated: true
  },
  {
    id: 'googledocs',
    name: 'Google Docs',
    description: 'Document creation and collaboration',
    icon: FileText,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg',
    category: 'productivity',
    isIntegrated: true
  },
  {
    id: 'googlesheets',
    name: 'Google Sheets',
    description: 'Spreadsheets and data analysis',
    icon: FileSpreadsheet,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg',
    category: 'productivity',
    isIntegrated: true
  },
  {
    id: 'trello',
    name: 'Trello',
    description: 'Project management and task tracking',
    icon: Settings,
    logo: 'https://upload.wikimedia.org/wikipedia/en/8/8c/Trello_logo.svg',
    category: 'productivity',
    isIntegrated: true
  },
  // Data Tools
  {
    id: 'airtable',
    name: 'Airtable',
    description: 'Database and data organization',
    icon: Database,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Airtable_Logo.svg',
    category: 'data',
    isIntegrated: false
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'CRM and customer data management',
    icon: Users,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Salesforce.com_logo.svg',
    category: 'data',
    isIntegrated: false
  },
  // Automation Tools
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Workflow automation and integrations',
    icon: Zap,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Zapier_logo.svg',
    category: 'automation',
    isIntegrated: true
  },
  {
    id: 'ifttt',
    name: 'IFTTT',
    description: 'If This Then That automation',
    icon: Workflow,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f4/IFTTT_Logo.svg',
    category: 'automation',
    isIntegrated: false
  },
  // Design Tools
  {
    id: 'canva',
    name: 'Canva',
    description: 'Graphic design and visual content',
    icon: Image,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Canva_icon_2021.svg',
    category: 'design',
    isIntegrated: false
  },
  {
    id: 'figma',
    name: 'Figma',
    description: 'Design and prototyping',
    icon: Globe,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg',
    category: 'design',
    isIntegrated: false
  },
  // Development Tools
  {
    id: 'github',
    name: 'GitHub',
    description: 'Code repository and version control',
    icon: Globe,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg',
    category: 'development',
    isIntegrated: true
  },
  {
    id: 'openai',
    name: 'OpenAI API',
    description: 'AI and language processing',
    icon: Bot,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
    category: 'development',
    isIntegrated: true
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
  const [step, setStep] = useState<'basic' | 'assign' | 'tools' | 'details' | 'collaboration'>('basic');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    customInstructions: '',
    assignedAI: '',
    priority: 'medium',
    category: '',
    outputFormat: 'document',
    estimatedTime: '2-4 hours',
    deadline: '',
    deadlineTime: '',
    tags: [] as string[],
    selectedTools: [] as string[],
    attachments: [] as AttachedFile[],
    collaborators: [] as string[],
    isUrgent: false,
    requiresApproval: false
  });

  const [selectedEmployee, setSelectedEmployee] = useState<AIEmployee | null>(null);
  const [recommendedEmployee, setRecommendedEmployee] = useState<AIEmployee | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-recommend AI employee based on task content
  const getRecommendedEmployee = (title: string, description: string, category: string): AIEmployee | null => {
    const content = `${title} ${description} ${category}`.toLowerCase();
    
    // Keywords mapping for each AI employee
    const employeeKeywords = {
      'cy-strategic-analyst': [
        'strategy', 'strategic', 'analysis', 'planning', 'business', 'market', 'competitive', 
        'intelligence', 'roadmap', 'vision', 'goals', 'objectives', 'swot', 'framework'
      ],
      'cy-marketing-specialist': [
        'marketing', 'campaign', 'brand', 'promotion', 'advertising', 'content', 'social media',
        'engagement', 'customer', 'lead', 'conversion', 'seo', 'email', 'digital', 'outreach'
      ],
      'cy-operations': [
        'operations', 'process', 'workflow', 'efficiency', 'optimization', 'automation',
        'streamline', 'improve', 'system', 'procedure', 'management', 'coordination', 'logistics'
      ],
      'cy-data-analyst': [
        'data', 'analytics', 'analysis', 'statistics', 'reporting', 'dashboard', 'metrics',
        'insights', 'visualization', 'charts', 'trends', 'database', 'sql', 'excel', 'bi'
      ],
      'cy-innovations': [
        'innovation', 'creative', 'research', 'development', 'technology', 'emerging', 'new',
        'experiment', 'prototype', 'idea', 'solution', 'breakthrough', 'future', 'trend'
      ]
    };

    // Calculate scores for each employee
    const scores = Object.entries(employeeKeywords).map(([employeeId, keywords]) => {
      const score = keywords.reduce((acc, keyword) => {
        const keywordCount = (content.match(new RegExp(keyword, 'g')) || []).length;
        return acc + keywordCount;
      }, 0);
      
      return { employeeId, score };
    });

    // Sort by score and get the highest
    scores.sort((a, b) => b.score - a.score);
    
    if (scores[0].score > 0) {
      return aiEmployees.find(emp => emp.id === scores[0].employeeId) || null;
    }

    // Fallback recommendations based on category
    const categoryMapping: Record<string, string> = {
      'content': 'cy-marketing-specialist',
      'analysis': 'cy-data-analyst',
      'research': 'cy-innovations',
      'marketing': 'cy-marketing-specialist',
      'automation': 'cy-operations',
      'other': 'cy-strategic-analyst'
    };

    const recommendedId = categoryMapping[category] || 'cy-strategic-analyst';
    return aiEmployees.find(emp => emp.id === recommendedId) || null;
  };

  // Update recommendation when form data changes
  React.useEffect(() => {
    if (formData.title || formData.description || formData.category) {
      const recommended = getRecommendedEmployee(formData.title, formData.description, formData.category);
      setRecommendedEmployee(recommended);
    }
  }, [formData.title, formData.description, formData.category]);

  const validateCurrentStep = (): boolean => {
    const errors: ValidationErrors = {};

    switch (step) {
      case 'basic':
        if (!formData.title.trim()) {
          errors.title = 'Task title is required';
        } else if (formData.title.length < 3) {
          errors.title = 'Title must be at least 3 characters';
        }
        
        if (!formData.description.trim()) {
          errors.description = 'Task description is required';
        } else if (formData.description.length < 10) {
          errors.description = 'Description must be at least 10 characters';
        }

        if (formData.deadline && formData.deadline < new Date().toISOString().split('T')[0]) {
          errors.deadline = 'Deadline cannot be in the past';
        }
        break;

      case 'assign':
        if (!selectedEmployee) {
          errors.assignedAI = 'Please select an AI employee';
        }
        break;

      case 'tools':
        if (formData.selectedTools.length === 0) {
          errors.tools = 'Please select at least one tool';
        }
        break;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateCurrentStep()) return;

    const taskData = {
      id: Date.now().toString(),
      ...formData,
      status: 'not-started' as const,
      createdAt: new Date().toISOString(),
      assignedEmployee: selectedEmployee,
      tools: availableTools.filter(tool => formData.selectedTools.includes(tool.id))
    };

    onCreateTask(taskData);
    handleClose();
  };

  const handleClose = () => {
    setStep('basic');
    setFormData({
      title: '',
      description: '',
      customInstructions: '',
      assignedAI: '',
      priority: 'medium',
      category: '',
      outputFormat: 'document',
      estimatedTime: '2-4 hours',
      deadline: '',
      deadlineTime: '',
      tags: [],
      selectedTools: [],
      attachments: [],
      collaborators: [],
      isUrgent: false,
      requiresApproval: false
    });
    setSelectedEmployee(null);
    setValidationErrors({});
    onClose();
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newAttachments: AttachedFile[] = Array.from(files).map(file => ({
        id: `${Date.now()}-${file.name}`,
        name: file.name,
        size: file.size,
        type: file.type
      }));
      setFormData(prev => ({
        ...prev,
        attachments: [...prev.attachments, ...newAttachments]
      }));
    }
  };

  const removeAttachment = (id: string) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter(file => file.id !== id)
    }));
  };

  const toggleTool = (toolId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedTools: prev.selectedTools.includes(toolId)
        ? prev.selectedTools.filter(id => id !== toolId)
        : [...prev.selectedTools, toolId]
    }));
  };

  const getStepTitle = () => {
    switch (step) {
      case 'basic': return 'Task Details';
      case 'assign': return 'Select AI Employee';
      case 'tools': return 'Choose Tools';
      case 'details': return 'Configuration';
      case 'collaboration': return 'Team & Settings';
      default: return 'Create New Task';
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 'basic': return 'Define what needs to be accomplished';
      case 'assign': return 'Choose the best AI employee for this task';
      case 'tools': return 'Select tools the AI employee will use';
      case 'details': return 'Set output format and timeline';
      case 'collaboration': return 'Configure team access and approvals';
      default: return '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'communication': return MessageSquare;
      case 'productivity': return Briefcase;
      case 'data': return Database;
      case 'automation': return Zap;
      case 'design': return Image;
      case 'development': return Bot;
      default: return Settings;
    }
  };

  const toolCategories = availableTools.reduce((acc, tool) => {
    if (!acc[tool.category]) acc[tool.category] = [];
    acc[tool.category].push(tool);
    return acc;
  }, {} as Record<string, Tool[]>);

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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto border-0 bg-white/95 backdrop-blur-sm">
        <DialogHeader className="pb-4">
          <DialogTitle className="sr-only">
            {getStepTitle()}
          </DialogTitle>
        </DialogHeader>

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex-1">
            <h2 className="heading-secondary text-foreground">
              {getStepTitle()}
            </h2>
            <p className="text-body-small text-muted-foreground mt-1">
              {getStepDescription()}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <div className={`w-2 h-2 rounded-full transition-colors ${step === 'basic' ? 'bg-primary' : 'bg-gray-300'}`} />
              <div className={`w-2 h-2 rounded-full transition-colors ${step === 'assign' ? 'bg-primary' : 'bg-gray-300'}`} />
              <div className={`w-2 h-2 rounded-full transition-colors ${step === 'tools' ? 'bg-primary' : 'bg-gray-300'}`} />
              <div className={`w-2 h-2 rounded-full transition-colors ${step === 'details' ? 'bg-primary' : 'bg-gray-300'}`} />
              <div className={`w-2 h-2 rounded-full transition-colors ${step === 'collaboration' ? 'bg-primary' : 'bg-gray-300'}`} />
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Step Content */}
        <div className="py-4 min-h-[350px]">
          {step === 'basic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="lg:col-span-2">
                  <label className="text-label text-foreground mb-2">
                    Task Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-ring focus:border-primary transition-colors ${
                      validationErrors.title ? 'border-red-300 bg-red-50' : 'border-input'
                    }`}
                    placeholder="What needs to be accomplished?"
                    required
                  />
                  {validationErrors.title && (
                    <div className="flex items-center gap-2 mt-2 text-red-600 text-sm">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.title}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows={4}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-ring focus:border-primary transition-colors resize-none ${
                      validationErrors.description ? 'border-red-300 bg-red-50' : 'border-input'
                    }`}
                    placeholder="Provide details about the task requirements, expected outcomes, and any specific instructions..."
                  />
                  {validationErrors.description && (
                    <div className="flex items-center gap-2 mt-2 text-red-600 text-sm">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.description}
                    </div>
                  )}
                </div>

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

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-ring focus:border-primary transition-colors ${
                      validationErrors.deadline ? 'border-red-300 bg-red-50' : 'border-input'
                    }`}
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {validationErrors.deadline && (
                    <div className="flex items-center gap-2 mt-2 text-red-600 text-sm">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.deadline}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Time (Optional)
                  </label>
                  <input
                    type="time"
                    value={formData.deadlineTime}
                    onChange={(e) => setFormData({...formData, deadlineTime: e.target.value})}
                    className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-primary transition-colors"
                    disabled={!formData.deadline}
                  />
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Custom Instructions (Optional)
                  </label>
                  <textarea
                    value={formData.customInstructions}
                    onChange={(e) => setFormData({...formData, customInstructions: e.target.value})}
                    rows={3}
                    className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-primary transition-colors resize-none"
                    placeholder="Any specific instructions, style guidelines, or requirements for the AI employee..."
                  />
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Attachments
                  </label>
                  <div className="border border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors">
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileUpload}
                      className="hidden"
                      multiple
                      accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif,.zip"
                    />
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">
                      Drag files here or click to upload
                    </p>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Choose Files
                    </Button>
                  </div>
                  
                  {formData.attachments.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {formData.attachments.map((file) => (
                        <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-gray-500" />
                            <div>
                              <p className="text-sm font-medium text-foreground">{file.name}</p>
                              <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeAttachment(file.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-2 flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isUrgent}
                      onChange={(e) => setFormData({...formData, isUrgent: e.target.checked})}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="text-sm font-medium">Mark as urgent</span>
                  </label>
                  
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.requiresApproval}
                      onChange={(e) => setFormData({...formData, requiresApproval: e.target.checked})}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="text-sm font-medium">Requires approval</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {step === 'assign' && (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-4">
                  Select the best AI employee for this task based on their expertise and availability.
                </p>
                {validationErrors.assignedAI && (
                  <div className="flex items-center justify-center gap-2 mb-4 text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                    <AlertCircle className="w-4 h-4" />
                    {validationErrors.assignedAI}
                  </div>
                )}
              </div>

              {/* Recommendation Banner */}
              {recommendedEmployee && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-3">
                    <Bot className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900 mb-1">Recommended for this task</h4>
                      <p className="text-sm text-blue-700 mb-2">
                        Based on your task description, we recommend <strong>{recommendedEmployee.name}</strong> who specializes in{' '}
                        {recommendedEmployee.specialties.slice(0, 2).join(' and ')}.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEmployee(recommendedEmployee);
                          setFormData({...formData, assignedAI: recommendedEmployee.name});
                        }}
                        className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors"
                      >
                        Select Recommended
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="grid gap-3">
                {aiEmployees.map((employee) => (
                  <button
                    key={employee.id}
                    type="button"
                    onClick={() => {
                      setSelectedEmployee(employee);
                      setFormData({...formData, assignedAI: employee.name});
                    }}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all hover:shadow-md ${
                      selectedEmployee?.id === employee.id
                        ? 'bg-primary/10 border-primary shadow-lg'
                        : recommendedEmployee?.id === employee.id
                          ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="relative">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                        <User className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getStatusColor(employee.status)}`} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{employee.name}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {employee.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{employee.role}</p>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {employee.specialties.slice(0, 3).map((specialty) => (
                          <span key={specialty} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            {specialty}
                          </span>
                        ))}
                        {employee.specialties.length > 3 && (
                          <span className="text-xs text-muted-foreground">
                            +{employee.specialties.length - 3} more
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">Response time: {employee.responseTime}</p>
                    </div>

                    {selectedEmployee?.id === employee.id && (
                      <CheckCircle2 className="w-6 h-6 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'tools' && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-lg leading-relaxed tracking-tight text-muted-foreground mb-6">
                  Choose the tools and integrations the AI employee will use to complete this task.
                </p>
                {validationErrors.tools && (
                  <div className="flex items-center justify-center gap-2 mb-4 text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                    <AlertCircle className="w-4 h-4" />
                    {validationErrors.tools}
                  </div>
                )}
              </div>

              {Object.entries(toolCategories).map(([category, tools]) => {
                const CategoryIcon = getCategoryIcon(category);
                return (
                  <div key={category} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <CategoryIcon className="w-5 h-5 text-muted-foreground" />
                      <h3 className="text-lg font-semibold text-foreground tracking-tight capitalize">{category} Tools</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {tools.map((tool) => (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => toggleTool(tool.id)}
                          className={`flex items-center gap-3 p-4 rounded-lg border text-left transition-all hover:shadow-sm ${
                            formData.selectedTools.includes(tool.id)
                              ? 'bg-primary/10 border-primary'
                              : 'border-gray-200 hover:bg-gray-50'
                          } ${!tool.isIntegrated ? 'opacity-60' : ''}`}
                          disabled={!tool.isIntegrated}
                        >
                          {tool.logo ? (
                            <img 
                              src={tool.logo} 
                              alt={tool.name}
                              className="w-8 h-8 rounded"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                target.nextElementSibling?.classList.remove('hidden');
                              }}
                            />
                          ) : null}
                          <tool.icon className={`w-8 h-8 text-muted-foreground ${tool.logo ? 'hidden' : ''}`} />
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-foreground">{tool.name}</h4>
                              {!tool.isIntegrated && (
                                <Badge variant="outline" className="text-xs">
                                  Coming Soon
                                </Badge>
                              )}
                              {tool.isIntegrated && formData.selectedTools.includes(tool.id) && (
                                <CheckCircle2 className="w-4 h-4 text-primary" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{tool.description}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 mb-1">Security & Privacy</h4>
                    <p className="text-sm text-blue-700">
                      All tool integrations are secure and follow enterprise-grade security standards. 
                      Your data remains private and is only accessed with your explicit permission.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Expected Output Format
                  </label>
                  <select
                    value={formData.outputFormat}
                    onChange={(e) => setFormData({...formData, outputFormat: e.target.value})}
                    className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-primary"
                  >
                    <option value="document">Document (Word/PDF)</option>
                    <option value="presentation">Presentation (PowerPoint)</option>
                    <option value="spreadsheet">Spreadsheet (Excel/Sheets)</option>
                    <option value="report">Report (Detailed Analysis)</option>
                    <option value="code">Code (Development)</option>
                    <option value="design">Design Assets</option>
                    <option value="video">Video Content</option>
                    <option value="other">Other (Custom Format)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Estimated Time
                  </label>
                  <select
                    value={formData.estimatedTime}
                    onChange={(e) => setFormData({...formData, estimatedTime: e.target.value})}
                    className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-primary"
                  >
                    <option value="30 minutes">30 minutes</option>
                    <option value="1 hour">1 hour</option>
                    <option value="2-4 hours">2-4 hours</option>
                    <option value="4-8 hours">4-8 hours</option>
                    <option value="1 day">1 day</option>
                    <option value="2-3 days">2-3 days</option>
                    <option value="1 week">1 week</option>
                    <option value="2+ weeks">2+ weeks</option>
                  </select>
                </div>
              </div>

              {/* Task Summary Card */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
                <h3 className="text-xl font-semibold tracking-tight text-foreground mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Task Summary
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <FileText className="w-4 h-4 text-muted-foreground mt-1" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {formData.title || 'Untitled Task'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formData.description ? formData.description.slice(0, 100) + '...' : 'No description provided'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium">Assigned to:</span> {selectedEmployee?.name || 'No AI selected'}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium">Priority:</span> {formData.priority}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium">Estimated time:</span> {formData.estimatedTime}
                    </p>
                  </div>

                  {formData.deadline && (
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">Deadline:</span> {new Date(formData.deadline).toLocaleDateString()}
                        {formData.deadlineTime && ` at ${formData.deadlineTime}`}
                      </p>
                    </div>
                  )}

                  {formData.selectedTools.length > 0 && (
                    <div className="flex items-start gap-3">
                      <Settings className="w-4 h-4 text-muted-foreground mt-1" />
                      <div>
                        <p className="text-sm font-medium text-foreground mb-1">Selected Tools:</p>
                        <div className="flex flex-wrap gap-1">
                          {formData.selectedTools.slice(0, 5).map((toolId) => {
                            const tool = availableTools.find(t => t.id === toolId);
                            return (
                              <span key={toolId} className="text-xs bg-white text-gray-700 px-2 py-1 rounded border">
                                {tool?.name}
                              </span>
                            );
                          })}
                          {formData.selectedTools.length > 5 && (
                            <span className="text-xs text-muted-foreground">
                              +{formData.selectedTools.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {formData.attachments.length > 0 && (
                    <div className="flex items-center gap-3">
                      <Upload className="w-4 h-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">Attachments:</span> {formData.attachments.length} file(s)
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 'collaboration' && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-lg leading-relaxed tracking-tight text-muted-foreground mb-6">
                  Configure team access, notifications, and approval workflows.
                </p>
              </div>

              <div className="grid gap-6">
                <div>
                  <label className="block text-sm font-semibold tracking-tight text-foreground mb-3">
                    Team Notifications
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <div>
                        <p className="text-sm font-medium">Notify on task completion</p>
                        <p className="text-xs text-muted-foreground">Send notification when the task is completed</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <div>
                        <p className="text-sm font-medium">Progress updates</p>
                        <p className="text-xs text-muted-foreground">Receive updates on task progress</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <div>
                        <p className="text-sm font-medium">Slack notifications</p>
                        <p className="text-xs text-muted-foreground">Send updates to your Slack workspace</p>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold tracking-tight text-foreground mb-3">
                    Approval Workflow
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="approval"
                        value="none"
                        defaultChecked
                        className="text-primary focus:ring-primary"
                      />
                      <div>
                        <p className="text-sm font-medium">No approval required</p>
                        <p className="text-xs text-muted-foreground">Task can be completed without approval</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="approval"
                        value="manager"
                        className="text-primary focus:ring-primary"
                      />
                      <div>
                        <p className="text-sm font-medium">Manager approval</p>
                        <p className="text-xs text-muted-foreground">Requires approval before completion</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="approval"
                        value="custom"
                        className="text-primary focus:ring-primary"
                      />
                      <div>
                        <p className="text-sm font-medium">Custom workflow</p>
                        <p className="text-xs text-muted-foreground">Set up a custom approval process</p>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold tracking-tight text-foreground mb-3">
                    Task Visibility
                  </label>
                  <select className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-primary">
                    <option value="private">Private (Only you)</option>
                    <option value="team">Team (Your team members)</option>
                    <option value="department">Department (Your department)</option>
                    <option value="company">Company (Everyone)</option>
                  </select>
                </div>
              </div>

              {/* Final Summary */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="text-xl font-semibold tracking-tight text-green-900 mb-2">Ready to Create Task</h4>
                    <p className="text-base leading-relaxed tracking-tight text-green-700 mb-3">
                      Your task is configured and ready to be assigned to {selectedEmployee?.name || 'the selected AI employee'}. 
                      They will use the selected tools and follow your instructions to complete the work.
                    </p>
                    <div className="flex items-center gap-4 text-sm text-green-700">
                      <span>✓ Task details defined</span>
                      <span>✓ AI employee selected</span>
                      <span>✓ Tools configured</span>
                      <span>✓ Workflow set</span>
                    </div>
                  </div>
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
                  onClick={() => {
                    if (validateCurrentStep()) setStep('assign');
                  }}
                  disabled={!formData.title.trim() || !formData.description.trim()}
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
                  onClick={() => {
                    if (validateCurrentStep()) setStep('tools');
                  }}
                  disabled={!selectedEmployee}
                >
                  Continue <Play className="w-4 h-4" />
                </Button>
              </>
            )}

            {step === 'tools' && (
              <>
                <Button variant="outline" className="flex-1" onClick={() => setStep('assign')}>
                  Back
                </Button>
                <Button 
                  className="flex-1 gap-2" 
                  onClick={() => {
                    if (validateCurrentStep()) setStep('details');
                  }}
                  disabled={formData.selectedTools.length === 0}
                >
                  Continue <Play className="w-4 h-4" />
                </Button>
              </>
            )}

            {step === 'details' && (
              <>
                <Button variant="outline" className="flex-1" onClick={() => setStep('tools')}>
                  Back
                </Button>
                <Button 
                  className="flex-1 gap-2" 
                  onClick={() => setStep('collaboration')}
                >
                  Continue <Play className="w-4 h-4" />
                </Button>
              </>
            )}

            {step === 'collaboration' && (
              <>
                <Button variant="outline" className="flex-1" onClick={() => setStep('details')}>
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
