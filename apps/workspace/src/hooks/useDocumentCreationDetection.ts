import { useWorkspace } from '@/store/workspace';

export interface DocumentDetectionResult {
  shouldTriggerSidePeek: boolean;
  documentType: 'financial-report' | 'tax-document' | 'analysis' | 'proposal' | 'general';
  taskTitle: string;
  taskDescription: string;
  employeeName: string;
}

/**
 * Hook to analyze user messages and detect document creation requests
 */
export function useDocumentCreationDetection() {
  const { openSidePeek, createTaskFromChat } = useWorkspace();

  const analyzeMessage = (message: string, employeeName?: string): DocumentDetectionResult | null => {
    const lowerMessage = message.toLowerCase();
    
    // Keywords that indicate document creation
    const documentKeywords = [
      'create', 'write', 'generate', 'draft', 'prepare', 'make', 'compose', 'build'
    ];
    
    const documentTypes = [
      'document', 'report', 'analysis', 'proposal', 'memo', 'summary', 'brief', 'presentation'
    ];
    
    // Check if the message contains document creation intent
    const hasDocumentIntent = documentKeywords.some(keyword => lowerMessage.includes(keyword)) &&
                             documentTypes.some(type => lowerMessage.includes(type));
    
    if (!hasDocumentIntent) return null;
    
    // Determine document type based on keywords
    let documentType: DocumentDetectionResult['documentType'] = 'general';
    
    if (lowerMessage.includes('financial') || lowerMessage.includes('revenue') || lowerMessage.includes('expense')) {
      documentType = 'financial-report';
    } else if (lowerMessage.includes('tax') || lowerMessage.includes('compliance') || lowerMessage.includes('audit')) {
      documentType = 'tax-document';
    } else if (lowerMessage.includes('analysis') || lowerMessage.includes('research') || lowerMessage.includes('study')) {
      documentType = 'analysis';
    } else if (lowerMessage.includes('proposal') || lowerMessage.includes('recommendation') || lowerMessage.includes('plan')) {
      documentType = 'proposal';
    }
    
    // Extract or generate task title
    let taskTitle = 'Document Creation Task';
    
    // Try to extract the document subject from the message
    const titleMatches = message.match(/(?:create|write|generate|draft|prepare|make|compose|build)\s+(?:a|an|the)?\s*([^.!?]+)/i);
    if (titleMatches && titleMatches[1]) {
      taskTitle = titleMatches[1].trim();
      // Capitalize first letter
      taskTitle = taskTitle.charAt(0).toUpperCase() + taskTitle.slice(1);
    }
    
    return {
      shouldTriggerSidePeek: true,
      documentType,
      taskTitle,
      taskDescription: message,
      employeeName: employeeName || 'AI Assistant'
    };
  };

  const triggerDocumentCreation = async (result: DocumentDetectionResult) => {
    // Create a task from the document creation request
    await createTaskFromChat(result.taskDescription, result.employeeName);
    // Open the side peek to show the created task
    openSidePeek();
  };

  const handleMessage = async (message: string, employeeName?: string): Promise<boolean> => {
    const result = analyzeMessage(message, employeeName);
    
    if (result?.shouldTriggerSidePeek) {
      await triggerDocumentCreation(result);
      return true; // Indicates that SidePeek was triggered
    }
    
    return false;
  };

  return {
    analyzeMessage,
    triggerDocumentCreation,
    handleMessage
  };
}

/**
 * Predefined examples for quick testing
 */
export const documentCreationExamples = [
  {
    message: "Create me a financial report for our Tax Officer",
    expectedType: 'financial-report' as const,
    description: "Creates a comprehensive financial report with revenue analysis, expenses, and tax implications"
  },
  {
    message: "Generate a market analysis document for our competitors",
    expectedType: 'analysis' as const,
    description: "Creates a detailed competitive analysis with market insights and strategic recommendations"
  },
  {
    message: "Write a compliance audit report for SOC 2 certification",
    expectedType: 'tax-document' as const,
    description: "Creates a compliance audit document with security controls and certification requirements"
  },
  {
    message: "Draft a business proposal for the new AI initiative",
    expectedType: 'proposal' as const,
    description: "Creates a comprehensive business proposal with project scope, timeline, and resource requirements"
  },
  {
    message: "Prepare a quarterly performance summary",
    expectedType: 'general' as const,
    description: "Creates a general quarterly performance document with key metrics and insights"
  }
];
