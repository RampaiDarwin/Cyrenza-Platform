import React, { useCallback, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactFlow, {
  Node,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  ConnectionMode,
  BackgroundVariant,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import {
  Play,
  Save,
  Plus,
  Zap,
  Database,
  Mail,
  GitBranch,
  Filter,
  Circle,
  Check,
  X,
  Clock,
  ChevronRight,
  Search,
  Trash2,
  Upload,
  Network,
  Split,
  ChevronDown,
  FileText,
  Table,
  BarChart3,
  Users,
  Shield,
  Target,
  Activity,
  CheckCircle,
  Bell,
  MessageSquare,
  Brain,
  Workflow,
  FileCheck,
} from 'lucide-react';
import { useWorkspace } from '@/store/workspace';
import { builderService } from '@/services/apiClient';
import { AIChatSidePeek } from './AIChatSidePeek';
import { AIChatFloatingButton } from './AIChatFloatingButton';
import { useToast } from '@/components/ui/NotificationSystem';

// Node data structure
interface NodeData {
  label: string;
  type: 'trigger' | 'action' | 'condition' | 'knowledge-worker' | 'integration';
  templateType?: string; // Store original template type (webhook, schedule, etc.)
  icon: React.ComponentType<{ className?: string }>;
  config?: Record<string, any>;
  pilot?: string;
  status?: 'idle' | 'running' | 'completed' | 'failed';
}

// Custom Node Component
const CustomNode: React.FC<{ data: NodeData; selected: boolean }> = ({ data, selected }) => {
  return (
    <div className={`bg-white border-2 rounded-xl shadow-sm hover:shadow-md transition-all min-w-[200px] relative ${
      selected ? 'border-gray-300' : 'border-gray-200'
    }`}>
      {/* Input Handle (left side - back) */}
      <Handle
        type="target"
        position={Position.Left}
        style={{ left: '-8px' }}
        className="!w-4 !h-4 !bg-white !border-2 !border-gray-300 hover:!border-gray-500 transition-colors"
      />
      
      {/* Output Handle (right side - front) */}
      <Handle
        type="source"
        position={Position.Right}
        style={{ right: '-8px' }}
        className="!w-4 !h-4 !bg-white !border-2 !border-gray-300 hover:!border-gray-500 transition-colors"
      />
      
      <div className="flex items-start gap-3 p-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          data.type === 'trigger' ? 'bg-blue-100' :
          data.type === 'action' ? 'bg-purple-100' :
          data.type === 'condition' ? 'bg-yellow-100' :
          data.type === 'knowledge-worker' ? 'bg-green-100' :
          data.type === 'integration' ? 'bg-orange-100' :
          'bg-gray-100'
        }`}>
          <data.icon className={`w-5 h-5 ${
            data.type === 'trigger' ? 'text-blue-600' :
            data.type === 'action' ? 'text-purple-600' :
            data.type === 'condition' ? 'text-yellow-600' :
            data.type === 'knowledge-worker' ? 'text-green-600' :
            data.type === 'integration' ? 'text-orange-600' :
            'text-gray-600'
          }`} />
        </div>
        <div className="flex-1">
          <div className="text-body-small font-medium text-gray-900">
            {data.label}
          </div>
          <div className="text-caption text-gray-500 capitalize">
            {data.type.replace('-', ' ')}
          </div>
        </div>
        {data.status && (
          <div className="flex-shrink-0">
            {data.status === 'completed' ? (
              <Check className="w-4 h-4 text-green-600" />
            ) : data.status === 'failed' ? (
              <X className="w-4 h-4 text-red-600" />
            ) : data.status === 'running' ? (
              <Circle className="w-4 h-4 text-blue-600 animate-pulse" />
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

// Custom Form Components - Compact Mini Menu with Full Functionality
const CustomSelect: React.FC<{
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}> = ({ value, onChange, options, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const selectedOption = options.find(opt => opt.value === value);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const optionRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  // Filter options based on search
  const filteredOptions = searchQuery
    ? options.filter(opt => opt.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : options;

  // Focus search input when menu opens
  React.useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
      setHighlightedIndex(0);
    } else {
      setSearchQuery('');
      setHighlightedIndex(-1);
    }
  }, [isOpen]);

  // Scroll highlighted option into view
  React.useEffect(() => {
    if (highlightedIndex >= 0 && optionRefs.current[highlightedIndex]) {
      optionRefs.current[highlightedIndex]?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      });
    }
  }, [highlightedIndex]);

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as HTMLElement)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        break;
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => prev > 0 ? prev - 1 : 0);
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
          onChange(filteredOptions[highlightedIndex].value);
          setIsOpen(false);
        }
        break;
      case 'Home':
        e.preventDefault();
        setHighlightedIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setHighlightedIndex(filteredOptions.length - 1);
        break;
    }
  };

  return (
    <div className="relative" ref={menuRef} onKeyDown={handleKeyDown}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-1.5 text-body-small bg-gray-50 border border-gray-200 rounded-md text-left cursor-pointer hover:bg-gray-100 hover:border-gray-300 focus:outline-none focus:border-black transition-colors flex items-center justify-between group"
      >
        <span className={`truncate ${selectedOption ? 'text-gray-900' : 'text-gray-400'}`}>
          {selectedOption ? selectedOption.label : placeholder || 'Select...'}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600 transition-all flex-shrink-0 ml-2 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden"
          >
            {/* Search Input */}
            {options.length > 5 && (
              <div className="p-2 border-b border-gray-100">
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setHighlightedIndex(0);
                    }}
                    placeholder="Search..."
                    className="w-full pl-7 pr-2 py-1.5 text-caption bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-gray-300"
                    onClick={(e) => e.stopPropagation()}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setHighlightedIndex(0);
                        searchInputRef.current?.focus();
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Options List */}
            <div className="max-h-48 overflow-y-auto">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt, index) => (
                  <button
                    key={opt.value}
                    ref={el => { optionRefs.current[index] = el; }}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={`w-full px-3 py-1.5 text-body-small text-left transition-colors ${
                      value === opt.value 
                        ? 'bg-gray-100 text-gray-900 font-medium' 
                        : highlightedIndex === index
                        ? 'bg-gray-50 text-gray-900'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className="block truncate">{opt.label}</span>
                  </button>
                ))
              ) : (
                <div className="px-3 py-4 text-body-small text-gray-400 text-center">
                  No options found
                </div>
              )}
            </div>

            {/* Keyboard Hints */}
            {filteredOptions.length > 0 && (
              <div className="px-2 py-1.5 bg-gray-50 border-t border-gray-100 flex items-center gap-3 text-caption text-gray-400">
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-white border border-gray-200 rounded text-[10px]">↑↓</kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-white border border-gray-200 rounded text-[10px]">Enter</kbd>
                  Select
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-white border border-gray-200 rounded text-[10px]">Esc</kbd>
                  Close
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CustomInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}> = ({ value, onChange, placeholder, type = 'text' }) => {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 text-body-small bg-white border border-gray-200 rounded-lg hover:border-gray-300 focus:outline-none focus:border-black transition-colors"
    />
  );
};

const CustomTextarea: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}> = ({ value, onChange, placeholder, rows = 3 }) => {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full px-3 py-2 text-body-small bg-white border border-gray-200 rounded-lg hover:border-gray-300 focus:outline-none focus:border-black transition-colors resize-none"
    />
  );
};

// Node Templates
const NODE_TEMPLATES = {
  // 1. TRIGGER NODES - Start events
  'trigger': [
    { type: 'manual-trigger', label: 'Manual Trigger', icon: Zap },
    { type: 'schedule-trigger', label: 'Schedule Trigger', icon: Clock },
    { type: 'webhook-trigger', label: 'Webhook Trigger', icon: Zap },
    { type: 'email-message-trigger', label: 'Email/Message Trigger', icon: Mail },
    { type: 'form-submission', label: 'Form Submission', icon: FileText },
    { type: 'database-change', label: 'Database Change', icon: Database },
  ],

  // 2. AI NODES - Core intelligence  
  'ai': [
    { type: 'ai-agent', label: 'AI Agent', icon: Brain },
    { type: 'text-generation', label: 'Text Generation', icon: FileText },
    { type: 'document-intelligence', label: 'Document Intelligence', icon: FileCheck },
    { type: 'knowledge-retrieval', label: 'Knowledge Retrieval (RAG)', icon: Database },
    { type: 'ai-decision', label: 'Decision Node (AI Logic)', icon: GitBranch },
  ],

  // 3. DATA NODES - Data handling + transformation
  'data': [
    { type: 'data-input', label: 'Data Input', icon: Upload },
    { type: 'transform-json', label: 'Transform / Parse JSON', icon: FileText },
    { type: 'format-text', label: 'Format Text', icon: FileText },
    { type: 'calculation', label: 'Math / Calculation', icon: Activity },
    { type: 'filter-condition', label: 'Filter / Condition', icon: Filter },
    { type: 'merge-split', label: 'Merge / Split Data', icon: GitBranch },
  ],

  // 4. INTEGRATION NODES - Connect external systems
  'integration': [
    { type: 'http-request', label: 'HTTP Request / API Call', icon: Network },
    { type: 'google-sheets', label: 'Google Sheets / Excel', icon: Table },
    { type: 'slack-teams', label: 'Slack / Teams', icon: MessageSquare },
    { type: 'email-integration', label: 'Email / Gmail / Outlook', icon: Mail },
    { type: 'crm-integration', label: 'CRM (HubSpot, Salesforce)', icon: Users },
    { type: 'erp-accounting', label: 'ERP / Accounting (SAP, QuickBooks, Xero)', icon: BarChart3 },
    { type: 'cloud-storage', label: 'Cloud Storage (S3, Drive, OneDrive)', icon: Database },
  ],

  // 5. CONTROL FLOW NODES - Workflow logic & orchestration
  'control-flow': [
    { type: 'if-else', label: 'If / Else (Conditional Branch)', icon: GitBranch },
    { type: 'switch-case', label: 'Switch / Case', icon: Split },
    { type: 'loop-foreach', label: 'Loop / For Each', icon: Activity },
    { type: 'wait-delay', label: 'Wait / Delay', icon: Clock },
    { type: 'parallel-execution', label: 'Parallel Execution', icon: Workflow },
    { type: 'end-node', label: 'End Node', icon: Circle },
  ],

  // 6. NOTIFICATION NODES - Send alerts or updates
  'notification': [
    { type: 'slack-teams-message', label: 'Slack / Teams Message', icon: MessageSquare },
    { type: 'email-notification', label: 'Email Notification', icon: Mail },
    { type: 'system-alert', label: 'System Alert / In-App Notification', icon: Bell },
    { type: 'webhook-response', label: 'Webhook Response', icon: Network },
  ],

  // 7. STORAGE & OUTPUT NODES - Save or expose results
  'storage-output': [
    { type: 'write-database', label: 'Write to Database', icon: Database },
    { type: 'export-file', label: 'Export File / Document', icon: FileText },
    { type: 'store-knowledge', label: 'Store in Knowledgebase', icon: FileCheck },
    { type: 'return-output', label: 'Return Output / Webhook Response', icon: CheckCircle },
  ],

  // 8. HUMAN-IN-THE-LOOP NODES - Checkpoints for human review
  'human-review': [
    { type: 'approval-request', label: 'Approval Request', icon: Shield },
    { type: 'human-review-task', label: 'Human Review Task', icon: Users },
    { type: 'assignment-node', label: 'Assignment Node', icon: Target },
  ],
};

export const WorkflowBuilderFlow: React.FC = () => {
  const { currentWorkspace: _currentWorkspace, currentWorkflowName } = useWorkspace();
  const { toast } = useToast();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node<NodeData> | null>(null);
  const [showNodePalette, setShowNodePalette] = useState(false);
  const [workflowStatus, _setWorkflowStatus] = useState<'draft' | 'active' | 'paused'>('draft');
  const [connectFromNodeId, setConnectFromNodeId] = useState<string | null>(null);
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  const [isAIChatFloating, setIsAIChatFloating] = useState(false);

  // Keep selectedNode in sync with nodes array to avoid stale data
  useEffect(() => {
    if (selectedNode) {
      const updatedNode = nodes.find(n => n.id === selectedNode.id);
      if (updatedNode) {
        setSelectedNode(updatedNode);
      }
    }
  }, [nodes, selectedNode?.id]);

  // Add node to canvas
  const addNode = useCallback((template: any, sourceNodeId?: string) => {
    // Determine node type based on template type
    const nodeType = template.type.includes('cy-') ? 'knowledge-worker' : 
          ['webhook', 'schedule', 'email', 'file', 'canvas-update', 'task-created', 'document-upload'].includes(template.type) ? 'trigger' :
          ['if-else', 'filter', 'switch', 'approval', 'validation'].includes(template.type) ? 'condition' :
          ['slack-integration', 'calendar-integration', 'crm-integration', 'analytics-integration', 'storage-integration'].includes(template.type) ? 'integration' :
          'action';
    
    setNodes((nds) => {
      let position = { x: 100, y: 100 };
      
      // If adding from a connection, position to the right of source node
      if (sourceNodeId) {
        const sourceNode = nds.find(n => n.id === sourceNodeId);
        if (sourceNode) {
          position = {
            x: sourceNode.position.x + 300,
            y: sourceNode.position.y
          };
        }
      } else if (nds.length > 0) {
        // Position near the last node
        const lastNode = nds[nds.length - 1];
        position = {
          x: lastNode.position.x,
          y: lastNode.position.y + 120
        };
      }
      
      const newNode: Node<NodeData> = {
        id: `node-${Date.now()}`,
        type: 'custom',
        position,
        data: {
          label: template.label,
          type: nodeType,
          templateType: template.type, // Store original template type
          icon: template.icon,
          config: {},
          status: 'idle',
        },
      };
      
      const updatedNodes = [...nds, newNode];
      
      // If connecting from another node, create the edge
      if (sourceNodeId) {
        setTimeout(() => {
          setEdges((eds) => [...eds, {
            id: `edge-${Date.now()}`,
            source: sourceNodeId,
            target: newNode.id,
            type: 'default',
            animated: false,
            style: { stroke: '#d1d5db', strokeWidth: 2 },
          }]);
        }, 0);
      }
      
      return updatedNodes;
    });
    setShowNodePalette(false);
    setConnectFromNodeId(null);
  }, [setNodes, setEdges]);

  // Handle connection
  const onConnect = useCallback(
    (params: Connection) => {
      console.log(' Connection created:', params);
      setEdges((eds) => addEdge({
        ...params,
        type: 'default',
        animated: false,
        style: { stroke: '#d1d5db', strokeWidth: 2 },
      }, eds));
    },
    [setEdges]
  );

  // Handle connection start - open node palette
  const onConnectStart = useCallback((_event: any, params: any) => {
    if (params.nodeId) {
      setConnectFromNodeId(params.nodeId);
      setShowNodePalette(true);
    }
  }, []);

  // Handle connection end - if dropped on canvas, keep palette open
  const onConnectEnd = useCallback((event: any) => {
    const targetIsPane = (event.target as HTMLElement)?.classList.contains('react-flow__pane');
    if (targetIsPane && connectFromNodeId) {
      // Connection dropped on empty canvas - palette already open
      console.log('Connection dropped on canvas - showing node palette');
    } else {
      // Connected to another node or cancelled
      setConnectFromNodeId(null);
    }
  }, [connectFromNodeId]);

  // Handle node selection
  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node<NodeData>) => {
    setSelectedNode(node);
  }, []);

  // Delete node
  const deleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    setSelectedNode(null);
  }, [setNodes, setEdges]);

  // Update node data
  const updateNodeData = useCallback((nodeId: string, data: Partial<NodeData>) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              ...data,
              // Properly merge nested config object
              config: data.config 
                ? { ...node.data.config, ...data.config }
                : node.data.config
            }
          };
        }
        return node;
      })
    );
  }, [setNodes]);

  // Save workflow
  const saveWorkflow = useCallback(async () => {
    try {
      const workflowData = {
        id: `workflow-${Date.now()}`,
        name: currentWorkflowName,
        nodes: nodes.map(node => ({
          id: node.id,
          type: node.data.type,
          label: node.data.label,
          position: node.position,
          data: node.data,
        })),
        connections: edges.map(edge => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
        })),
        status: workflowStatus,
      };

      await builderService.createWorkflow(_currentWorkspace?.id || '', {
        name: workflowData.name,
        steps: workflowData.nodes.map((node: any) => ({
          type: node.type,
          config: node.data,
        })),
      });
      console.log(' Workflow saved to backend');
      toast.success('Workflow Saved', `${currentWorkflowName} has been saved successfully`);
    } catch (error) {
      console.error(' Failed to save workflow:', error);
      toast.error('Failed to Save Workflow', 'Unable to save workflow. Please try again.');
    }
  }, [currentWorkflowName, nodes, edges, workflowStatus, toast]);

  // Run workflow
  const runWorkflow = useCallback(async () => {
    try {
      console.log(' Executing workflow');
      const workflowId = `workflow-${Date.now()}`;
      
      await builderService.executeWorkflow(workflowId, {
        nodes,
        edges,
      });

      toast.success('Workflow Started', 'Your workflow is now running');
    } catch (error) {
      console.error(' Failed to execute workflow:', error);
      toast.error('Failed to Execute Workflow', 'Unable to start workflow. Please try again.');
    }
  }, [nodes, edges, toast]);

  return (
    <div 
      className="h-full relative bg-white transition-all duration-300 ease-in-out"
      style={{ 
        marginRight: showAIChatSidePeek && !isAIChatFloating ? '30vw' : '0',
      }}
    >
      {/* AI Chat Floating Button */}
      <AIChatFloatingButton onClick={() => setShowAIChatSidePeek(true)} />

      {/* AI Chat Side Peek */}
      <AIChatSidePeek 
        isOpen={showAIChatSidePeek} 
        onClose={() => setShowAIChatSidePeek(false)}
        onFloatingChange={setIsAIChatFloating}
      />

      {/* Floating Header - Overlays the canvas */}
      <div className="absolute top-4 right-4 z-20 flex items-center justify-end">
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded shadow-lg px-1.5 py-1">
          <button
            onClick={() => setShowNodePalette(!showNodePalette)}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-body-small text-gray-700 hover:bg-gray-50 rounded transition-colors"
            style={{ fontFamily: 'inherit' }}
          >
            <Plus className="w-3 h-3" />
            Add Node
          </button>
          <button
            onClick={saveWorkflow}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-body-small text-gray-700 hover:bg-gray-50 rounded transition-colors"
            style={{ fontFamily: 'inherit' }}
          >
            <Save className="w-3 h-3" />
            Save
          </button>
          <button
            onClick={runWorkflow}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-body-small text-white bg-black rounded hover:bg-gray-800 transition-colors"
            style={{ fontFamily: 'inherit' }}
          >
            <Play className="w-3 h-3" />
            Run
          </button>
        </div>
      </div>

      {/* React Flow Canvas - Full Height */}
      <div className="h-full w-full absolute inset-0">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onConnectStart={onConnectStart}
          onConnectEnd={onConnectEnd}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          connectionMode={ConnectionMode.Loose}
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          minZoom={0.1}
          maxZoom={4}
          defaultEdgeOptions={{
            type: 'default',
            animated: false,
            style: { stroke: '#d1d5db', strokeWidth: 2 },
          }}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#e5e7eb" />
          <Controls 
            showZoom={true}
            showFitView={true}
            showInteractive={false}
            position="bottom-center"
            style={{ display: 'flex', flexDirection: 'row', gap: '2px' }}
            className="!bg-white !border !border-gray-200 !rounded !shadow-lg !p-1"
          />
        </ReactFlow>

        {/* Connection count indicator */}
        {edges.length > 0 && (
          <div className="absolute top-20 left-4 z-10 bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-caption">
            <div className="font-medium text-gray-900">Connections: {edges.length}</div>
          </div>
        )}

        {/* Node Palette - Floating Modal */}
        <AnimatePresence>
          {showNodePalette && (
            <motion.div
              initial={{ x: 20, y: -20, opacity: 0, scale: 0.95 }}
              animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              exit={{ x: 20, y: -20, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="absolute top-4 right-4 w-80 bg-white border border-gray-200 rounded-xl shadow-2xl flex flex-col max-h-[calc(100vh-200px)] z-30"
            >
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="heading-tertiary text-gray-900">Add Node</h3>
                  <button
                    onClick={() => setShowNodePalette(false)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Ask Cy"
                    className="w-full pl-8 pr-3 py-2 bg-gray-100 border-0 text-sm font-normal tracking-tight text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-0 transition-all rounded-full"
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="M21 21l-4.35-4.35"/>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {Object.entries(NODE_TEMPLATES).map(([category, templates]) => (
                  <div key={category}>
                    <h4 className="text-caption font-medium text-gray-500 uppercase tracking-wider mb-3">
                      {category.replace('-', ' ')}
                    </h4>
                    <div className="space-y-2">
                      {templates.map((template) => (
                        <button
                          key={template.type}
                          onClick={() => addNode(template, connectFromNodeId || undefined)}
                          className="w-full flex items-center gap-3 p-2 text-left hover:bg-gray-50 transition-colors group cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-gray-100 group-hover:bg-black flex items-center justify-center transition-colors">
                            <template.icon className="w-4 h-4 text-gray-600 group-hover:text-white transition-colors" />
                          </div>
                          <div className="flex-1">
                            <div className="text-body-small text-gray-700 group-hover:text-gray-900">
                              {template.label}
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Node Properties Panel */}
        <AnimatePresence>
          {selectedNode && (
            <motion.div
              initial={{ x: 20, y: -20, opacity: 0, scale: 0.95 }}
              animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              exit={{ x: 20, y: -20, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="absolute top-4 right-4 w-96 bg-white border border-gray-200 rounded-xl shadow-2xl flex flex-col max-h-[calc(100vh-200px)] z-30"
            >
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="heading-tertiary text-gray-900">Node Properties</h3>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => deleteNode(selectedNode.id)}
                      className="p-1 hover:bg-red-50 rounded text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setSelectedNode(null)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Common Properties */}
                <div>
                  <label className="block text-caption font-medium text-gray-700 mb-2">
                    Name
                  </label>
                  <CustomInput
                    value={selectedNode.data.label}
                    onChange={(value) => updateNodeData(selectedNode.id, { label: value })}
                    placeholder="Enter name"
                  />
                </div>

                <div>
                  <label className="block text-caption font-medium text-gray-700 mb-2">
                    Type
                  </label>
                  <div className="px-3 py-2 text-body-small border border-gray-200 rounded-lg bg-gray-50">
                    {selectedNode.data.type.replace('-', ' ').charAt(0).toUpperCase() + selectedNode.data.type.replace('-', ' ').slice(1)}
                  </div>
                </div>

                {/* Node-Specific Configuration */}
                <div className="pt-4 border-t border-gray-100">
                  <h4 className="text-caption font-medium text-gray-900 mb-3">Configuration</h4>
                  
                  {/* TRIGGER NODES */}
                  
                  {/* Manual Trigger */}
                  {selectedNode.data.templateType === 'manual-trigger' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Trigger Name</label>
                        <CustomInput
                          value={selectedNode.data.config?.triggerName || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { triggerName: value } })}
                          placeholder="Start Workflow"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Description</label>
                        <CustomTextarea
                          rows={2}
                          value={selectedNode.data.config?.description || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { description: value } })}
                          placeholder="Describe what this trigger starts..."
                        />
                      </div>
                    </div>
                  )}

                  {/* Schedule Trigger */}
                  {selectedNode.data.templateType === 'schedule-trigger' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Schedule Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.scheduleType || 'cron'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { scheduleType: value } })}
                          options={[
                            { value: 'cron', label: 'Cron Expression' },
                            { value: 'interval', label: 'Interval' },
                            { value: 'once', label: 'Run Once' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">
                          {selectedNode.data.config?.scheduleType === 'cron' ? 'Cron Expression' : 'Interval (minutes)'}
                        </label>
                        <CustomInput
                          value={selectedNode.data.config?.schedule || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { schedule: value } })}
                          placeholder={selectedNode.data.config?.scheduleType === 'cron' ? '0 */6 * * *' : '60'}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Timezone</label>
                        <CustomSelect
                          value={selectedNode.data.config?.timezone || 'UTC'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { timezone: value } })}
                          options={[
                            { value: 'UTC', label: 'UTC' },
                            { value: 'America/New_York', label: 'Eastern Time' },
                            { value: 'America/Chicago', label: 'Central Time' },
                            { value: 'America/Los_Angeles', label: 'Pacific Time' },
                            { value: 'Europe/London', label: 'London' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* Webhook Trigger */}
                  {selectedNode.data.templateType === 'webhook-trigger' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Webhook URL</label>
                        <CustomInput
                          value={selectedNode.data.config?.webhookUrl || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { webhookUrl: value } })}
                          placeholder="https://api.example.com/webhook"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Method</label>
                        <CustomSelect
                          value={selectedNode.data.config?.method || 'POST'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { method: value } })}
                          options={[
                            { value: 'GET', label: 'GET' },
                            { value: 'POST', label: 'POST' },
                            { value: 'PUT', label: 'PUT' },
                            { value: 'DELETE', label: 'DELETE' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Authentication</label>
                        <CustomSelect
                          value={selectedNode.data.config?.auth || 'none'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { auth: value } })}
                          options={[
                            { value: 'none', label: 'None' },
                            { value: 'bearer', label: 'Bearer Token' },
                            { value: 'basic', label: 'Basic Auth' },
                            { value: 'api-key', label: 'API Key' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* Email/Message Trigger */}
                  {selectedNode.data.templateType === 'email-trigger' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Email Provider</label>
                        <CustomSelect
                          value={selectedNode.data.config?.provider || 'gmail'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { provider: value } })}
                          options={[
                            { value: 'gmail', label: 'Gmail' },
                            { value: 'outlook', label: 'Outlook' },
                            { value: 'imap', label: 'IMAP' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Email Address</label>
                        <CustomInput
                          type="email"
                          value={selectedNode.data.config?.email || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { email: value } })}
                          placeholder="user@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Filter (Optional)</label>
                        <CustomInput
                          value={selectedNode.data.config?.filter || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { filter: value } })}
                          placeholder="subject:Invoice"
                        />
                      </div>
                    </div>
                  )}

                  {/* Form Submission */}
                  {selectedNode.data.templateType === 'form-submission' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Form ID</label>
                        <CustomInput
                          value={selectedNode.data.config?.formId || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { formId: value } })}
                          placeholder="contact-form"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Required Fields (comma-separated)</label>
                        <CustomInput
                          value={selectedNode.data.config?.requiredFields || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { requiredFields: value } })}
                          placeholder="name, email, message"
                        />
                      </div>
                    </div>
                  )}

                  {/* Database Change */}
                  {selectedNode.data.templateType === 'database-change' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Database Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.dbType || 'postgresql'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { dbType: value } })}
                          options={[
                            { value: 'postgresql', label: 'PostgreSQL' },
                            { value: 'mysql', label: 'MySQL' },
                            { value: 'mongodb', label: 'MongoDB' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Table/Collection</label>
                        <CustomInput
                          value={selectedNode.data.config?.table || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { table: value } })}
                          placeholder="users"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Operation</label>
                        <CustomSelect
                          value={selectedNode.data.config?.operation || 'insert'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { operation: value } })}
                          options={[
                            { value: 'insert', label: 'Insert' },
                            { value: 'update', label: 'Update' },
                            { value: 'delete', label: 'Delete' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* AI NODES */}
                  
                  {/* AI Agent */}
                  {selectedNode.data.templateType === 'ai-agent' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">AI Model</label>
                        <CustomSelect
                          value={selectedNode.data.config?.model || 'gpt-4'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { model: value } })}
                          options={[
                            { value: 'gpt-4', label: 'GPT-4' },
                            { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
                            { value: 'gpt-4o', label: 'GPT-4o' },
                            { value: 'claude-3-opus', label: 'Claude 3 Opus' },
                            { value: 'claude-3-sonnet', label: 'Claude 3 Sonnet' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">System Prompt</label>
                        <CustomTextarea
                          rows={4}
                          value={selectedNode.data.config?.systemPrompt || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { systemPrompt: value } })}
                          placeholder="You are a helpful AI assistant..."
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Instructions</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.instructions || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { instructions: value } })}
                          placeholder="Specific task instructions..."
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Temperature</label>
                        <CustomSelect
                          value={selectedNode.data.config?.temperature || '0.7'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { temperature: value } })}
                          options={[
                            { value: '0', label: '0 - Deterministic' },
                            { value: '0.3', label: '0.3 - Focused' },
                            { value: '0.7', label: '0.7 - Balanced' },
                            { value: '1.0', label: '1.0 - Creative' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* Text Generation */}
                  {selectedNode.data.templateType === 'text-generation' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Prompt Template</label>
                        <CustomTextarea
                          rows={4}
                          value={selectedNode.data.config?.prompt || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { prompt: value } })}
                          placeholder="Generate a {type} about {topic}..."
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Max Tokens</label>
                        <CustomInput
                          type="number"
                          value={selectedNode.data.config?.maxTokens || '1000'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { maxTokens: value } })}
                          placeholder="1000"
                        />
                      </div>
                    </div>
                  )}

                  {/* Document Intelligence */}
                  {selectedNode.data.templateType === 'document-intelligence' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Operation</label>
                        <CustomSelect
                          value={selectedNode.data.config?.operation || 'extract'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { operation: value } })}
                          options={[
                            { value: 'extract', label: 'Extract Data' },
                            { value: 'summarize', label: 'Summarize' },
                            { value: 'classify', label: 'Classify' },
                            { value: 'analyze', label: 'Analyze' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Document Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.docType || 'pdf'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { docType: value } })}
                          options={[
                            { value: 'pdf', label: 'PDF' },
                            { value: 'docx', label: 'Word Document' },
                            { value: 'image', label: 'Image (OCR)' },
                            { value: 'text', label: 'Text' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* Knowledge Retrieval (RAG) */}
                  {selectedNode.data.templateType === 'rag' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Knowledge Base</label>
                        <CustomSelect
                          value={selectedNode.data.config?.knowledgeBase || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { knowledgeBase: value } })}
                          options={[
                            { value: 'company-docs', label: 'Company Documents' },
                            { value: 'policies', label: 'Policies & Procedures' },
                            { value: 'custom', label: 'Custom Knowledge Base' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Query</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.query || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { query: value } })}
                          placeholder="What information to retrieve..."
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Top K Results</label>
                        <CustomInput
                          type="number"
                          value={selectedNode.data.config?.topK || '5'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { topK: value } })}
                          placeholder="5"
                        />
                      </div>
                    </div>
                  )}

                  {/* AI Decision Node */}
                  {selectedNode.data.templateType === 'ai-decision' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Decision Criteria</label>
                        <CustomTextarea
                          rows={4}
                          value={selectedNode.data.config?.criteria || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { criteria: value } })}
                          placeholder="Describe what the AI should evaluate..."
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Output Format</label>
                        <CustomSelect
                          value={selectedNode.data.config?.outputFormat || 'boolean'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { outputFormat: value } })}
                          options={[
                            { value: 'boolean', label: 'Yes/No' },
                            { value: 'score', label: 'Score (0-100)' },
                            { value: 'category', label: 'Category' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* DATA NODES */}

                  {/* Data Input */}
                  {selectedNode.data.templateType === 'data-input' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Input Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.inputType || 'json'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { inputType: value } })}
                          options={[
                            { value: 'json', label: 'JSON' },
                            { value: 'text', label: 'Text' },
                            { value: 'number', label: 'Number' },
                            { value: 'array', label: 'Array' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Default Value</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.defaultValue || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { defaultValue: value } })}
                          placeholder='{"key": "value"}'
                        />
                      </div>
                    </div>
                  )}

                  {/* Transform/Parse JSON */}
                  {selectedNode.data.templateType === 'transform-json' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Transformation Rule</label>
                        <CustomTextarea
                          rows={4}
                          value={selectedNode.data.config?.transformation || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { transformation: value } })}
                          placeholder="JSONPath or transformation logic..."
                        />
                      </div>
                    </div>
                  )}

                  {/* Format Text */}
                  {selectedNode.data.templateType === 'format-text' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Format Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.formatType || 'template'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { formatType: value } })}
                          options={[
                            { value: 'template', label: 'Template String' },
                            { value: 'uppercase', label: 'UPPERCASE' },
                            { value: 'lowercase', label: 'lowercase' },
                            { value: 'titlecase', label: 'Title Case' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Template</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.template || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { template: value } })}
                          placeholder="Hello {name}, your order {orderId} is ready."
                        />
                      </div>
                    </div>
                  )}

                  {/* Math/Calculation */}
                  {selectedNode.data.templateType === 'calculation' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Expression</label>
                        <CustomInput
                          value={selectedNode.data.config?.expression || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { expression: value } })}
                          placeholder="(a + b) * c"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Variables (JSON)</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.variables || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { variables: value } })}
                          placeholder='{"a": 10, "b": 20, "c": 2}'
                        />
                      </div>
                    </div>
                  )}

                  {/* Filter/Condition */}
                  {selectedNode.data.templateType === 'filter-condition' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Filter Expression</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.expression || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { expression: value } })}
                          placeholder="item.price > 100 && item.status === 'active'"
                        />
                      </div>
                    </div>
                  )}

                  {/* Merge/Split Data */}
                  {selectedNode.data.templateType === 'merge-split' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Operation</label>
                        <CustomSelect
                          value={selectedNode.data.config?.operation || 'merge'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { operation: value } })}
                          options={[
                            { value: 'merge', label: 'Merge Objects' },
                            { value: 'split', label: 'Split Array' },
                            { value: 'flatten', label: 'Flatten' },
                            { value: 'group', label: 'Group By' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* INTEGRATION NODES */}

                  {/* HTTP Request/API Call */}
                  {selectedNode.data.templateType === 'http-request' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">API Endpoint</label>
                        <CustomInput
                          value={selectedNode.data.config?.endpoint || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { endpoint: value } })}
                          placeholder="https://api.example.com/endpoint"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Method</label>
                        <CustomSelect
                          value={selectedNode.data.config?.method || 'GET'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { method: value } })}
                          options={[
                            { value: 'GET', label: 'GET' },
                            { value: 'POST', label: 'POST' },
                            { value: 'PUT', label: 'PUT' },
                            { value: 'PATCH', label: 'PATCH' },
                            { value: 'DELETE', label: 'DELETE' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Headers (JSON)</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.headers || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { headers: value } })}
                          placeholder='{"Authorization": "Bearer token"}'
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Body (JSON)</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.body || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { body: value } })}
                          placeholder='{"key": "value"}'
                        />
                      </div>
                    </div>
                  )}

                  {/* Google Sheets/Excel */}
                  {selectedNode.data.templateType === 'google-sheets' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Spreadsheet Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.type || 'google-sheets'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { type: value } })}
                          options={[
                            { value: 'google-sheets', label: 'Google Sheets' },
                            { value: 'excel', label: 'Excel Online' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Spreadsheet ID</label>
                        <CustomInput
                          value={selectedNode.data.config?.spreadsheetId || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { spreadsheetId: value } })}
                          placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Operation</label>
                        <CustomSelect
                          value={selectedNode.data.config?.operation || 'read'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { operation: value } })}
                          options={[
                            { value: 'read', label: 'Read Data' },
                            { value: 'write', label: 'Write Data' },
                            { value: 'append', label: 'Append Row' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Sheet Name/Range</label>
                        <CustomInput
                          value={selectedNode.data.config?.range || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { range: value } })}
                          placeholder="Sheet1!A1:D10"
                        />
                      </div>
                    </div>
                  )}

                  {/* Slack/Teams */}
                  {selectedNode.data.templateType === 'slack-teams' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Platform</label>
                        <CustomSelect
                          value={selectedNode.data.config?.platform || 'slack'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { platform: value } })}
                          options={[
                            { value: 'slack', label: 'Slack' },
                            { value: 'teams', label: 'Microsoft Teams' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Channel/Team</label>
                        <CustomInput
                          value={selectedNode.data.config?.channel || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { channel: value } })}
                          placeholder="#general or team-name"
                        />
                      </div>
                    </div>
                  )}

                  {/* Email Integration */}
                  {selectedNode.data.templateType === 'email-integration' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Email Provider</label>
                        <CustomSelect
                          value={selectedNode.data.config?.provider || 'gmail'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { provider: value } })}
                          options={[
                            { value: 'gmail', label: 'Gmail' },
                            { value: 'outlook', label: 'Outlook' },
                            { value: 'sendgrid', label: 'SendGrid' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">To</label>
                        <CustomInput
                          value={selectedNode.data.config?.to || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { to: value } })}
                          placeholder="recipient@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Subject</label>
                        <CustomInput
                          value={selectedNode.data.config?.subject || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { subject: value } })}
                          placeholder="Email subject"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Body</label>
                        <CustomTextarea
                          rows={4}
                          value={selectedNode.data.config?.body || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { body: value } })}
                          placeholder="Email body content..."
                        />
                      </div>
                    </div>
                  )}

                  {/* CRM Integration */}
                  {selectedNode.data.templateType === 'crm-integration' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">CRM System</label>
                        <CustomSelect
                          value={selectedNode.data.config?.crm || 'hubspot'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { crm: value } })}
                          options={[
                            { value: 'hubspot', label: 'HubSpot' },
                            { value: 'salesforce', label: 'Salesforce' },
                            { value: 'pipedrive', label: 'Pipedrive' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Operation</label>
                        <CustomSelect
                          value={selectedNode.data.config?.operation || 'create'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { operation: value } })}
                          options={[
                            { value: 'create', label: 'Create Contact/Lead' },
                            { value: 'update', label: 'Update Record' },
                            { value: 'search', label: 'Search Records' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* ERP/Accounting */}
                  {selectedNode.data.templateType === 'erp-accounting' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">System</label>
                        <CustomSelect
                          value={selectedNode.data.config?.system || 'quickbooks'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { system: value } })}
                          options={[
                            { value: 'quickbooks', label: 'QuickBooks' },
                            { value: 'xero', label: 'Xero' },
                            { value: 'sap', label: 'SAP' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Entity Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.entity || 'invoice'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { entity: value } })}
                          options={[
                            { value: 'invoice', label: 'Invoice' },
                            { value: 'customer', label: 'Customer' },
                            { value: 'payment', label: 'Payment' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* Cloud Storage */}
                  {selectedNode.data.templateType === 'cloud-storage' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Storage Provider</label>
                        <CustomSelect
                          value={selectedNode.data.config?.provider || 's3'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { provider: value } })}
                          options={[
                            { value: 's3', label: 'Amazon S3' },
                            { value: 'gdrive', label: 'Google Drive' },
                            { value: 'onedrive', label: 'OneDrive' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Bucket/Folder</label>
                        <CustomInput
                          value={selectedNode.data.config?.bucket || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { bucket: value } })}
                          placeholder="my-bucket or /folder/path"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Operation</label>
                        <CustomSelect
                          value={selectedNode.data.config?.operation || 'upload'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { operation: value } })}
                          options={[
                            { value: 'upload', label: 'Upload File' },
                            { value: 'download', label: 'Download File' },
                            { value: 'list', label: 'List Files' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* CONTROL FLOW NODES */}

                  {/* If/Else */}
                  {selectedNode.data.templateType === 'if-else' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Condition Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.conditionType || 'equals'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { conditionType: value } })}
                          options={[
                            { value: 'equals', label: 'Equals' },
                            { value: 'not-equals', label: 'Not Equals' },
                            { value: 'contains', label: 'Contains' },
                            { value: 'greater-than', label: 'Greater Than' },
                            { value: 'less-than', label: 'Less Than' },
                            { value: 'regex', label: 'Regex Match' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Field to Check</label>
                        <CustomInput
                          value={selectedNode.data.config?.field || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { field: value } })}
                          placeholder="data.status"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Value to Compare</label>
                        <CustomInput
                          value={selectedNode.data.config?.value || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { value: value } })}
                          placeholder="active"
                        />
                      </div>
                    </div>
                  )}

                  {/* Switch/Case */}
                  {selectedNode.data.templateType === 'switch-case' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Switch On Field</label>
                        <CustomInput
                          value={selectedNode.data.config?.switchField || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { switchField: value } })}
                          placeholder="data.type"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Cases (comma-separated)</label>
                        <CustomInput
                          value={selectedNode.data.config?.cases || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { cases: value } })}
                          placeholder="case1, case2, case3"
                        />
                      </div>
                    </div>
                  )}

                  {/* Loop/For Each */}
                  {selectedNode.data.templateType === 'loop-foreach' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Loop Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.loopType || 'foreach'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { loopType: value } })}
                          options={[
                            { value: 'foreach', label: 'For Each Item' },
                            { value: 'while', label: 'While Condition' },
                            { value: 'count', label: 'Fixed Count' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Array Field</label>
                        <CustomInput
                          value={selectedNode.data.config?.arrayField || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { arrayField: value } })}
                          placeholder="data.items"
                        />
                      </div>
                    </div>
                  )}

                  {/* Wait/Delay */}
                  {selectedNode.data.templateType === 'wait-delay' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Delay Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.delayType || 'duration'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { delayType: value } })}
                          options={[
                            { value: 'duration', label: 'Fixed Duration' },
                            { value: 'until', label: 'Until Time' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Duration (seconds)</label>
                        <CustomInput
                          type="number"
                          value={selectedNode.data.config?.duration || '60'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { duration: value } })}
                          placeholder="60"
                        />
                      </div>
                    </div>
                  )}

                  {/* Parallel Execution */}
                  {selectedNode.data.templateType === 'parallel-execution' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Max Concurrent Branches</label>
                        <CustomInput
                          type="number"
                          value={selectedNode.data.config?.maxConcurrent || '3'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { maxConcurrent: value } })}
                          placeholder="3"
                        />
                      </div>
                    </div>
                  )}

                  {/* End Node */}
                  {selectedNode.data.templateType === 'end-node' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Output Summary</label>
                        <CustomTextarea
                          rows={2}
                          value={selectedNode.data.config?.summary || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { summary: value } })}
                          placeholder="Workflow completed successfully"
                        />
                      </div>
                    </div>
                  )}

                  {/* NOTIFICATION NODES */}

                  {/* Slack/Teams Message */}
                  {selectedNode.data.templateType === 'slack-teams-message' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Platform</label>
                        <CustomSelect
                          value={selectedNode.data.config?.platform || 'slack'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { platform: value } })}
                          options={[
                            { value: 'slack', label: 'Slack' },
                            { value: 'teams', label: 'Microsoft Teams' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Channel</label>
                        <CustomInput
                          value={selectedNode.data.config?.channel || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { channel: value } })}
                          placeholder="#general"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Message</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.message || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { message: value } })}
                          placeholder="Your notification message..."
                        />
                      </div>
                    </div>
                  )}

                  {/* Email Notification */}
                  {selectedNode.data.templateType === 'email-notification' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">To</label>
                        <CustomInput
                          value={selectedNode.data.config?.to || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { to: value } })}
                          placeholder="recipient@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Subject</label>
                        <CustomInput
                          value={selectedNode.data.config?.subject || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { subject: value } })}
                          placeholder="Workflow Notification"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Message</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.message || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { message: value } })}
                          placeholder="Notification content..."
                        />
                      </div>
                    </div>
                  )}

                  {/* System Alert */}
                  {selectedNode.data.templateType === 'system-alert' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Alert Level</label>
                        <CustomSelect
                          value={selectedNode.data.config?.level || 'info'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { level: value } })}
                          options={[
                            { value: 'info', label: 'Info' },
                            { value: 'warning', label: 'Warning' },
                            { value: 'error', label: 'Error' },
                            { value: 'critical', label: 'Critical' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Message</label>
                        <CustomTextarea
                          rows={2}
                          value={selectedNode.data.config?.message || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { message: value } })}
                          placeholder="Alert message..."
                        />
                      </div>
                    </div>
                  )}

                  {/* Webhook Response */}
                  {selectedNode.data.templateType === 'webhook-response' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Status Code</label>
                        <CustomSelect
                          value={selectedNode.data.config?.statusCode || '200'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { statusCode: value } })}
                          options={[
                            { value: '200', label: '200 OK' },
                            { value: '201', label: '201 Created' },
                            { value: '400', label: '400 Bad Request' },
                            { value: '500', label: '500 Server Error' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Response Body (JSON)</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.response || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { response: value } })}
                          placeholder='{"success": true, "message": "Processed"}'
                        />
                      </div>
                    </div>
                  )}

                  {/* STORAGE & OUTPUT NODES */}

                  {/* Write to Database */}
                  {selectedNode.data.templateType === 'write-database' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Database Type</label>
                        <CustomSelect
                          value={selectedNode.data.config?.dbType || 'postgresql'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { dbType: value } })}
                          options={[
                            { value: 'postgresql', label: 'PostgreSQL' },
                            { value: 'mysql', label: 'MySQL' },
                            { value: 'mongodb', label: 'MongoDB' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Table/Collection</label>
                        <CustomInput
                          value={selectedNode.data.config?.table || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { table: value } })}
                          placeholder="table_name"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Data (JSON)</label>
                        <CustomTextarea
                          rows={4}
                          value={selectedNode.data.config?.data || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { data: value } })}
                          placeholder='{"column1": "value1", "column2": "value2"}'
                        />
                      </div>
                    </div>
                  )}

                  {/* Export File/Document */}
                  {selectedNode.data.templateType === 'export-file' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">File Format</label>
                        <CustomSelect
                          value={selectedNode.data.config?.format || 'pdf'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { format: value } })}
                          options={[
                            { value: 'pdf', label: 'PDF' },
                            { value: 'csv', label: 'CSV' },
                            { value: 'excel', label: 'Excel' },
                            { value: 'json', label: 'JSON' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">File Name</label>
                        <CustomInput
                          value={selectedNode.data.config?.fileName || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { fileName: value } })}
                          placeholder="export.pdf"
                        />
                      </div>
                    </div>
                  )}

                  {/* Store in Knowledgebase */}
                  {selectedNode.data.templateType === 'store-knowledge' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Knowledge Base</label>
                        <CustomSelect
                          value={selectedNode.data.config?.knowledgeBase || 'default'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { knowledgeBase: value } })}
                          options={[
                            { value: 'default', label: 'Default Knowledge Base' },
                            { value: 'company-docs', label: 'Company Documents' },
                            { value: 'custom', label: 'Custom' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Document Title</label>
                        <CustomInput
                          value={selectedNode.data.config?.title || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { title: value } })}
                          placeholder="Document title"
                        />
                      </div>
                    </div>
                  )}

                  {/* Return Output */}
                  {selectedNode.data.templateType === 'return-output' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Output Format</label>
                        <CustomSelect
                          value={selectedNode.data.config?.format || 'json'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { format: value } })}
                          options={[
                            { value: 'json', label: 'JSON' },
                            { value: 'text', label: 'Plain Text' },
                            { value: 'html', label: 'HTML' },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {/* HUMAN-IN-THE-LOOP NODES */}

                  {/* Approval Request */}
                  {selectedNode.data.templateType === 'approval-request' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Approver(s)</label>
                        <CustomInput
                          value={selectedNode.data.config?.approvers || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { approvers: value } })}
                          placeholder="email@example.com or user1, user2"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Request Title</label>
                        <CustomInput
                          value={selectedNode.data.config?.title || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { title: value } })}
                          placeholder="Approval Request"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Request Message</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.message || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { message: value } })}
                          placeholder="Please review and approve..."
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Timeout (hours)</label>
                        <CustomInput
                          type="number"
                          value={selectedNode.data.config?.timeout || '24'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { timeout: value } })}
                          placeholder="24"
                        />
                      </div>
                    </div>
                  )}

                  {/* Human Review Task */}
                  {selectedNode.data.templateType === 'human-review-task' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Reviewer(s)</label>
                        <CustomInput
                          value={selectedNode.data.config?.reviewers || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { reviewers: value } })}
                          placeholder="email@example.com or user1, user2"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Review Instructions</label>
                        <CustomTextarea
                          rows={4}
                          value={selectedNode.data.config?.instructions || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { instructions: value } })}
                          placeholder="Please review the following data and provide feedback..."
                        />
                      </div>
                    </div>
                  )}

                  {/* Assignment Node */}
                  {selectedNode.data.templateType === 'assignment-node' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Assign To</label>
                        <CustomInput
                          value={selectedNode.data.config?.assignee || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { assignee: value } })}
                          placeholder="email@example.com or team-name"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Task Title</label>
                        <CustomInput
                          value={selectedNode.data.config?.title || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { title: value } })}
                          placeholder="Task title"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Task Description</label>
                        <CustomTextarea
                          rows={3}
                          value={selectedNode.data.config?.description || ''}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { description: value } })}
                          placeholder="Detailed task description..."
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-700 mb-1">Priority</label>
                        <CustomSelect
                          value={selectedNode.data.config?.priority || 'medium'}
                          onChange={(value) => updateNodeData(selectedNode.id, { config: { priority: value } })}
                          options={[
                            { value: 'low', label: 'Low' },
                            { value: 'medium', label: 'Medium' },
                            { value: 'high', label: 'High' },
                            { value: 'urgent', label: 'Urgent' },
                          ]}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default WorkflowBuilderFlow;
