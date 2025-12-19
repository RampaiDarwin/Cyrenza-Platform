import { useState } from 'react';
import { Search, Plus, Filter, FileText, CheckCircle, Activity, Share2 } from 'lucide-react';
import type { OutputResult } from '@/store/outputManagement';
import OutputResultsPanel from '@/components/ai-employee/OutputResultsPanel';

interface OutputsProps {
  outputs: OutputResult[];
  onExport?: (outputId: string) => void;
  onShare?: (outputId: string) => void;
  onRate?: (outputId: string, rating: number) => void;
  onViewFull?: (output: OutputResult) => void;
}

export default function Outputs({ 
  outputs,
  onExport,
  onShare,
  onRate,
  onViewFull
}: OutputsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Calculate status counts
  const statusCounts = {
    draft: outputs.filter(o => o.status === 'draft').length,
    final: outputs.filter(o => o.status === 'final').length,
    review: outputs.filter(o => o.status === 'review').length,
    all: outputs.length
  };

  // Calculate categories dynamically based on current outputs
  const categories = [
    { id: 'all', name: 'All', count: outputs.length },
    { id: 'pdf', name: 'PDF', count: outputs.filter(o => o.type === 'pdf').length },
    { id: 'excel', name: 'Excel', count: outputs.filter(o => o.type === 'excel').length },
    { id: 'word', name: 'Word', count: outputs.filter(o => o.type === 'word').length },
    { id: 'powerpoint', name: 'PowerPoint', count: outputs.filter(o => o.type === 'powerpoint').length },
    { id: 'email', name: 'Email', count: outputs.filter(o => o.type === 'email').length },
    { id: 'text', name: 'Text', count: outputs.filter(o => o.type === 'text').length }
  ];

  const filteredOutputs = outputs.filter(output => {
    const matchesSearch = output.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         output.summary.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || output.type === selectedType;
    const matchesStatus = selectedStatus === 'all' || output.status === selectedStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="heading-secondary text-gray-900">AI Employee Outputs</h1>
              <p className="text-gray-600">
                Enterprise-grade deliverables and results from your AI workforce ({statusCounts.final} final, {statusCounts.draft} drafts)
              </p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors">
              <Plus size={16} />
              Request Output
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search outputs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>
            
            {/* Status Filter - Inline Dropdown Style */}
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setSelectedStatus('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedStatus === 'all'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                All ({statusCounts.all})
              </button>
              <button
                onClick={() => setSelectedStatus('final')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedStatus === 'final'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Final ({statusCounts.final})
              </button>
              <button
                onClick={() => setSelectedStatus('review')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedStatus === 'review'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Review ({statusCounts.review})
              </button>
              <button
                onClick={() => setSelectedStatus('draft')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedStatus === 'draft'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Draft ({statusCounts.draft})
              </button>
            </div>
            
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Filter size={16} />
              Filter
            </button>
          </div>

          {/* Type Tabs */}
          <div className="flex gap-3 mb-6 overflow-x-auto">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedType(category.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap shadow-sm ${
                  selectedType === category.id
                    ? 'bg-gray-900 text-white shadow-lg transform scale-[1.02]'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-md'
                }`}
              >
                <span className="flex items-center gap-2">
                  {category.name}
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    selectedType === category.id
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {category.count}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Outputs</p>
                <p className="text-2xl font-semibold text-gray-900">{outputs.length}</p>
              </div>
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Final</p>
                <p className="text-2xl font-semibold text-green-600">
                  {outputs.filter(o => o.status === 'final').length}
                </p>
              </div>
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Confidence</p>
                <p className="text-2xl font-semibold text-purple-600">
                  {outputs.length > 0 ? Math.round(outputs.reduce((acc, o) => acc + o.metadata.confidence, 0) / outputs.length) : 0}%
                </p>
              </div>
              <Activity className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Shareable</p>
                <p className="text-2xl font-semibold text-orange-600">
                  {outputs.filter(o => o.canShare).length}
                </p>
              </div>
              <Share2 className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>

        {/* Outputs Grid */}
        {filteredOutputs.length > 0 ? (
          <OutputResultsPanel
            outputs={filteredOutputs}
            onExport={onExport}
            onShare={onShare}
            onRate={onRate}
            onViewFull={onViewFull}
          />
        ) : (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No outputs found</h3>
            <p className="text-gray-500 mb-4">
              No outputs match your current search and filter criteria.
            </p>
            <p className="text-sm text-gray-400">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
