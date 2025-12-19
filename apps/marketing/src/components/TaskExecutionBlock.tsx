import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircledIcon, 
  DotFilledIcon,
  FileTextIcon
} from '@radix-ui/react-icons';
import { Download, ExternalLink, Database, BarChart3, Shield, Brain, Calculator, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
// @ts-ignore - jsPDF types not available
import jsPDF from 'jspdf';

interface ExecutionStep {
  text: string;
  status: 'pending' | 'running' | 'completed';
  icon: React.ComponentType<{ className?: string }>;
  duration: number;
  connectionType?: string;
  connectionName?: string;
  connectionUrl?: string;
  documentOutput?: string;
}

interface TaskExecution {
  id: string;
  aiEmployeeName: string;
  taskTitle: string;
  taskDescription: string;
  status: 'working' | 'completed' | 'error';
  startTime: Date;
  currentStepIndex: number;
}

interface TaskExecutionBlockProps {
  execution?: TaskExecution;
  compact?: boolean;
  onComplete?: (summary: string, deliverables: string[]) => void;
}

const TaskExecutionBlock: React.FC<TaskExecutionBlockProps> = ({ 
  execution,
  compact = false,
  onComplete
}) => {
  // Default execution for demo
  const defaultExecution: TaskExecution = {
    id: 'exec_001',
    aiEmployeeName: 'Cy Operations',
    taskTitle: 'Enterprise Workflow Efficiency Audit',
    taskDescription: 'Comprehensive analysis and optimization of operational workflows for improved efficiency and cost reduction',
    status: 'working',
    startTime: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
    currentStepIndex: 2
  };

  const currentExecution = execution || defaultExecution;
  const [steps, setSteps] = useState<ExecutionStep[]>([
    {
      text: 'Connecting to enterprise data sources',
      status: 'completed',
      icon: Database,
      duration: 1200,
      connectionType: 'Database',
      connectionName: 'Enterprise ERP',
      connectionUrl: 'postgresql://prod-db.company.com'
    },
    {
      text: 'Analyzing current workflow patterns',
      status: 'completed', 
      icon: BarChart3,
      duration: 2400,
      connectionType: 'Analytics',
      connectionName: 'Workflow Analytics',
      connectionUrl: 'https://analytics.company.com/workflows'
    },
    {
      text: 'Identifying optimization opportunities',
      status: 'running',
      icon: Brain,
      duration: 3600,
      connectionType: 'AI Analysis',
      connectionName: 'Optimization Engine'
    },
    {
      text: 'Calculating efficiency improvements',
      status: 'pending',
      icon: Calculator,
      duration: 1800,
      connectionType: 'Calculation',
      connectionName: 'ROI Calculator'
    },
    {
      text: 'Validating compliance requirements',
      status: 'pending',
      icon: Shield,
      duration: 2000,
      connectionType: 'Compliance',
      connectionName: 'Regulatory Database'
    },
    {
      text: 'Generating executive summary',
      status: 'pending',
      icon: FileTextIcon,
      duration: 1500,
      documentOutput: 'Executive Summary Report.pdf'
    },
    {
      text: 'Scheduling implementation timeline',
      status: 'pending',
      icon: Calendar,
      duration: 1000
    }
  ]);

  const [taskStatus, setTaskStatus] = useState<'working' | 'completed' | 'error'>('working');
  const [currentStepIndex, setCurrentStepIndex] = useState(2);

  // Auto-advance steps for demo
  useEffect(() => {
    const interval = setInterval(() => {
      setSteps(prevSteps => prevSteps.map((step, index) => 
        index < currentStepIndex 
          ? { ...step, status: 'completed' as const }
          : index === currentStepIndex
          ? { ...step, status: 'running' as const }
          : step
      ));

      if (currentStepIndex < steps.length - 1) {
        setTimeout(() => setCurrentStepIndex(prev => prev + 1), 3000);
      } else if (taskStatus === 'working') {
        setTimeout(() => {
          setTaskStatus('completed');
          setSteps(prevSteps => prevSteps.map(step => ({ ...step, status: 'completed' as const })));
          
          // Call completion callback with demo data
          if (onComplete) {
            onComplete(
              'Identified 3 major workflow optimization opportunities with potential 35% efficiency improvement and $2.4M annual savings.',
              ['Executive Summary Report.pdf', 'Implementation Timeline.xlsx', 'ROI Analysis.pdf']
            );
          }
        }, 2000);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [currentStepIndex, steps.length, taskStatus, onComplete]);

  const generateHighQualityPDF = () => {
    const doc = new jsPDF('p', 'mm', 'a4');
    
    // Company colors
    const darkBlue = [25, 45, 85];
    const accentBlue = [59, 130, 246];
    const mediumBlue = [107, 114, 128];
    
    // Page dimensions
    const pageWidth = 210;
    const margin = 20;
    const contentWidth = pageWidth - (2 * margin);
    let yPosition = margin;

    // Header section
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(darkBlue[0], darkBlue[1], darkBlue[2]);
    doc.text('Cyrenza AI Task Analysis Report', margin, yPosition);
    yPosition += 10;
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(mediumBlue[0], mediumBlue[1], mediumBlue[2]);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}`, margin, yPosition);
    yPosition += 15;

    // Executive Summary
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(darkBlue[0], darkBlue[1], darkBlue[2]);
    doc.text('Executive Summary', margin, yPosition);
    yPosition += 8;
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const summary = `This comprehensive workflow analysis has identified three critical optimization opportunities that collectively offer 35% efficiency improvement potential and $2.4M in annual cost savings. The analysis leveraged advanced AI methodologies to evaluate current operational patterns, regulatory compliance requirements, and strategic implementation pathways.`;
    
    const summaryLines = doc.splitTextToSize(summary, contentWidth);
    summaryLines.forEach((line: string) => {
      doc.text(line, margin, yPosition);
      yPosition += 5;
    });
    yPosition += 12;

    // Key Findings
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(accentBlue[0], accentBlue[1], accentBlue[2]);
    doc.text('Key Findings', margin, yPosition);
    yPosition += 8;
    
    const findings = [
      '• Workflow automation potential: 42% reduction in manual processing time',
      '• Compliance optimization: Streamlined regulatory reporting with 60% time savings',
      '• Data integration opportunities: Enhanced cross-departmental collaboration efficiency',
      '• Technology stack optimization: Modern solutions for legacy system replacement'
    ];
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(darkBlue[0], darkBlue[1], darkBlue[2]);
    
    findings.forEach(finding => {
      const findingLines = doc.splitTextToSize(finding, contentWidth);
      findingLines.forEach((line: string) => {
        doc.text(line, margin, yPosition);
        yPosition += 4;
      });
      yPosition += 2;
    });

    // Save the PDF
    doc.save(`cyrenza-task-analysis-${Date.now()}.pdf`);
  };

  const downloadGeneratedDocument = () => {
    generateHighQualityPDF();
  };

  const status = currentExecution.status || taskStatus;
  const verb = status === 'working' ? 'Analyzing' : 'Completed';

  const statusConfigs = {
    working: {
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      animation: 'animate-pulse'
    },
    completed: {
      color: 'bg-green-500', 
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      animation: ''
    },
    error: {
      color: 'bg-red-500',
      bgColor: 'bg-red-50', 
      textColor: 'text-red-700',
      animation: ''
    }
  };
  
  const statusConfig = statusConfigs[status] || statusConfigs.working;

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-sm ${compact ? 'p-3' : 'p-4'}`}>
      {/* Header */}
      {!compact && (
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${statusConfig.color} ${statusConfig.animation}`} />
            <h3 className="text-sm font-semibold text-gray-900">{currentExecution.aiEmployeeName}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusConfig.bgColor} ${statusConfig.textColor} ${statusConfig.animation}`}>
              {status === 'working' ? verb : status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
            <span className="text-xs text-gray-500 ml-auto">
              {formatDistanceToNow(currentExecution.startTime, { addSuffix: true })}
            </span>
          </div>
          
          {/* Task Overview */}
          <div className="bg-gray-50 border border-gray-200 rounded p-2">
            <h4 className="text-xs font-medium text-gray-900 mb-1">{currentExecution.taskTitle}</h4>
            <p className="text-xs text-gray-700">{currentExecution.taskDescription}</p>
          </div>
        </div>
      )}

      {/* Compact Header */}
      {compact && (
        <div className="flex items-center gap-2 mb-3">
          <div className={`w-1.5 h-1.5 rounded-full ${statusConfig.color} ${statusConfig.animation}`} />
          <span className="text-xs font-medium text-gray-900">{currentExecution.aiEmployeeName}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}>
            {verb}
          </span>
        </div>
      )}

      {/* Steps */}
      <div className="space-y-2">
        {steps.map((step, index) => {
          const isCurrentStep = index === currentStepIndex && status === 'working';
          const StepIcon = step.icon;
          
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`flex items-start gap-2 p-2 rounded transition-colors ${
                isCurrentStep ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'
              }`}
            >
              <div className="mt-0.5">
                {step.status === 'completed' ? (
                  <CheckCircledIcon className="w-4 h-4 text-green-600" />
                ) : step.status === 'running' ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <DotFilledIcon className="w-4 h-4 text-blue-600" />
                  </motion.div>
                ) : (
                  <DotFilledIcon className="w-4 h-4 text-gray-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <StepIcon className={`w-3 h-3 ${
                    step.status === 'completed' ? 'text-green-600' :
                    step.status === 'running' ? 'text-blue-600' : 'text-gray-400'
                  }`} />
                  {step.status === 'running' ? (
                    <span className="text-xs text-gray-900 animate-pulse">{step.text}</span>
                  ) : (
                    <span className="text-xs text-gray-900">{step.text}</span>
                  )}
                </div>

                {/* Document Output Link */}
                {(step.status === 'completed' || taskStatus === 'completed') && step.documentOutput && (
                  <div className="mt-1">
                    <button
                      onClick={() => downloadGeneratedDocument()}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                    >
                      <Download className="w-3 h-3" />
                      Download {step.documentOutput}
                    </button>
                  </div>
                )}

                {/* Connection Info */}
                {isCurrentStep && step.connectionType && !compact && (
                  <div className="mt-1">
                    <div className="inline-flex items-center gap-1 text-xs text-gray-500">
                      <ExternalLink className="w-3 h-3" />
                      {step.connectionType}: {step.connectionName}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default TaskExecutionBlock;
