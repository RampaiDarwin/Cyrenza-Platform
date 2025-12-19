import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus,
  Minus,
  Briefcase,
  Target,
  Building,
  Rocket,
  Zap,
  Wrench,
  BarChart3,
  Lightbulb,
  Trophy,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Project, ProjectMember } from '@/types';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (projectData: Partial<Project>) => Promise<string>;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onCreateProject
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: 'briefcase',
    priority: 'medium' as Project['priority'],
    startDate: '',
    dueDate: '',
    teamMembers: [] as Partial<ProjectMember>[],
    objectives: [''],
    scope: '',
    budget: '',
    riskAssessment: ''
  });

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const projectData: Partial<Project> = {
        name: formData.name,
        description: formData.description,
        icon: formData.icon,
        priority: formData.priority,
        status: 'planning',
        startDate: formData.startDate ? new Date(formData.startDate) : undefined,
        dueDate: formData.dueDate ? new Date(formData.dueDate) : undefined,
        teamMembers: formData.teamMembers.map(member => ({
          userId: member.userId || 'temp-user',
          role: member.role || 'editor',
          permissions: [],
          addedAt: new Date(),
          addedBy: 'current-user'
        })) as ProjectMember[],
        attachedFiles: [],
        tools: [],
        pages: [],
        settings: {
          isPublic: false,
          allowGuests: false,
          requireApproval: false,
          notifications: {
            milestones: true,
            deadlines: true,
            aiUpdates: true,
            teamChanges: true
          },
          aiInstructions: '',
          approvalWorkflow: {
            enabled: false,
            approvers: [],
            stages: []
          }
        }
      };

      await onCreateProject(projectData);
      onClose();
      resetForm();
    } catch (error) {
      console.error('Failed to create project:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setCurrentStep(1);
    setFormData({
      name: '',
      description: '',
      icon: 'briefcase',
      priority: 'medium',
      startDate: '',
      dueDate: '',
      teamMembers: [],
      objectives: [''],
      scope: '',
      budget: '',
      riskAssessment: ''
    });
  };

  const updateFormData = (updates: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const addObjective = () => {
    updateFormData({ objectives: [...formData.objectives, ''] });
  };

  const removeObjective = (index: number) => {
    const newObjectives = formData.objectives.filter((_, i) => i !== index);
    updateFormData({ objectives: newObjectives.length ? newObjectives : [''] });
  };

  const updateObjective = (index: number, value: string) => {
    const newObjectives = [...formData.objectives];
    newObjectives[index] = value;
    updateFormData({ objectives: newObjectives });
  };

  const addTeamMember = () => {
    updateFormData({ 
      teamMembers: [...formData.teamMembers, { userId: '', role: 'editor' }] 
    });
  };

  const removeTeamMember = (index: number) => {
    const newMembers = formData.teamMembers.filter((_, i) => i !== index);
    updateFormData({ teamMembers: newMembers });
  };

  const updateTeamMember = (index: number, updates: Partial<ProjectMember>) => {
    const newMembers = [...formData.teamMembers];
    newMembers[index] = { ...newMembers[index], ...updates };
    updateFormData({ teamMembers: newMembers });
  };

  const steps = [
    { id: 1, title: 'Project Overview', description: 'Basic project information' },
    { id: 2, title: 'Project Charter', description: 'Objectives and scope definition' },
    { id: 3, title: 'Team & Timeline', description: 'Resources and scheduling' }
  ];

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.name.trim() && formData.description.trim();
      case 2:
        return formData.objectives.some(obj => obj.trim()) && formData.scope.trim();
      case 3:
        return formData.startDate && formData.dueDate;
      default:
        return false;
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-white border border-gray-200 rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-start gap-4 p-6 border-b border-gray-200">
            <div className="flex-1">
              <h2 className="text-xl font-normal tracking-tighter text-gray-900">Create New Project</h2>
              <p className="text-sm text-gray-600 mt-1">
                Step {currentStep} of {steps.length}: {steps[currentStep - 1].description}
              </p>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                    currentStep >= step.id 
                      ? "bg-gray-900 text-white" 
                      : "bg-gray-100 text-gray-500"
                  )}>
                    {step.id}
                  </div>
                  <div className="ml-2">
                    <div className="text-sm font-medium text-gray-900">{step.title}</div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={cn(
                      "w-16 h-0.5 mx-4",
                      currentStep > step.id ? "bg-gray-900" : "bg-gray-200"
                    )} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {currentStep === 1 && (
              <Step1ProjectOverview 
                formData={formData} 
                updateFormData={updateFormData} 
              />
            )}
            {currentStep === 2 && (
              <Step2ProjectCharter 
                formData={formData} 
                updateFormData={updateFormData}
                addObjective={addObjective}
                removeObjective={removeObjective}
                updateObjective={updateObjective}
              />
            )}
            {currentStep === 3 && (
              <Step3TeamTimeline 
                formData={formData} 
                updateFormData={updateFormData}
                addTeamMember={addTeamMember}
                removeTeamMember={removeTeamMember}
                updateTeamMember={updateTeamMember}
              />
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={() => currentStep > 1 ? setCurrentStep(currentStep - 1) : onClose()}
            >
              {currentStep > 1 ? 'Previous' : 'Cancel'}
            </Button>

            <div className="flex items-center gap-2">
              {currentStep < steps.length ? (
                <Button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  disabled={!canProceed()}
                  className="bg-gray-900 text-white hover:bg-gray-800"
                >
                  Next
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!canProceed() || isLoading}
                  className="bg-gray-900 text-white hover:bg-gray-800"
                >
                  {isLoading ? 'Creating...' : 'Create Project'}
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

// Step 1: Project Overview
const Step1ProjectOverview: React.FC<{
  formData: any;
  updateFormData: (updates: any) => void;
}> = ({ formData, updateFormData }) => {
  const iconOptions = [
    { name: 'briefcase', component: Briefcase },
    { name: 'target', component: Target },
    { name: 'building', component: Building },
    { name: 'rocket', component: Rocket },
    { name: 'zap', component: Zap },
    { name: 'wrench', component: Wrench },
    { name: 'chart', component: BarChart3 },
    { name: 'lightbulb', component: Lightbulb },
    { name: 'trophy', component: Trophy },
    { name: 'star', component: Star }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Basic Information</h3>
        <p className="text-sm text-gray-600 mb-6">
          Provide the fundamental details about your project. This forms the foundation of your project charter.
        </p>
      </div>

      {/* Project Icon */}
      <div>
        <label className="text-sm font-medium text-gray-900 mb-2 block">Project Icon</label>
        <div className="flex gap-2 flex-wrap">
          {iconOptions.map(iconOption => (
            <button
              key={iconOption.name}
              type="button"
              onClick={() => updateFormData({ icon: iconOption.name })}
              className={cn(
                "w-10 h-10 rounded-lg border flex items-center justify-center text-lg hover:border-gray-400 transition-colors",
                formData.icon === iconOption.name 
                  ? "border-gray-900 bg-gray-50" 
                  : "border-gray-200"
              )}
            >
              <iconOption.component size={20} />
            </button>
          ))}
        </div>
      </div>

      {/* Project Name */}
      <div>
        <label className="text-sm font-medium text-gray-900 mb-2 block">Project Name *</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => updateFormData({ name: e.target.value })}
          placeholder="Enter project name"
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20"
        />
      </div>

      {/* Project Description */}
      <div>
        <label className="text-sm font-medium text-gray-900 mb-2 block">Project Description *</label>
        <textarea
          value={formData.description}
          onChange={(e) => updateFormData({ description: e.target.value })}
          placeholder="Describe the project purpose and what it aims to achieve"
          rows={4}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20 resize-none"
        />
      </div>

      {/* Priority */}
      <div>
        <label className="text-sm font-medium text-gray-900 mb-2 block">Priority Level</label>
        <select
          value={formData.priority}
          onChange={(e) => updateFormData({ priority: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>
    </div>
  );
};

// Step 2: Project Charter (Initiation Phase)
const Step2ProjectCharter: React.FC<{
  formData: any;
  updateFormData: (updates: any) => void;
  addObjective: () => void;
  removeObjective: (index: number) => void;
  updateObjective: (index: number, value: string) => void;
}> = ({ formData, updateFormData, addObjective, removeObjective, updateObjective }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Project Charter</h3>
        <p className="text-sm text-gray-600 mb-6">
          Define the project objectives, scope, and business case. This creates your formal project charter document.
        </p>
      </div>

      {/* Project Objectives */}
      <div>
        <label className="text-sm font-medium text-gray-900 mb-2 block">Project Objectives *</label>
        <p className="text-xs text-gray-600 mb-3">
          What specific outcomes will this project deliver?
        </p>
        <div className="space-y-2">
          {formData.objectives.map((objective: string, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={objective}
                onChange={(e) => updateObjective(index, e.target.value)}
                placeholder={`Objective ${index + 1}`}
                className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20"
              />
              {formData.objectives.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeObjective(index)}
                >
                  <Minus className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addObjective}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Objective
          </Button>
        </div>
      </div>

      {/* Project Scope */}
      <div>
        <label className="text-sm font-medium text-gray-900 mb-2 block">Project Scope *</label>
        <p className="text-xs text-gray-600 mb-3">
          Define what is included and excluded from this project
        </p>
        <textarea
          value={formData.scope}
          onChange={(e) => updateFormData({ scope: e.target.value })}
          placeholder="Describe the project boundaries, deliverables, and what is out of scope"
          rows={4}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20 resize-none"
        />
      </div>

      {/* Budget Estimation */}
      <div>
        <label className="text-sm font-medium text-gray-900 mb-2 block">Budget Estimate</label>
        <input
          type="text"
          value={formData.budget}
          onChange={(e) => updateFormData({ budget: e.target.value })}
          placeholder="e.g., $50,000 or 500 hours"
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20"
        />
      </div>

      {/* Risk Assessment */}
      <div>
        <label className="text-sm font-medium text-gray-900 mb-2 block">Initial Risk Assessment</label>
        <textarea
          value={formData.riskAssessment}
          onChange={(e) => updateFormData({ riskAssessment: e.target.value })}
          placeholder="Identify potential risks and challenges for this project"
          rows={3}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20 resize-none"
        />
      </div>
    </div>
  );
};

// Step 3: Team & Timeline
const Step3TeamTimeline: React.FC<{
  formData: any;
  updateFormData: (updates: any) => void;
  addTeamMember: () => void;
  removeTeamMember: (index: number) => void;
  updateTeamMember: (index: number, updates: any) => void;
}> = ({ formData, updateFormData, addTeamMember, removeTeamMember, updateTeamMember }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Team & Timeline</h3>
        <p className="text-sm text-gray-600 mb-6">
          Define project timeline and assign team members. This forms your resource plan.
        </p>
      </div>

      {/* Timeline */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-900 mb-2 block">Start Date *</label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => updateFormData({ startDate: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-900 mb-2 block">Due Date *</label>
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) => updateFormData({ dueDate: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20"
          />
        </div>
      </div>

      {/* Team Members */}
      <div>
        <label className="text-sm font-medium text-gray-900 mb-2 block">Team Members</label>
        <p className="text-xs text-gray-600 mb-3">
          Add team members and define their roles
        </p>
        <div className="space-y-2">
          {formData.teamMembers.map((member: any, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={member.userId || ''}
                onChange={(e) => updateTeamMember(index, { userId: e.target.value })}
                placeholder="Email or username"
                className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20"
              />
              <select
                value={member.role || 'editor'}
                onChange={(e) => updateTeamMember(index, { role: e.target.value })}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/20"
              >
                <option value="owner">Owner</option>
                <option value="admin">Admin</option>
                <option value="editor">Editor</option>
                <option value="viewer">Viewer</option>
              </select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => removeTeamMember(index)}
              >
                <Minus className="w-4 h-4" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addTeamMember}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Team Member
          </Button>
        </div>
      </div>
    </div>
  );
};
