import React, { useState } from 'react';
import { 
  Download, 
  Share2, 
  Copy, 
  Eye,
  FileText,
  Code,
  Star,
  Clock,
  ExternalLink,
  MessageSquare,
  Sparkles,
  File,
  CheckCircle,
  Activity
} from 'lucide-react';
import type { OutputResult } from '@/store/outputManagement';
import ToolLogo from '@/components/ui/ToolLogo';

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

  // Rich text formatting function for output content
  const formatOutputContent = (text: string): string => {
    let formattedText = text;
    
    // Format financial figures and percentages
    formattedText = formattedText.replace(/\$[\d,]+\.?\d*[KMB]?/g, '<mark>$&</mark>');
    formattedText = formattedText.replace(/\d+\.?\d*%/g, '<mark>$&</mark>');
    
    // Format metrics and measurements
    formattedText = formattedText.replace(/\d+\.?\d*\s*(million|billion|thousand|days|hours|years|months)/gi, '<mark>$&</mark>');
    
    // Format important business terms
    formattedText = formattedText.replace(/\b(portfolio|compliance|analysis|risk|revenue|profit|growth|efficiency|optimization|strategy|implementation)\b/gi, '<strong>$&</strong>');
    
    // Format legal and compliance terms
    formattedText = formattedText.replace(/\b(SOX 404|regulatory|contract|agreement|clause|terms|conditions|liability|indemnity)\b/gi, '<strong>$&</strong>');
    
    // Format technical terms and methodologies
    formattedText = formattedText.replace(/\b(AI-powered|automated|machine learning|predictive|analytics|algorithm|modeling|framework|methodology)\b/gi, '<em>$&</em>');
    
    // Format process descriptions and qualifications
    formattedText = formattedText.replace(/\b(real-time|straight-through|end-to-end|best practices|quality assurance|performance monitoring)\b/gi, '<u>$&</u>');
    
    // Format comparative terms
    formattedText = formattedText.replace(/\b(outperforming|exceeding|above average|benchmark|industry standard|compared to|versus)\b/gi, '<u>$&</u>');
    
    return formattedText;
  };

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
      case 'powerpoint':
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
      case 'script':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center bg-gray-100">
              <Code className="w-5 h-5 text-gray-600" />
            </div>
            <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded">CODE</span>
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
            <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded">EMAIL</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center bg-gray-100">
              <FileText className="w-5 h-5 text-gray-600" />
            </div>
            <span className="text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded">TEXT</span>
          </div>
        );
    }
  };

  const getStatusBadge = (status: OutputResult['status']) => {
    const baseClasses = "inline-flex items-center gap-1 px-2 py-1 rounded text-caption font-medium border";
    switch (status) {
      case 'final':
        return (
          <span className={`${baseClasses} text-green-700 bg-green-50 border-green-200`}>
            <CheckCircle className="h-3 w-3" />
            Final
          </span>
        );
      case 'draft':
        return (
          <span className={`${baseClasses} text-orange-700 bg-orange-50 border-orange-200`}>
            <File className="h-3 w-3" />
            Draft
          </span>
        );
      case 'review':
        return (
          <span className={`${baseClasses} text-blue-700 bg-blue-50 border-blue-200`}>
            <Eye className="h-3 w-3" />
            Review
          </span>
        );
      default:
        return (
          <span className={`${baseClasses} text-gray-700 bg-gray-50 border-gray-200`}>
            <Activity className="h-3 w-3" />
            {status}
          </span>
        );
    }
  };

  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopySuccess('Copied!');
      setTimeout(() => setCopySuccess(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const toggleExpansion = (outputId: string) => {
    const newExpanded = new Set(expandedOutputs);
    if (newExpanded.has(outputId)) {
      newExpanded.delete(outputId);
    } else {
      newExpanded.add(outputId);
    }
    setExpandedOutputs(newExpanded);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (outputs.length === 0) {
    return (
      <div className="h-full flex flex-col">
        {/* Section Header */}
        <div className="flex-shrink-0 p-6 bg-white border-b border-gray-200">
          <div>
            <h2 className="heading-tertiary text-gray-900">Output Results</h2>
            <p className="text-body-small text-gray-600 mt-1">Generated outputs from AI tasks</p>
          </div>
        </div>
        
        {/* Empty State */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Sparkles className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="heading-quaternary text-gray-900 mb-2">No outputs generated yet</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              AI employee outputs will appear here when tasks are completed
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Section Header */}
      <div className="flex-shrink-0 p-6 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="heading-tertiary text-gray-900">Output Results</h2>
            <p className="text-body-small text-gray-600 mt-1">
              Generated outputs from AI tasks ({outputs.length} total)
            </p>
          </div>
          {!compact && (
            <div className="flex items-center gap-4 text-caption text-gray-500">
              <span className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                {outputs.filter(o => o.status === 'final').length} final
              </span>
              <span className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-orange-500" />
                {outputs.filter(o => o.status === 'draft').length} draft
              </span>
            </div>
          )}
        </div>
      </div>
      
      {/* Output Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className={compact ? "space-y-2" : "space-y-3"}>
          {outputs.map((output) => {
            const isExpanded = expandedOutputs.has(output.id);
            
            return (
              <div key={output.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-sm transition-shadow">
                {/* Header */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        {getTypeIcon(output.type)}
                        {getStatusBadge(output.status)}
                        
                        <div className="flex items-center gap-1 text-caption text-gray-500">
                          <Clock className="h-3 w-3" />
                          {formatDate(output.createdAt)}
                        </div>
                      </div>
                      
                      <h3 className="text-label text-gray-900 mb-1 line-clamp-1">{output.title}</h3>
                      <p className="text-body-small text-gray-600 line-clamp-2 mb-3">{output.summary}</p>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopy(output.content)}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                        title="Copy content"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      
                      {output.canShare && onShare && (
                        <button
                          onClick={() => onShare(output.id)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                          title="Share"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      
                      {output.canExport && onExport && (
                        <button
                          onClick={() => onExport(output.id)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                          title="Export"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      )}
                      
                      {!compact && (
                        <button
                          onClick={() => toggleExpansion(output.id)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded ml-1"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {output.toolsUsed.length > 0 && (
                        <div className="flex items-center gap-1">
                          {output.toolsUsed.slice(0, 3).map((tool, index) => (
                            <ToolLogo key={index} toolName={tool} className="h-4 w-4" />
                          ))}
                          {output.toolsUsed.length > 3 && (
                            <span className="text-xs text-gray-500">+{output.toolsUsed.length - 3}</span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {compact && (
                        <span className="text-xs text-gray-500">{output.metadata.confidence}%</span>
                      )}
                      <span className="text-xs text-gray-500">
                        {output.metadata.wordCount ? `${output.metadata.wordCount} words` : 
                         output.metadata.pageCount ? `${output.metadata.pageCount} pages` : 
                         `${Math.round(output.content.length / 1000)}KB`}
                      </span>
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
                    <div className="p-4">
                      <div className="bg-white rounded border p-3 mb-4">
                        <div 
                          className="text-sm text-gray-700 leading-relaxed"
                          dangerouslySetInnerHTML={{ 
                            __html: formatOutputContent(output.content.substring(0, 400) + '...') 
                          }}
                        />
                      </div>
                      
                      {/* Extended Metadata */}
                      <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
                        <div>
                          <span className="font-medium text-gray-700">Quality:</span>
                          <p className="text-gray-600 mt-1 capitalize">{output.metadata.quality}</p>
                        </div>
                        
                        <div>
                          <span className="font-medium text-gray-700">Type:</span>
                          <p className="text-gray-600 mt-1 uppercase">{output.type}</p>
                        </div>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                          {onRate && (
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((rating) => (
                                <button
                                  key={rating}
                                  onClick={() => onRate(output.id, rating)}
                                  className="text-gray-300 hover:text-yellow-400 transition-colors"
                                >
                                  <Star className="h-4 w-4" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {onViewFull && (
                            <button
                              onClick={() => onViewFull(output)}
                              className="flex items-center gap-1 px-3 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-colors"
                            >
                              <ExternalLink className="h-3 w-3" />
                              View Full
                            </button>
                          )}
                          
                          <button className="flex items-center gap-1 px-3 py-1 text-xs font-medium text-gray-600 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded transition-colors">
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
          <div className="text-center pt-4">
            <button className="flex items-center gap-2 mx-auto px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
              <Eye className="h-4 w-4" />
              View All Outputs ({outputs.length})
            </button>
          </div>
        )}
      </div>
      
      {/* Success Toast */}
      {copySuccess && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-green-500 text-white px-4 py-2 shadow-lg animate-in slide-in-from-right-4 duration-300">
          <CheckCircle className="h-4 w-4" />
          <span className="text-sm font-medium">Copied to clipboard!</span>
        </div>
      )}
    </div>
  );
};

export default OutputResultsPanel;
