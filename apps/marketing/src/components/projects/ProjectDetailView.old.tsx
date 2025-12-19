import React, { useState } from 'react';
import { ArrowLeft, Calendar, Users, Target, AlertTriangle, CheckCircle, Clock, Plus, Edit3, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/workspace';

interface ProjectDetailViewProps {
  project: Project;
  onBack: () => void;
  onUpdateProject: (projectData: Partial<Project>) => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  onBack
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'initiation' | 'planning' | 'execution' | 'monitoring' | 'closure'>('overview');

  // Safety check - if project is undefined/null, render error state
  if (!project) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-normal tracking-tighter text-gray-900 mb-2">Project not found</h2>
          <p className="text-sm text-gray-600 mb-4">The requested project could not be loaded.</p>
          <Button 
            onClick={() => {
              console.log('Back button clicked in error state');
              onBack();
            }} 
            variant="outline"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Projects
          </Button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview' as const, name: 'Overview', icon: Target },
    { id: 'initiation' as const, name: 'Initiation', icon: Plus },
    { id: 'planning' as const, name: 'Planning', icon: Calendar },
    { id: 'execution' as const, name: 'Execution', icon: CheckCircle },
    { id: 'monitoring' as const, name: 'Monitoring', icon: AlertTriangle },
    { id: 'closure' as const, name: 'Closure', icon: Clock }
  ];

  const getPriorityColor = (priority: Project['priority']) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'on-hold': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'planning': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'review': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="hover:bg-gray-100"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Projects
            </Button>
          </div>
        </div>
        
        <div className="mt-4">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">{project.icon}</span>
            <h1 className="text-2xl font-normal tracking-tighter text-gray-900">{project.name}</h1>
            <span className={cn(
              "px-2 py-1 text-xs font-medium rounded-md border",
              getPriorityColor(project.priority)
            )}>
              {project.priority}
            </span>
            <span className={cn(
              "px-2 py-1 text-xs font-medium rounded-md border",
              getStatusColor(project.status)
            )}>
              {project.status}
            </span>
          </div>
          <p className="text-sm text-gray-600 max-w-3xl">{project.description}</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 bg-white px-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm",
                  activeTab === tab.id
                    ? "border-gray-900 text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                )}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'overview' && <OverviewTab project={project} />}
        {activeTab === 'initiation' && <InitiationTab project={project} />}
        {activeTab === 'planning' && <PlanningTab project={project} />}
        {activeTab === 'execution' && <ExecutionTab project={project} />}
        {activeTab === 'monitoring' && <MonitoringTab project={project} />}
        {activeTab === 'closure' && <ClosureTab project={project} />}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ project: Project }> = ({ project }) => {
  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project Stats */}
        <div className="lg:col-span-2 space-y-6">
          {/* Key Metrics */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Project Metrics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-normal tracking-tighter text-gray-900">75%</div>
                <div className="text-sm text-gray-600">Complete</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-normal tracking-tighter text-gray-900">12</div>
                <div className="text-sm text-gray-600">Tasks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-normal tracking-tighter text-gray-900">5</div>
                <div className="text-sm text-gray-600">Members</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-normal tracking-tighter text-gray-900">3</div>
                <div className="text-sm text-gray-600">Days Left</div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {[
                { user: 'Alice Johnson', action: 'completed task "Design wireframes"', time: '2 hours ago' },
                { user: 'Bob Smith', action: 'added new milestone', time: '4 hours ago' },
                { user: 'Carol Davis', action: 'updated project timeline', time: '1 day ago' }
              ].map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    <Users className="h-4 w-4 text-gray-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-900">{activity.user} {activity.action}</div>
                    <div className="text-xs text-gray-600">{activity.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Project Details */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Project Details</h4>
            <div className="space-y-3">
              <div>
                <div className="text-xs text-gray-600">Start Date</div>
                <div className="text-sm text-gray-900">
                  {project.startDate ? (
                    typeof project.startDate === 'string' ? project.startDate : project.startDate.toLocaleDateString()
                  ) : 'Not set'}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-600">Due Date</div>
                <div className="text-sm text-gray-900">
                  {project.dueDate ? (
                    typeof project.dueDate === 'string' ? project.dueDate : project.dueDate.toLocaleDateString()
                  ) : 'Not set'}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-600">Budget</div>
                <div className="text-sm text-gray-900">$50,000</div>
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Team Members</h4>
            <div className="space-y-2">
              {project.teamMembers?.slice(0, 5).map((member: any, index: number) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                    <Users className="h-3 w-3 text-gray-600" />
                  </div>
                  <div className="text-sm text-gray-900">{member.userId || member.name || 'Unknown'}</div>
                  <div className="text-xs text-gray-600 ml-auto">{member.role}</div>
                </div>
              )) || (
                <div className="text-sm text-gray-600">No team members assigned</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Initiation Tab Component
const InitiationTab: React.FC<{ project: Project }> = () => {
  return (
    <div className="p-6 space-y-8">
      <div className="max-w-4xl">
        {/* Project Charter Header */}
        <div className="mb-8">
          <h3 className="text-xl font-normal tracking-tighter text-gray-900 mb-2">Project Charter</h3>
          <p className="text-sm text-gray-600">
            This document formally authorizes the project and provides the project manager with the authority to apply organizational resources to project activities.
          </p>
        </div>

        <div className="space-y-8">
          {/* Executive Summary */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Executive Summary</h4>
            <div className="prose prose-sm max-w-none">
              <p className="text-sm text-gray-900 leading-relaxed mb-4">
                This project aims to enhance our digital platform capabilities to better serve our growing customer base and improve operational efficiency. 
                The initiative will focus on user experience improvements, performance optimization, and feature expansion to maintain our competitive edge in the market.
              </p>
              <p className="text-sm text-gray-900 leading-relaxed">
                The project is expected to deliver measurable improvements in user engagement, system performance, and business outcomes within the defined timeline and budget constraints.
              </p>
            </div>
          </div>

          {/* Project Objectives & Success Criteria */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Project Objectives & Success Criteria</h4>
            <div className="space-y-4">
              <div>
                <h5 className="text-sm font-medium text-gray-900 mb-3">Primary Objectives:</h5>
                <div className="space-y-2">
                  {[
                    "Increase user engagement metrics by 25% within 6 months of launch",
                    "Improve system performance with page load times under 2 seconds",
                    "Enhance user satisfaction scores to maintain 4.5+ rating",
                    "Expand platform capabilities to support 50% more concurrent users"
                  ].map((objective, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded border border-gray-300 mt-0.5 flex items-center justify-center">
                        <CheckCircle className="h-3 w-3 text-gray-400" />
                      </div>
                      <span className="text-sm text-gray-900">{objective}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h5 className="text-sm font-medium text-gray-900 mb-3">Key Performance Indicators:</h5>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-gray-200">
                      <tr>
                        <th className="text-left py-2 text-gray-900 font-medium">Metric</th>
                        <th className="text-left py-2 text-gray-900 font-medium">Current Baseline</th>
                        <th className="text-left py-2 text-gray-900 font-medium">Target</th>
                        <th className="text-left py-2 text-gray-900 font-medium">Measurement Method</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      <tr>
                        <td className="py-2 text-gray-900">Daily Active Users</td>
                        <td className="py-2 text-gray-600">12,500</td>
                        <td className="py-2 text-gray-900">15,625</td>
                        <td className="py-2 text-gray-600">Analytics Dashboard</td>
                      </tr>
                      <tr>
                        <td className="py-2 text-gray-900">Page Load Time</td>
                        <td className="py-2 text-gray-600">3.2 seconds</td>
                        <td className="py-2 text-gray-900">&lt; 2.0 seconds</td>
                        <td className="py-2 text-gray-600">Performance Monitoring</td>
                      </tr>
                      <tr>
                        <td className="py-2 text-gray-900">User Satisfaction</td>
                        <td className="py-2 text-gray-600">4.2/5.0</td>
                        <td className="py-2 text-gray-900">4.5/5.0</td>
                        <td className="py-2 text-gray-600">User Surveys</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Project Scope Statement */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Project Scope Statement</h4>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h5 className="text-sm font-medium text-green-800 mb-3">✓ In Scope</h5>
                <ul className="space-y-2">
                  {[
                    "User interface redesign and optimization",
                    "Backend performance improvements",
                    "Mobile responsiveness enhancements",
                    "Analytics dashboard integration",
                    "User onboarding flow redesign",
                    "Security audit and improvements"
                  ].map((item, index) => (
                    <li key={index} className="text-sm text-gray-900 flex items-start gap-2">
                      <span className="text-green-600 mt-1">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="text-sm font-medium text-red-800 mb-3">✗ Out of Scope</h5>
                <ul className="space-y-2">
                  {[
                    "Mobile application development",
                    "Third-party API integrations beyond specified",
                    "Hardware infrastructure changes",
                    "Legacy system migration",
                    "Training program development",
                    "Marketing campaign creation"
                  ].map((item, index) => (
                    <li key={index} className="text-sm text-gray-900 flex items-start gap-2">
                      <span className="text-red-600 mt-1">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Stakeholder Register */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Stakeholder Register</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="text-left py-2 text-gray-900 font-medium">Stakeholder</th>
                    <th className="text-left py-2 text-gray-900 font-medium">Role</th>
                    <th className="text-left py-2 text-gray-900 font-medium">Interest Level</th>
                    <th className="text-left py-2 text-gray-900 font-medium">Influence</th>
                    <th className="text-left py-2 text-gray-900 font-medium">Communication Frequency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="py-3">
                      <div>
                        <div className="text-gray-900 font-medium">Sarah Wilson</div>
                        <div className="text-gray-600 text-xs">VP Product</div>
                      </div>
                    </td>
                    <td className="py-3 text-gray-900">Project Sponsor</td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">High</span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">High</span>
                    </td>
                    <td className="py-3 text-gray-600">Weekly</td>
                  </tr>
                  <tr>
                    <td className="py-3">
                      <div>
                        <div className="text-gray-900 font-medium">Mike Chen</div>
                        <div className="text-gray-600 text-xs">Product Manager</div>
                      </div>
                    </td>
                    <td className="py-3 text-gray-900">Product Owner</td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">High</span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">Medium</span>
                    </td>
                    <td className="py-3 text-gray-600">Daily</td>
                  </tr>
                  <tr>
                    <td className="py-3">
                      <div>
                        <div className="text-gray-900 font-medium">Development Team</div>
                        <div className="text-gray-600 text-xs">Engineering</div>
                      </div>
                    </td>
                    <td className="py-3 text-gray-900">Implementation</td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">Medium</span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">Medium</span>
                    </td>
                    <td className="py-3 text-gray-600">Daily</td>
                  </tr>
                  <tr>
                    <td className="py-3">
                      <div>
                        <div className="text-gray-900 font-medium">End Users</div>
                        <div className="text-gray-600 text-xs">Customer Base</div>
                      </div>
                    </td>
                    <td className="py-3 text-gray-900">Beneficiary</td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">High</span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">Low</span>
                    </td>
                    <td className="py-3 text-gray-600">As needed</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Budget & Resource Allocation */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Budget & Resource Allocation</h4>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h5 className="text-sm font-medium text-gray-900 mb-3">Budget Breakdown</h5>
                <div className="space-y-3">
                  {[
                    { category: "Development Resources", amount: "$32,000", percentage: 64 },
                    { category: "Design & UX", amount: "$8,000", percentage: 16 },
                    { category: "Testing & QA", amount: "$6,000", percentage: 12 },
                    { category: "Project Management", amount: "$4,000", percentage: 8 }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-sm text-gray-900">{item.category}</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                          <div 
                            className="bg-gray-900 h-2 rounded-full" 
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="ml-4 text-sm font-medium text-gray-900">{item.amount}</div>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between text-sm font-medium text-gray-900">
                      <span>Total Project Budget</span>
                      <span>$50,000</span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h5 className="text-sm font-medium text-gray-900 mb-3">Resource Requirements</h5>
                <div className="space-y-2">
                  {[
                    { role: "Project Manager", allocation: "100%", duration: "3 months" },
                    { role: "Senior Developer", allocation: "100%", duration: "3 months" },
                    { role: "Frontend Developer", allocation: "100%", duration: "2.5 months" },
                    { role: "UX Designer", allocation: "50%", duration: "1.5 months" },
                    { role: "QA Engineer", allocation: "75%", duration: "1 month" }
                  ].map((resource, index) => (
                    <div key={index} className="bg-white rounded p-3 border border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-900">{resource.role}</span>
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{resource.allocation}</span>
                      </div>
                      <div className="text-xs text-gray-600 mt-1">{resource.duration}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Planning Tab Component
const PlanningTab: React.FC<{ project: Project }> = () => {
  return (
    <div className="p-6 space-y-8">
      <div className="max-w-6xl">
        {/* Planning Header */}
        <div className="mb-8">
          <h3 className="text-xl font-normal tracking-tighter text-gray-900 mb-2">Project Management Plan</h3>
          <p className="text-sm text-gray-600">
            This comprehensive plan defines how the project will be executed, monitored, controlled, and closed. 
            It integrates all subsidiary management plans and baselines.
          </p>
        </div>
        
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Work Breakdown Structure */}
          <div className="xl:col-span-2 space-y-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Work Breakdown Structure</h4>
              <div className="space-y-4">
                {[
                  { 
                    phase: '1.0 Project Initiation', 
                    tasks: [
                      '1.1 Stakeholder Analysis',
                      '1.2 Project Charter Approval',
                      '1.3 Initial Risk Assessment',
                      '1.4 Team Formation'
                    ],
                    completed: 4,
                    total: 4,
                    status: 'completed'
                  },
                  { 
                    phase: '2.0 Requirements & Design', 
                    tasks: [
                      '2.1 Requirements Gathering',
                      '2.2 System Architecture Design',
                      '2.3 UI/UX Mockups',
                      '2.4 Technical Specifications',
                      '2.5 Design Review & Approval'
                    ],
                    completed: 3,
                    total: 5,
                    status: 'in-progress'
                  },
                  { 
                    phase: '3.0 Development Phase', 
                    tasks: [
                      '3.1 Environment Setup',
                      '3.2 Frontend Development',
                      '3.3 Backend Development',
                      '3.4 Database Implementation',
                      '3.5 API Integration',
                      '3.6 Code Review Process'
                    ],
                    completed: 1,
                    total: 6,
                    status: 'planned'
                  },
                  { 
                    phase: '4.0 Testing & Quality Assurance', 
                    tasks: [
                      '4.1 Unit Testing',
                      '4.2 Integration Testing',
                      '4.3 User Acceptance Testing',
                      '4.4 Performance Testing',
                      '4.5 Security Testing'
                    ],
                    completed: 0,
                    total: 5,
                    status: 'planned'
                  },
                  { 
                    phase: '5.0 Deployment & Closure', 
                    tasks: [
                      '5.1 Production Deployment',
                      '5.2 User Training',
                      '5.3 Documentation Handover',
                      '5.4 Project Closure Report'
                    ],
                    completed: 0,
                    total: 4,
                    status: 'planned'
                  }
                ].map((phase, index) => (
                  <div key={index} className="bg-white rounded border border-gray-200 overflow-hidden">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-3 h-3 rounded-full",
                            phase.status === 'completed' ? 'bg-green-500' :
                            phase.status === 'in-progress' ? 'bg-blue-500' : 'bg-gray-300'
                          )} />
                          <h5 className="text-sm font-medium text-gray-900">{phase.phase}</h5>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-gray-600">{phase.completed}/{phase.total} tasks</span>
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className={cn(
                                "h-2 rounded-full",
                                phase.status === 'completed' ? 'bg-green-500' :
                                phase.status === 'in-progress' ? 'bg-blue-500' : 'bg-gray-400'
                              )}
                              style={{ width: `${(phase.completed / phase.total) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {phase.tasks.map((task, taskIndex) => (
                          <div key={taskIndex} className="flex items-center gap-2 text-sm">
                            <div className={cn(
                              "w-4 h-4 rounded border flex items-center justify-center",
                              taskIndex < phase.completed ? 'bg-green-100 border-green-300' : 'border-gray-300'
                            )}>
                              {taskIndex < phase.completed && (
                                <CheckCircle className="h-2.5 w-2.5 text-green-600" />
                              )}
                            </div>
                            <span className={cn(
                              taskIndex < phase.completed ? 'text-gray-600 line-through' : 'text-gray-900'
                            )}>
                              {task}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Schedule Management */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Project Timeline & Milestones</h4>
              <div className="space-y-4">
                {[
                  { milestone: 'Project Kickoff', date: '2025-01-08', status: 'completed', phase: 'Initiation' },
                  { milestone: 'Requirements Sign-off', date: '2025-01-22', status: 'completed', phase: 'Planning' },
                  { milestone: 'Design Approval', date: '2025-02-05', status: 'in-progress', phase: 'Planning' },
                  { milestone: 'Development Complete', date: '2025-03-15', status: 'pending', phase: 'Execution' },
                  { milestone: 'Testing Complete', date: '2025-03-28', status: 'pending', phase: 'Monitoring' },
                  { milestone: 'Go-Live', date: '2025-04-01', status: 'pending', phase: 'Closure' }
                ].map((milestone, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-white rounded border border-gray-200">
                    <div className={cn(
                      "w-3 h-3 rounded-full flex-shrink-0",
                      milestone.status === 'completed' ? 'bg-green-500' :
                      milestone.status === 'in-progress' ? 'bg-blue-500' : 'bg-gray-300'
                    )} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900">{milestone.milestone}</div>
                      <div className="text-xs text-gray-600">{milestone.phase} Phase</div>
                    </div>
                    <div className="text-sm text-gray-900">{milestone.date}</div>
                    <div className={cn(
                      "px-2 py-1 text-xs rounded",
                      milestone.status === 'completed' ? 'bg-green-100 text-green-800' :
                      milestone.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    )}>
                      {milestone.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar - Risk & Resource Management */}
          <div className="space-y-6">
            {/* Risk Management Plan */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Risk Register</h4>
              <div className="space-y-3">
                {[
                  { 
                    risk: 'Resource Availability', 
                    probability: 'Medium', 
                    impact: 'High', 
                    status: 'Active',
                    owner: 'PM',
                    mitigation: 'Cross-train team members'
                  },
                  { 
                    risk: 'Scope Creep', 
                    probability: 'High', 
                    impact: 'High', 
                    status: 'Monitoring',
                    owner: 'PM',
                    mitigation: 'Change control process'
                  },
                  { 
                    risk: 'Technology Changes', 
                    probability: 'Low', 
                    impact: 'Medium', 
                    status: 'Accepted',
                    owner: 'Tech Lead',
                    mitigation: 'Flexible architecture'
                  }
                ].map((risk, index) => (
                  <div key={index} className="p-3 bg-white rounded border border-gray-200">
                    <div className="text-sm font-medium text-gray-900 mb-2">{risk.risk}</div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-2">
                      <div>Probability: <span className="text-gray-900">{risk.probability}</span></div>
                      <div>Impact: <span className="text-gray-900">{risk.impact}</span></div>
                      <div>Owner: <span className="text-gray-900">{risk.owner}</span></div>
                      <div className="col-span-2">
                        <span className={cn(
                          "px-2 py-1 rounded text-xs",
                          risk.status === 'Active' ? 'bg-red-100 text-red-800' :
                          risk.status === 'Monitoring' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        )}>
                          {risk.status}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Mitigation:</span> {risk.mitigation}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Resource Management */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Resource Allocation</h4>
              <div className="space-y-3">
                {[
                  { name: 'Project Manager', allocation: 100, duration: '12 weeks', cost: '$4,000' },
                  { name: 'Senior Developer', allocation: 100, duration: '10 weeks', cost: '$15,000' },
                  { name: 'Frontend Dev', allocation: 100, duration: '8 weeks', cost: '$12,000' },
                  { name: 'UX Designer', allocation: 50, duration: '6 weeks', cost: '$6,000' },
                  { name: 'QA Engineer', allocation: 75, duration: '4 weeks', cost: '$4,500' }
                ].map((resource, index) => (
                  <div key={index} className="p-3 bg-white rounded border border-gray-200">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-sm font-medium text-gray-900">{resource.name}</div>
                      <div className="text-sm text-gray-900">{resource.cost}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                      <div>Allocation: <span className="text-gray-900">{resource.allocation}%</span></div>
                      <div>Duration: <span className="text-gray-900">{resource.duration}</span></div>
                    </div>
                    <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-gray-900 h-1.5 rounded-full" 
                        style={{ width: `${resource.allocation}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Communication Plan */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-4">Communication Plan</h4>
              <div className="space-y-3">
                {[
                  { meeting: 'Daily Standup', frequency: 'Daily', participants: 'Dev Team', duration: '15 min' },
                  { meeting: 'Weekly Status', frequency: 'Weekly', participants: 'Stakeholders', duration: '30 min' },
                  { meeting: 'Sprint Review', frequency: 'Bi-weekly', participants: 'All', duration: '60 min' },
                  { meeting: 'Steering Committee', frequency: 'Monthly', participants: 'Executives', duration: '45 min' }
                ].map((meeting, index) => (
                  <div key={index} className="p-3 bg-white rounded border border-gray-200">
                    <div className="text-sm font-medium text-gray-900 mb-1">{meeting.meeting}</div>
                    <div className="grid grid-cols-1 gap-1 text-xs text-gray-600">
                      <div>Frequency: <span className="text-gray-900">{meeting.frequency}</span></div>
                      <div>Participants: <span className="text-gray-900">{meeting.participants}</span></div>
                      <div>Duration: <span className="text-gray-900">{meeting.duration}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Execution Tab Component
const ExecutionTab: React.FC<{ project: Project }> = () => {
  return (
    <div className="p-6 space-y-8">
      <div className="max-w-7xl">
        {/* Execution Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-normal tracking-tighter text-gray-900 mb-2">Project Execution</h3>
            <p className="text-sm text-gray-600">
              Direct and manage project work according to the project management plan. Coordinate people and resources to carry out the work.
            </p>
          </div>
          <Button className="bg-gray-900 text-white hover:bg-gray-800">
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        </div>
        
        {/* Sprint Information */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div>
              <h4 className="text-lg font-normal tracking-tighter text-gray-900 mb-3">Current Sprint</h4>
              <div className="space-y-2">
                <div className="text-sm text-gray-900 font-medium">Sprint 3: Core Development</div>
                <div className="text-xs text-gray-600">Feb 5 - Feb 19, 2025</div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: '65%' }} />
                </div>
                <div className="text-xs text-gray-600">9 of 14 days completed</div>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Sprint Goals</h4>
              <ul className="space-y-1 text-xs text-gray-900">
                <li>• Complete user authentication system</li>
                <li>• Implement dashboard layout</li>
                <li>• Integrate analytics API</li>
                <li>• Conduct code reviews</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Team Velocity</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Story Points Completed</span>
                  <span className="text-gray-900">23/35</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Velocity Trend</span>
                  <span className="text-green-600">+12%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Burndown Rate</span>
                  <span className="text-blue-600">On Track</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Team Status</h4>
              <div className="space-y-2">
                {[
                  { name: 'Alice J.', status: 'Active', task: 'Auth System' },
                  { name: 'Bob S.', status: 'Active', task: 'API Integration' },
                  { name: 'Carol D.', status: 'Review', task: 'UI Components' }
                ].map((member, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs text-gray-900">{member.name}</span>
                    <span className="text-xs text-gray-600 ml-auto">{member.task}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h4 className="text-lg font-normal tracking-tighter text-gray-900">Task Board</h4>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {[
                { 
                  title: 'To Do', 
                  count: 8, 
                  color: 'bg-gray-100',
                  tasks: [
                    { title: 'Create user registration flow', assignee: 'Alice J.', priority: 'high', points: 5 },
                    { title: 'Setup error handling system', assignee: 'Bob S.', priority: 'medium', points: 3 },
                    { title: 'Design notification components', assignee: 'Carol D.', priority: 'low', points: 2 }
                  ]
                },
                { 
                  title: 'In Progress', 
                  count: 5, 
                  color: 'bg-blue-100',
                  tasks: [
                    { title: 'Implement user authentication', assignee: 'Alice J.', priority: 'high', points: 8 },
                    { title: 'Build analytics dashboard', assignee: 'Bob S.', priority: 'medium', points: 5 }
                  ]
                },
                { 
                  title: 'In Review', 
                  count: 3, 
                  color: 'bg-orange-100',
                  tasks: [
                    { title: 'User profile management', assignee: 'Carol D.', priority: 'medium', points: 3 },
                    { title: 'Database optimization', assignee: 'Bob S.', priority: 'high', points: 5 }
                  ]
                },
                { 
                  title: 'Done', 
                  count: 12, 
                  color: 'bg-green-100',
                  tasks: [
                    { title: 'Project setup and configuration', assignee: 'Alice J.', priority: 'high', points: 3 },
                    { title: 'Initial UI component library', assignee: 'Carol D.', priority: 'medium', points: 5 },
                    { title: 'API endpoint documentation', assignee: 'Bob S.', priority: 'low', points: 2 }
                  ]
                }
              ].map((column, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-medium text-gray-900">{column.title}</h5>
                    <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">{column.count}</span>
                  </div>
                  <div className="space-y-3">
                    {column.tasks.map((task, taskIndex) => (
                      <div key={taskIndex} className={cn(
                        "p-3 rounded-lg border-l-4 bg-white border border-gray-200",
                        task.priority === 'high' ? 'border-l-red-400' :
                        task.priority === 'medium' ? 'border-l-yellow-400' : 'border-l-green-400'
                      )}>
                        <div className="text-sm font-medium text-gray-900 mb-2">{task.title}</div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-600">{task.assignee}</span>
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "px-2 py-1 rounded",
                              task.priority === 'high' ? 'bg-red-100 text-red-800' :
                              task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            )}>
                              {task.priority}
                            </span>
                            <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{task.points}pts</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {column.tasks.length < column.count && (
                      <div className="text-xs text-gray-500 text-center py-2">
                        +{column.count - column.tasks.length} more tasks
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active Tasks Table */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-normal tracking-tighter text-gray-900">Detailed Task List</h4>
              <div className="flex items-center gap-2">
                <select className="text-sm border border-gray-200 rounded px-2 py-1">
                  <option>All Tasks</option>
                  <option>In Progress</option>
                  <option>High Priority</option>
                  <option>My Tasks</option>
                </select>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Task</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Assignee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Priority</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Progress</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {[
                  { 
                    name: 'Implement user authentication system', 
                    assignee: 'Alice Johnson', 
                    status: 'In Progress', 
                    priority: 'High',
                    dueDate: '2025-02-15',
                    progress: 75,
                    description: 'Build secure login/logout with JWT tokens'
                  },
                  { 
                    name: 'Create analytics dashboard UI', 
                    assignee: 'Bob Smith', 
                    status: 'In Progress', 
                    priority: 'Medium',
                    dueDate: '2025-02-18',
                    progress: 45,
                    description: 'Design and implement data visualization components'
                  },
                  { 
                    name: 'Setup automated testing pipeline', 
                    assignee: 'Carol Davis', 
                    status: 'To Do', 
                    priority: 'Medium',
                    dueDate: '2025-02-20',
                    progress: 0,
                    description: 'Configure CI/CD with comprehensive test coverage'
                  },
                  { 
                    name: 'Optimize database queries', 
                    assignee: 'Bob Smith', 
                    status: 'In Review', 
                    priority: 'High',
                    dueDate: '2025-02-12',
                    progress: 90,
                    description: 'Improve query performance and add indexing'
                  },
                  { 
                    name: 'User profile management features', 
                    assignee: 'Alice Johnson', 
                    status: 'To Do', 
                    priority: 'Low',
                    dueDate: '2025-02-25',
                    progress: 0,
                    description: 'Allow users to update personal information and preferences'
                  }
                ].map((task, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{task.name}</div>
                        <div className="text-xs text-gray-600 mt-1">{task.description}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                          <Users className="h-3 w-3 text-gray-600" />
                        </div>
                        <span className="text-sm text-gray-900">{task.assignee}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 text-xs font-medium rounded-md",
                        task.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                        task.status === 'In Review' ? 'bg-orange-100 text-orange-800' :
                        task.status === 'To Do' ? 'bg-gray-100 text-gray-800' :
                        'bg-green-100 text-green-800'
                      )}>
                        {task.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 text-xs font-medium rounded-md",
                        task.priority === 'High' ? 'bg-red-100 text-red-800' :
                        task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      )}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{task.dueDate}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-12 bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-500 h-1.5 rounded-full" 
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600">{task.progress}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Edit3 className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// Monitoring Tab Component
const MonitoringTab: React.FC<{ project: Project }> = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="max-w-6xl">
        <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-6">Project Monitoring</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Metrics */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-900">Performance Metrics</h4>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-900">Schedule Performance</span>
                    <span className="text-gray-900">85%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-900">Budget Utilization</span>
                    <span className="text-gray-900">72%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '72%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-900">Quality Score</span>
                    <span className="text-gray-900">92%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '92%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Risk Register */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-900">Risk Register</h4>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-3">
                {[
                  { risk: 'Resource availability', probability: 'Medium', impact: 'High', status: 'Monitoring' },
                  { risk: 'Technology changes', probability: 'Low', impact: 'Medium', status: 'Mitigated' },
                  { risk: 'Scope creep', probability: 'High', impact: 'High', status: 'Active' }
                ].map((risk, index) => (
                  <div key={index} className="p-3 bg-white rounded border">
                    <div className="text-sm font-medium text-gray-900 mb-1">{risk.risk}</div>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span>Probability: {risk.probability}</span>
                      <span>Impact: {risk.impact}</span>
                      <span className={cn(
                        "px-2 py-1 rounded",
                        risk.status === 'Active' ? 'bg-red-100 text-red-800' :
                        risk.status === 'Monitoring' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      )}>
                        {risk.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Closure Tab Component
const ClosureTab: React.FC<{ project: Project }> = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="max-w-4xl">
        <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-6">Project Closure</h3>
        
        <div className="space-y-6">
          {/* Project Summary */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="text-sm font-medium text-gray-900 mb-4">Project Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-gray-600">Total Duration</div>
                <div className="text-lg font-normal tracking-tighter text-gray-900">3 months</div>
              </div>
              <div>
                <div className="text-xs text-gray-600">Final Budget</div>
                <div className="text-lg font-normal tracking-tighter text-gray-900">$48,500</div>
              </div>
              <div>
                <div className="text-xs text-gray-600">Tasks Completed</div>
                <div className="text-lg font-normal tracking-tighter text-gray-900">35/35</div>
              </div>
              <div>
                <div className="text-xs text-gray-600">Team Members</div>
                <div className="text-lg font-normal tracking-tighter text-gray-900">5</div>
              </div>
            </div>
          </div>

          {/* Lessons Learned */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Lessons Learned</h4>
            <div className="space-y-3">
              <div>
                <div className="text-sm font-medium text-gray-900">What went well:</div>
                <ul className="mt-1 text-sm text-gray-600 list-disc list-inside">
                  <li>Strong team collaboration and communication</li>
                  <li>Effective use of agile methodologies</li>
                  <li>Timely stakeholder feedback</li>
                </ul>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">Areas for improvement:</div>
                <ul className="mt-1 text-sm text-gray-600 list-disc list-inside">
                  <li>Better initial requirements gathering</li>
                  <li>More frequent progress reviews</li>
                  <li>Enhanced risk management processes</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Final Deliverables */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Final Deliverables</h4>
            <div className="space-y-2">
              {[
                'Updated dashboard design system',
                'Performance optimization report',
                'User training documentation',
                'Project closure report'
              ].map((deliverable, index) => (
                <div key={index} className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-gray-900">{deliverable}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
