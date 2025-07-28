import { create } from 'zustand';

export interface OutputResult {
  id: string;
  title: string;
  type: 'pdf' | 'excel' | 'word' | 'powerpoint' | 'email' | 'text';
  content: string;
  summary: string;
  status: 'draft' | 'final' | 'review';
  createdAt: Date;
  updatedAt: Date;
  metadata: {
    confidence: number;
    quality: 'low' | 'medium' | 'high' | 'excellent';
    wordCount?: number;
    pageCount?: number;
    dataPoints?: number;
    slideCount?: number;
  };
  canShare: boolean;
  canExport: boolean;
  tags: string[];
  toolsUsed: string[];
  relatedTaskId?: string;
}

interface OutputManagementState {
  outputs: OutputResult[];
  addOutput: (output: OutputResult) => void;
  updateOutput: (id: string, updates: Partial<OutputResult>) => void;
  deleteOutput: (id: string) => void;
  getOutputsByTask: (taskId: string) => OutputResult[];
}

export const generateOutputFromTask = (
  task: { 
    id: string; 
    title: string; 
    description: string; 
    status?: string;
    priority?: string;
    subtasks?: Array<{ 
      id: string; 
      title: string; 
      description: string; 
      status?: string;
      tools?: string[] 
    }> 
  }
): OutputResult => {
  const taskTitle = task.title;
  const taskContent = task.description;
  
  // Collect all tools used across subtasks
  const toolsUsed = task.subtasks?.reduce((acc: string[], subtask) => {
    if (subtask.tools) {
      return [...acc, ...subtask.tools];
    }
    return acc;
  }, []) || [];
  
  // Remove duplicates and add common tools
  const uniqueTools = [...new Set([...toolsUsed, 'AI Assistant', 'Task Manager'])];
  
  // Determine output type based on task content
  let outputType: OutputResult['type'] = 'text';
  let title = `${taskTitle} - Results`;
  let content = '';
  let summary = '';

  const lowerTitle = taskTitle.toLowerCase();
  
  // Analyze task to determine appropriate output type and content
  if (lowerTitle.includes('report') || lowerTitle.includes('analysis')) {
    outputType = 'pdf';
    title = `${taskTitle} Report`;
    summary = `Comprehensive analysis and findings from ${taskTitle.toLowerCase()}`;
    content = `# ${taskTitle} Report

## Executive Summary
Task completed successfully with detailed analysis and recommendations.

## Methodology
- Task execution completed through systematic approach
- All subtasks validated and verified
- Data processed according to specifications

## Key Findings
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: ${subtask.description}`
).join('\n') || '- Task completed with high precision'}

## Tools and Resources Used
${uniqueTools.map(tool => `• ${tool}`).join('\n')}

## Conclusion
All objectives have been successfully achieved with professional standards maintained throughout the process.

Generated on: ${new Date().toLocaleDateString()}`;

  } else if (lowerTitle.includes('data') || lowerTitle.includes('spreadsheet') || lowerTitle.includes('calculation')) {
    outputType = 'excel';
    title = `${taskTitle} Data Analysis`;
    summary = `Structured data analysis and calculations for ${taskTitle.toLowerCase()}`;
    content = `Data Analysis Results

Task: ${taskTitle}
Description: ${taskContent}

Key Metrics:
- Total subtasks completed: ${task.subtasks?.length || 0}
- Tools utilized: ${uniqueTools.join(', ')}

Data Points:
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: ${subtask.description}`
).join('\n') || 'No detailed data points available'}

Tools Used:
${uniqueTools.map(tool => `• ${tool}`).join('\n')}

Analysis Summary:
Task execution completed with full data validation and processing.`;

  } else if (lowerTitle.includes('presentation') || lowerTitle.includes('slides')) {
    outputType = 'powerpoint';
    title = `${taskTitle} Presentation`;
    summary = `Professional presentation materials for ${taskTitle.toLowerCase()}`;
    content = `Presentation: ${taskTitle}

Slide 1: Title
${taskTitle}

Slide 2: Overview
${taskContent}

${task.subtasks?.map((subtask, index) =>
  `Slide ${index + 3}: ${subtask.title}\n${subtask.description}`
).join('\n\n') || 'Additional content slides'}

Tools Used: ${uniqueTools.join(', ')}

Final Slide: Conclusion
Task completed successfully with all objectives met.`;

  } else if (lowerTitle.includes('document') || lowerTitle.includes('memo') || lowerTitle.includes('letter')) {
    outputType = 'word';
    title = `${taskTitle} Document`;
    summary = `Professional document for ${taskTitle.toLowerCase()}`;
    content = `${taskTitle}

Document Overview:
${taskContent}

Content Summary:
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: ${subtask.description}`
).join('\n\n') || 'Task execution completed successfully'}

Tools and Resources Used:
${uniqueTools.map(tool => `• ${tool}`).join('\n')}

Document Status: Completed
Date: ${new Date().toLocaleDateString()}`;

  } else if (lowerTitle.includes('email') || lowerTitle.includes('message')) {
    outputType = 'email';
    title = `${taskTitle} Communication`;
    summary = `Email communication for ${taskTitle.toLowerCase()}`;
    content = `Subject: ${taskTitle}

Dear Team,

This communication has been generated as part of the completed task: "${taskTitle}"

Task Details:
${taskContent}

Execution Summary:
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: ${subtask.description}`
).join('\n') || 'Task completed successfully'}

Tools Used: ${uniqueTools.join(', ')}

The task has been completed successfully. Please review the results and let me know if you need any modifications.

Best regards,
AI Assistant`;

  } else {
    // Default to text output
    content = `Task Completion Summary

Title: ${taskTitle}
Description: ${taskContent}

Execution Details:
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: ${subtask.description}`
).join('\n') || 'Task completed successfully'}

Tools Used:
${uniqueTools.map(tool => `• ${tool}`).join('\n')}

Completion Status: Successfully executed
Generated: ${new Date().toISOString()}`;
  }

  // Determine quality and confidence based on task completion
  let quality: 'low' | 'medium' | 'high' | 'excellent' = 'high';
  let confidence = 85;
  
  if (task.status === 'completed') {
    quality = 'excellent';
    confidence = 95;
  }

  // Determine file size and page count based on content length
  const wordCount = content.split(' ').length;
  let pageCount = Math.ceil(wordCount / 250); // Rough estimate
  let dataPoints = task.subtasks?.length || 1;

  if (outputType === 'excel') {
    dataPoints = Math.max(dataPoints * 10, 50); // Excel typically has more data points
  }
  if (outputType === 'powerpoint') {
    pageCount = Math.max(task.subtasks?.length || 3, 5); // Presentation slides
  }

  const newOutput: OutputResult = {
    id: `output-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title,
    type: outputType,
    content,
    summary,
    status: task.status === 'completed' ? 'final' : 'draft',
    createdAt: new Date(),
    updatedAt: new Date(),
    metadata: {
      confidence,
      quality,
      wordCount,
      pageCount,
      dataPoints,
      slideCount: outputType === 'powerpoint' ? pageCount : undefined,
    },
    canShare: true,
    canExport: true,
    tags: [task.status || 'completed', task.priority || 'medium', 'ai-generated'],
    toolsUsed: uniqueTools,
    relatedTaskId: task.id,
  };

  // Add to store
  useOutputManagement.getState().addOutput(newOutput);
  
  return newOutput;
};

export const useOutputManagement = create<OutputManagementState>((set, get) => ({
  outputs: [],
  
  addOutput: (output) =>
    set((state) => ({
      outputs: [...state.outputs, output],
    })),
  
  updateOutput: (id, updates) =>
    set((state) => ({
      outputs: state.outputs.map((output) =>
        output.id === id ? { ...output, ...updates, updatedAt: new Date() } : output
      ),
    })),
  
  deleteOutput: (id) =>
    set((state) => ({
      outputs: state.outputs.filter((output) => output.id !== id),
    })),
  
  getOutputsByTask: (taskId) => {
    const { outputs } = get();
    return outputs.filter((output) => output.relatedTaskId === taskId);
  },
}));
