import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Archive as ArchiveIcon, 
  Trash2, 
  Download, 
  RotateCcw,
  Calendar,
  FileText,
  Users,
  CheckSquare,
  Eye,
  MoreVertical,
  Package
} from 'lucide-react';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

interface ArchivedItem {
  id: string;
  title: string;
  type: 'task' | 'project' | 'document' | 'conversation' | 'workflow';
  description: string;
  archivedDate: string;
  originalDate: string;
  size?: string;
  category: string;
  tags: string[];
}

const archivedItems: ArchivedItem[] = [
  {
    id: '1',
    title: 'Q4 Marketing Campaign',
    type: 'project',
    description: 'Complete marketing campaign for Q4 product launch including social media, email, and advertising strategies',
    archivedDate: '2025-01-10T10:30:00Z',
    originalDate: '2024-12-15T09:00:00Z',
    category: 'Marketing',
    tags: ['campaign', 'social-media', 'advertising']
  },
  {
    id: '2',
    title: 'API Documentation v2.1',
    type: 'document',
    description: 'Comprehensive API documentation for version 2.1 release',
    archivedDate: '2025-01-08T14:20:00Z',
    originalDate: '2024-11-20T16:45:00Z',
    size: '2.4 MB',
    category: 'Documentation',
    tags: ['api', 'documentation', 'technical']
  },
  {
    id: '3',
    title: 'Team Onboarding Process',
    type: 'workflow',
    description: 'Automated workflow for new team member onboarding and account setup',
    archivedDate: '2025-01-05T11:15:00Z',
    originalDate: '2024-10-12T13:30:00Z',
    category: 'HR',
    tags: ['onboarding', 'automation', 'hr']
  },
  {
    id: '4',
    title: 'Client Feedback Discussion',
    type: 'conversation',
    description: 'Discussion thread about client feedback on the new dashboard design',
    archivedDate: '2025-01-03T09:45:00Z',
    originalDate: '2024-12-28T11:20:00Z',
    category: 'Design',
    tags: ['feedback', 'client', 'dashboard']
  },
  {
    id: '5',
    title: 'Database Migration Task',
    type: 'task',
    description: 'Migrate user data from legacy system to new database infrastructure',
    archivedDate: '2024-12-30T16:00:00Z',
    originalDate: '2024-12-20T10:00:00Z',
    category: 'Development',
    tags: ['database', 'migration', 'infrastructure']
  },
  {
    id: '6',
    title: 'Annual Security Audit',
    type: 'project',
    description: 'Comprehensive security audit and vulnerability assessment for all systems',
    archivedDate: '2024-12-28T13:30:00Z',
    originalDate: '2024-11-01T09:00:00Z',
    category: 'Security',
    tags: ['security', 'audit', 'compliance']
  }
];

const categories = [
  { id: 'all', name: 'All Items', count: archivedItems.length },
  { id: 'Marketing', name: 'Marketing', count: archivedItems.filter(i => i.category === 'Marketing').length },
  { id: 'Documentation', name: 'Documentation', count: archivedItems.filter(i => i.category === 'Documentation').length },
  { id: 'Development', name: 'Development', count: archivedItems.filter(i => i.category === 'Development').length },
  { id: 'Design', name: 'Design', count: archivedItems.filter(i => i.category === 'Design').length },
  { id: 'HR', name: 'HR', count: archivedItems.filter(i => i.category === 'HR').length },
  { id: 'Security', name: 'Security', count: archivedItems.filter(i => i.category === 'Security').length },
];

const itemTypes = [
  { id: 'all', name: 'All Types' },
  { id: 'task', name: 'Tasks' },
  { id: 'project', name: 'Projects' },
  { id: 'document', name: 'Documents' },
  { id: 'conversation', name: 'Conversations' },
  { id: 'workflow', name: 'Workflows' },
];

export const Archive: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [dateRange, setDateRange] = useState('all');

  // Dropdown options
  const categoryOptions = categories.map(category => ({
    value: category.id,
    label: `${category.name} (${category.count})`
  }));

  const typeOptions = itemTypes.map(type => ({
    value: type.id,
    label: type.name
  }));

  const dateRangeOptions = [
    { value: 'all', label: 'All Time' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' }
  ];

  const filteredItems = archivedItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesType = selectedType === 'all' || item.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  const getTypeIcon = (type: ArchivedItem['type']) => {
    switch (type) {
      case 'task':
        return <CheckSquare className="h-4 w-4 text-gray-600" />;
      case 'project':
        return <Package className="h-4 w-4 text-purple-600" />;
      case 'document':
        return <FileText className="h-4 w-4 text-green-600" />;
      case 'conversation':
        return <Users className="h-4 w-4 text-blue-600" />;
      case 'workflow':
        return <RotateCcw className="h-4 w-4 text-orange-600" />;
      default:
        return <ArchiveIcon className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTypeColor = (type: ArchivedItem['type']) => {
    switch (type) {
      case 'task':
        return 'bg-primary-100 text-primary-800';
      case 'project':
        return 'bg-purple-100 text-purple-800';
      case 'document':
        return 'bg-green-100 text-green-800';
      case 'conversation':
        return 'bg-blue-100 text-blue-800';
      case 'workflow':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleItemAction = (action: string, itemId: string) => {
    console.log(`${action} item:`, itemId);
    // TODO: Implement archive actions
  };

  const getStorageStats = () => {
    const totalItems = archivedItems.length;
    const itemsByType = itemTypes.slice(1).map(type => ({
      type: type.name,
      count: archivedItems.filter(item => item.type === type.id).length
    }));
    
    return {
      totalItems,
      itemsByType
    };
  };

  const stats = getStorageStats();

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="heading-tertiary text-gray-900">Archive</h2>
          <p className="text-body-small text-gray-600">Access your archived tasks, projects, and documents</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-2.5 py-1.5 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors text-xs">
            <Download className="h-3 w-3" />
            Export All
          </button>
        </div>
      </div>

      {/* Archive Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-gray-100 rounded-md">
              <ArchiveIcon className="h-4 w-4 text-gray-600" />
            </div>
            <div>
              <div className="text-lg font-semibold text-gray-900">{stats.totalItems}</div>
              <div className="text-xs text-gray-600">Total Archived</div>
            </div>
          </div>
        </div>
        {stats.itemsByType.slice(0, 3).map((item, index) => (
          <div key={index} className="bg-white rounded-md border border-gray-200 p-3">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-gray-100 rounded-md">
                {React.cloneElement(getTypeIcon(item.type.toLowerCase() as ArchivedItem['type']), { 
                  className: "h-4 w-4" 
                })}
              </div>
              <div>
                <div className="text-lg font-semibold text-gray-900">{item.count}</div>
                <div className="text-xs text-gray-600">{item.type}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 h-3 w-3" />
          <input
            type="text"
            placeholder="Search archived items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Filter className="h-3 w-3 text-gray-400" />
            <InlineDropdown
              options={categoryOptions}
              value={selectedCategory}
              onChange={setSelectedCategory}
              className="text-xs"
            />
          </div>
          
          <InlineDropdown
            options={typeOptions}
            value={selectedType}
            onChange={setSelectedType}
            className="text-xs"
          />
          
          <InlineDropdown
            options={dateRangeOptions}
            value={dateRange}
            onChange={setDateRange}
            className="text-xs"
          />
        </div>
      </div>

      {/* Archived Items */}
      <div className="space-y-2.5">
        {filteredItems.map((item) => (
          <div key={item.id} className="bg-white rounded-md border border-gray-200 p-3 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                {React.cloneElement(getTypeIcon(item.type), { className: "h-4 w-4" })}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-1.5">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">{item.title}</h3>
                    <p className="text-gray-600 text-xs line-clamp-2">{item.description}</p>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600 ml-3">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
                
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium capitalize ${getTypeColor(item.type)}`}>
                    {item.type}
                  </span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                    {item.category}
                  </span>
                  {item.size && (
                    <span className="text-xs text-gray-500">{item.size}</span>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-1 mb-2">
                  {item.tags.map((tag, index) => (
                    <span key={index} className="inline-flex items-center px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-600">
                      #{tag}
                    </span>
                  ))}
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>Archived {formatDate(item.archivedDate)}</span>
                    </div>
                    <div>
                      <span>Original: {formatDate(item.originalDate)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleItemAction('view', item.id)}
                      className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-md transition-colors"
                      title="View"
                    >
                      <Eye className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleItemAction('restore', item.id)}
                      className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-md transition-colors"
                      title="Restore"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleItemAction('download', item.id)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                      title="Download"
                    >
                      <Download className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleItemAction('delete', item.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete Permanently"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-3">
            <ArchiveIcon className="h-8 w-8 mx-auto" />
          </div>
          <h3 className="text-sm font-medium text-gray-900 mb-1">No archived items found</h3>
          <p className="text-xs text-gray-500">Items you archive will appear here for easy access and restoration</p>
        </div>
      )}
    </div>
  );
};
