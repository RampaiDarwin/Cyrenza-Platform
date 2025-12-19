import React from 'react';
import { motion } from 'framer-motion';
import { TaskCreationMessage, TaskExecutionMessage, AnalysisResultMessage, DocumentCreationMessage } from '@/types/chat';
import TaskViewPanel from './ai-employee/TaskViewPanel';
import { User, FileText, BarChart3, Presentation, CheckCircle, Clock, ArrowRight } from 'lucide-react';

interface TaskCreationCardProps {
  message: TaskCreationMessage;
}

export const TaskCreationCard: React.FC<TaskCreationCardProps> = ({ message }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-blue-50 border border-blue-200 rounded-xl p-4 max-w-md"
    >
      <div className="flex items-start gap-3">
        <div className="bg-blue-100 p-2 rounded-lg">
          <CheckCircle className="h-5 w-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-blue-900">Task Created</h4>
            <span className="text-xs bg-blue-200 text-blue-700 px-2 py-1 rounded-full">
              {message.taskData.status}
            </span>
          </div>
          <h5 className="font-medium text-gray-900 mb-1">{message.taskData.title}</h5>
          <p className="text-sm text-gray-600 mb-2">{message.taskData.description}</p>
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-gray-500" />
            <span className="text-gray-700">{message.taskData.employeeName}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

interface TaskExecutionCardProps {
  message: TaskExecutionMessage;
}

export const TaskExecutionCard: React.FC<TaskExecutionCardProps> = ({ message }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-xl overflow-hidden max-w-2xl"
    >
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Task Execution</span>
          <ArrowRight className="h-4 w-4 text-gray-400" />
          <span className="text-sm text-gray-600">{message.taskId}</span>
        </div>
      </div>
      <div className="max-h-96 overflow-y-auto">
        <TaskViewPanel 
          status="running"
          userMessage={message.content}
        />
      </div>
    </motion.div>
  );
};

interface AnalysisResultCardProps {
  message: AnalysisResultMessage;
}

export const AnalysisResultCard: React.FC<AnalysisResultCardProps> = ({ message }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-green-50 border border-green-200 rounded-xl p-4 max-w-2xl"
    >
      <div className="flex items-start gap-3">
        <div className="bg-green-100 p-2 rounded-lg">
          <BarChart3 className="h-5 w-5 text-green-600" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-green-900 mb-3">{message.analysisData.title}</h4>
          
          <div className="mb-4">
            <h5 className="font-medium text-gray-900 mb-2">Key Insights</h5>
            <ul className="space-y-1">
              {message.analysisData.keyInsights.map((insight, index) => (
                <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-green-500 mt-1">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="font-medium text-gray-900 mb-2">Recommendations</h5>
            <ul className="space-y-1">
              {message.analysisData.recommendations.map((rec, index) => (
                <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-blue-500 mt-1">→</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

interface DocumentCreationCardProps {
  message: DocumentCreationMessage;
}

export const DocumentCreationCard: React.FC<DocumentCreationCardProps> = ({ message }) => {
  const isCompleted = message.documentData.status === 'completed';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-purple-50 border border-purple-200 rounded-xl p-4 max-w-md"
    >
      <div className="flex items-start gap-3">
        <div className="bg-purple-100 p-2 rounded-lg">
          {message.documentData.type === 'presentation' ? (
            <Presentation className="h-5 w-5 text-purple-600" />
          ) : (
            <FileText className="h-5 w-5 text-purple-600" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-purple-900">
              {isCompleted ? 'Document Ready' : 'Creating Document'}
            </h4>
            <span className={`text-xs px-2 py-1 rounded-full ${
              isCompleted 
                ? 'bg-green-200 text-green-700' 
                : 'bg-purple-200 text-purple-700'
            }`}>
              {message.documentData.status}
            </span>
          </div>
          
          <h5 className="font-medium text-gray-900 mb-2">{message.documentData.title}</h5>
          
          {!isCompleted && (
            <div className="mb-3">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Progress</span>
                <span>{message.documentData.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${message.documentData.progress}%` }}
                />
              </div>
            </div>
          )}
          
          <div className="space-y-1">
            <p className="text-xs text-gray-600 font-medium">Features:</p>
            {message.documentData.features.map((feature, index) => (
              <div key={index} className="text-xs text-gray-600 flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
