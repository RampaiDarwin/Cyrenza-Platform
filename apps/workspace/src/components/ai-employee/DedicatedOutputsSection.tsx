import React from 'react';
import { 
  FileText, 
  Download, 
  Share2, 
  Copy, 
  Clock, 
  Activity,
  CheckCircle,
  Eye
} from 'lucide-react';
import { useOutputManagement, type OutputResult } from '@/store/outputManagement';
import ToolLogo from '@/components/ui/ToolLogo';

const DedicatedOutputsSection: React.FC = () => {
  const { outputs } = useOutputManagement();

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeIcon = (type: OutputResult['type']) => {
    switch (type) {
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
      case 'excel':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded flex items-center justify-center">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/3/34/Microsoft_Office_Excel_%282019%E2%80%93present%29.svg" 
                alt="Excel"
                className="w-6 h-6"
              />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">XLSX</span>
          </div>
        );
      case 'word':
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

  const getStatusColor = (status: OutputResult['status']) => {
    switch (status) {
      case 'final':
        return 'text-green-700 bg-green-50 border-green-200';
      case 'draft':
        return 'text-orange-700 bg-orange-50 border-orange-200';
      case 'review':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      default:
        return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      // You can add a toast notification here
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = async (output: OutputResult) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: output.title,
          text: output.summary,
          url: window.location.href
        });
      } catch (err) {
        console.error('Failed to share:', err);
      }
    }
  };

  if (outputs.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-24">
            <div className="w-12 h-12 mx-auto mb-3 flex items-center justify-center">
              <FileText className="h-6 w-6 text-gray-300" />
            </div>
            <p className="text-sm text-gray-400 font-normal tracking-tight">
              No outputs yet
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 p-4 overflow-hidden">
      <div className="max-w-6xl mx-auto h-full flex flex-col">
        {/* Header */}
        <div className="mb-4">
          <h1 className="heading-tertiary text-gray-900 mb-1">Generated Outputs</h1>
          <p className="text-body-small text-gray-600">Professional deliverables from completed AI tasks</p>
          
          {/* Statistics */}
          <div className="grid grid-cols-4 gap-3 mt-4">
            <div className="bg-white rounded-lg border border-gray-200 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-caption text-gray-600">Total Outputs</p>
                  <p className="heading-quaternary text-gray-900">{outputs.length}</p>
                </div>
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            
            <div className="bg-white rounded-lg border border-gray-200 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Final Status</p>
                  <p className="text-lg font-semibold text-green-600">
                    {outputs.filter(o => o.status === 'final').length}
                  </p>
                </div>
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
            
            <div className="bg-white rounded-lg border border-gray-200 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Avg Confidence</p>
                  <p className="text-lg font-semibold text-purple-600">
                    {outputs.length > 0 ? Math.round(outputs.reduce((acc, o) => acc + o.metadata.confidence, 0) / outputs.length) : 0}%
                  </p>
                </div>
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            
            <div className="bg-white rounded-lg border border-gray-200 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Shareable</p>
                  <p className="text-lg font-semibold text-orange-600">
                    {outputs.filter(o => o.canShare).length}
                  </p>
                </div>
                <Share2 className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Outputs Grid */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
            {outputs.map((output) => (
              <div key={output.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                {/* Header */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-2 flex-1">
                      {getTypeIcon(output.type)}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-label text-gray-900 line-clamp-2 mb-1">{output.title}</h3>
                        <p className="text-caption text-gray-600 line-clamp-2">{output.summary}</p>
                      </div>
                    </div>
                    
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(output.status)}`}>
                      {output.status}
                    </span>
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{formatDate(output.createdAt)}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Activity className="h-3 w-3" />
                      <span>{output.metadata.confidence}%</span>
                    </div>
                  </div>

                  {/* Tools Used */}
                  {output.toolsUsed && output.toolsUsed.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-medium text-gray-700 mb-1">Tools Used:</p>
                      <div className="flex flex-wrap gap-1">
                        {output.toolsUsed.slice(0, 3).map((tool, index) => (
                          <div 
                            key={index} 
                            className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded border border-blue-200"
                          >
                            <ToolLogo toolName={tool} className="h-3 w-3" />
                            <span>{tool}</span>
                          </div>
                        ))}
                        {output.toolsUsed.length > 3 && (
                          <span className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded border border-gray-200">
                            +{output.toolsUsed.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Content Preview */}
                  <div className="bg-gray-50 rounded-lg p-2 mb-3">
                    <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono line-clamp-3">
                      {output.content.substring(0, 150)}...
                    </pre>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopy(output.content)}
                      className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                    
                    {output.canShare && (
                      <button
                        onClick={() => handleShare(output)}
                        className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-colors"
                      >
                        <Share2 className="h-3 w-3" />
                        Share
                      </button>
                    )}
                    
                    <button className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded transition-colors">
                      <Download className="h-3 w-3" />
                      Export
                    </button>
                    
                    <button className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 rounded transition-colors">
                      <Eye className="h-3 w-3" />
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DedicatedOutputsSection;
