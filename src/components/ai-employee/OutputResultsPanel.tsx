import React, { useState } from 'react';
import { 
  Download, 
  Share2, 
  Copy, 
  Eye,
  FileText,
  Code,
  Target,
  Star,
  MoreHorizontal,
  ArrowUpRight,
  Clock,
  Zap,
  ExternalLink,
  MessageSquare,
  Sparkles,
  File,
  CheckCircle,
  Activity
} from 'lucide-react';
import type { OutputResult } from '@/store/outputManagement';

interface OutputResultsPanelProps {
  outputs: OutputResult[];
  onExport?: (outputId: string) => void;
  onShare?: (outputId: string) => void;
  onRate?: (outputId: string, rating: number) => void;
  onViewFull?: (output: OutputResult) => void;
  compact?: boolean;
}

const OutputResultsPanel: React.FC<OutputResultsPanelProps> = ({
  outputs,
  onExport,
  onShare,
  onRate,
  onViewFull,
  compact = false
}) => {
  const [expandedOutputs, setExpandedOutputs] = useState<Set<string>>(new Set());
  const [copySuccess, setCopySuccess] = useState<string | null>(null);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'report':
      case 'pdf':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg" 
                alt="PDF"
                className="w-6 h-6"
              />
            </div>
            <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded">PDF</span>
          </div>
        );
      case 'spreadsheet':
      case 'xlsx':
      case 'csv':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/3/34/Microsoft_Office_Excel_%282019%E2%80%93present%29.svg" 
                alt="Excel"
                className="w-6 h-6"
              />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
              {type === 'csv' ? 'CSV' : 'XLSX'}
            </span>
          </div>
        );
      case 'docx':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/f/fd/Microsoft_Office_Word_%282019%E2%80%93present%29.svg" 
                alt="Word"
                className="w-6 h-6"
              />
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">DOCX</span>
          </div>
        );
      case 'pptx':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/0/0d/Microsoft_Office_PowerPoint_%282019%E2%80%93present%29.svg" 
                alt="PowerPoint"
                className="w-6 h-6"
              />
            </div>
            <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded">PPTX</span>
          </div>
        );
      case 'code':
      case 'json':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center">
              <Code className="h-4 w-4 text-purple-600" />
            </div>
            <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded">
              {type === 'json' ? 'JSON' : 'CODE'}
            </span>
          </div>
        );
      case 'email':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/d/df/Microsoft_Office_Outlook_%282018%E2%80%93present%29.svg" 
                alt="Outlook"
                className="w-6 h-6"
              />
            </div>
            <span className="text-xs font-medium text-yellow-600 bg-yellow-50 px-2 py-1 rounded">EMAIL</span>
          </div>
        );
      case 'html':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center">
              <img 
                src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" 
                alt="HTML"
                className="w-6 h-6"
              />
            </div>
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded">HTML</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
              <File className="h-4 w-4 text-gray-600" />
            </div>
            <span className="text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded">TXT</span>
          </div>
        );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'final': return 'bg-green-100 text-green-700 border-green-200';
      case 'pending-review': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'draft': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const handleCopy = async (content: string, outputId: string, event?: React.MouseEvent) => {
    // Prevent any default behavior that might interfere
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    try {
      // Ensure we're copying only the content, not any DOM elements
      const textContent = typeof content === 'string' ? content : String(content);
      await navigator.clipboard.writeText(textContent);
      
      // Show success message
      setCopySuccess(outputId);
      setTimeout(() => setCopySuccess(null), 3000);
      
      console.log('Content copied successfully');
    } catch (err) {
      console.error('Failed to copy content:', err);
      alert('Failed to copy content to clipboard. Please try again.');
    }
  };

  const toggleExpand = (outputId: string) => {
    const newExpanded = new Set(expandedOutputs);
    if (newExpanded.has(outputId)) {
      newExpanded.delete(outputId);
    } else {
      newExpanded.add(outputId);
    }
    setExpandedOutputs(newExpanded);
  };

    const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (outputs.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Sparkles className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-sm font-medium text-gray-900 mb-1">No outputs generated yet</h3>
        <p className="text-xs text-gray-500">AI employee outputs will appear here when tasks are completed</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary-600" />
          <h3 className="font-semibold text-gray-900">
            Output Results ({outputs.length})
          </h3>
        </div>
        
        {!compact && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">
              {outputs.filter(o => o.status === 'final').length} final, {outputs.filter(o => o.status === 'draft').length} draft
            </span>
          </div>
        )}
      </div>

      {/* Output List */}
      <div className={compact ? "space-y-2" : "space-y-3"}>
        {outputs.map((output) => {
          const isExpanded = expandedOutputs.has(output.id);
          
          return (
            <div key={output.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-sm transition-shadow">
              {/* Output Header */}
              <div className={compact ? "p-3" : "p-4"}>
                <div className={`flex items-start justify-between ${compact ? "mb-2" : "mb-3"}`}>
                  <div className="flex items-start gap-3 flex-1">
                    {getTypeIcon(output.type)}
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-medium text-gray-900 line-clamp-1 ${compact ? "text-sm" : ""}`}>{output.title}</h4>
                      <p className={`text-gray-600 mt-1 line-clamp-2 ${compact ? "text-xs" : "text-sm"}`}>{output.summary}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <span className={`px-2 py-1 rounded-full font-medium border ${getStatusColor(output.status)} ${compact ? "text-xs" : "text-xs"}`}>
                      {output.status.replace('-', ' ')}
                    </span>
                    
                    {!compact && (
                      <button
                        onClick={() => toggleExpand(output.id)}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Metadata */}
                <div className={`flex items-center gap-4 text-gray-500 ${compact ? "text-xs mb-2" : "text-xs mb-3"}`}>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatDate(output.createdAt)}</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Activity className="h-3 w-3" />
                    <span>{output.metadata.confidence}% confidence</span>
                  </div>
                  
                  {output.toolsUsed && output.toolsUsed.length > 0 && (
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-gray-400">Tools:</span>
                      <span className="text-xs">{output.toolsUsed.slice(0, 2).join(', ')}{output.toolsUsed.length > 2 ? '...' : ''}</span>
                    </div>
                  )}
                </div>
                  
                  {!compact && (
                    <>
                      <div className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        <span>{output.metadata.wordCount || 0} words</span>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        <span>{output.metadata.confidence}% confidence</span>
                      </div>
                    </>
                  )}
                </div>
                
                {/* Quick Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleCopy(output.content, output.id, e)}
                      className={`flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors ${compact ? "text-xs" : "text-xs"}`}
                    >
                      <Copy className="h-3 w-3" />
                      {compact ? "" : "Copy"}
                    </button>
                    
                    {output.canExport && (
                      <button
                        onClick={() => onExport?.(output.id)}
                        className={`flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors ${compact ? "text-xs" : "text-xs"}`}
                      >
                        <Download className="h-3 w-3" />
                        {compact ? "" : "Export"}
                      </button>
                    )}
                    
                    {output.canShare && (
                      <button
                        onClick={() => onShare?.(output.id)}
                        className={`flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors ${compact ? "text-xs" : "text-xs"}`}
                      >
                        <Share2 className="h-3 w-3" />
                        {compact ? "" : "Share"}
                      </button>
                    )}
                    
                    <button
                      onClick={() => onViewFull?.(output)}
                      className={`flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors ${compact ? "text-xs" : "text-xs"}`}
                    >
                      <Eye className="h-3 w-3" />
                      {compact ? "" : "View Full"}
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {compact && (
                      <span className="text-xs text-gray-500">{output.metadata.confidence}%</span>
                    )}
                    <span className={`text-gray-500 ${compact ? "text-xs" : "text-xs"}`}>{output.size}</span>
                    <div className={`w-2 h-2 rounded-full ${
                      output.metadata.confidence >= 90 ? 'bg-green-400' :
                      output.metadata.confidence >= 75 ? 'bg-yellow-400' :
                      'bg-red-400'
                    }`} />
                  </div>
                </div>
              </div>
              
              {/* Expanded Content */}
              {isExpanded && !compact && (
                <div className="border-t border-gray-100 bg-gray-50">
                  {/* Content Preview */}
                  <div className="p-4">
                    <div className="bg-white rounded border p-3 mb-4">
                      <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono line-clamp-6">
                        {output.content.substring(0, 400)}...
                      </pre>
                    </div>
                    
                    {/* Extended Metadata */}
                    <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
                      <div>
                        <span className="font-medium text-gray-700">Requestor:</span>
                        <p className="text-gray-600 mt-1">{output.metadata.requestor}</p>
                      </div>
                      
                      <div>
                        <span className="font-medium text-gray-700">Context:</span>
                        <p className="text-gray-600 mt-1">{output.metadata.linkedContext}</p>
                      </div>
                    </div>
                    
                    {/* Tools Used */}
                    {output.toolsUsed && output.toolsUsed.length > 0 && (
                      <div className="mb-4">
                        <span className="font-medium text-gray-700 text-xs">Tools Used:</span>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {output.toolsUsed.map((tool, index) => (
                            <span 
                              key={index} 
                              className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md border border-blue-200"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Rating */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-700 font-medium">Rate this output:</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                              key={rating}
                              onClick={() => onRate?.(output.id, rating)}
                              className="p-0.5 text-gray-300 hover:text-yellow-400 transition-colors"
                            >
                              <Star className="h-3 w-3 fill-current" />
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button className="flex items-center gap-1 px-2 py-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition-colors">
                          <ExternalLink className="h-3 w-3" />
                          Open in Editor
                        </button>
                        
                        <button className="flex items-center gap-1 px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 transition-colors">
                          <MessageSquare className="h-3 w-3" />
                          Continue Chat
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* View All Outputs */}
      {compact && outputs.length > 3 && (
        <div className="text-center pt-2">
          <button className="flex items-center gap-2 mx-auto px-3 py-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium">
            <Eye className="h-4 w-4" />
            View All Outputs ({outputs.length})
          </button>
        </div>
      )}
      
      {/* Success Toast */}
      {copySuccess && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg animate-in slide-in-from-right-4 duration-300">
          <CheckCircle className="h-4 w-4" />
          <span className="text-sm font-medium">Copied to clipboard!</span>
        </div>
      )}
    </div>
  );
};

export default OutputResultsPanel;
