import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Save,
  Upload,
  Trash2,
  Plus,
  Zap,
  Database,
  Mail,
  FileText,
  Code,
  GitBranch,
  Filter,
  Circle,
  Check,
  X,
  Clock,
  ChevronRight,
  Search,
  Grid3x3,
  Workflow,
  Calculator,
  Shield,
  FileCheck,
  Target,
  Users,
  Megaphone,
  Activity
} from 'lucide-react';
import { useWorkspace } from '@/store/workspace';
import { builderService, agentsService } from '@/services/apiClient';
import type { Agent } from '@/services/agents.service';

// Workflow Node Types
interface WorkflowNode {
  id: string;
  type: string; // Allow any node type from templates
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  position: { x: number; y: number };
  data: {
    config?: Record<string, any>;
    employee?: string;
    integration?: string;
  };
  status?: 'idle' | 'running' | 'completed' | 'failed';
}

interface WorkflowConnection {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

interface WorkflowData {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'active' | 'paused';
}

// Node Templates
const NODE_TEMPLATES = {
  // 1. TRIGGER NODES - Start events
  'trigger': [
    { type: 'manual-trigger', label: 'Manual Trigger', icon: Play },
    { type: 'schedule-trigger', label: 'Schedule Trigger', icon: Clock },
    { type: 'webhook-trigger', label: 'Webhook Trigger', icon: Zap },
    { type: 'email-message-trigger', label: 'Email/Message Trigger', icon: Mail },
    { type: 'form-submission', label: 'Form Submission', icon: FileText },
    { type: 'database-change', label: 'Database Change', icon: Database },
  ],

  // 2. AI NODES - Core intelligence  
  'ai': [
    { type: 'ai-agent', label: 'AI Agent', icon: Users },
    { type: 'text-generation', label: 'Text Generation', icon: FileText },
    { type: 'document-intelligence', label: 'Document Intelligence', icon: FileCheck },
    { type: 'knowledge-retrieval', label: 'Knowledge Retrieval (RAG)', icon: Database },
    { type: 'ai-decision', label: 'Decision Node (AI Logic)', icon: GitBranch },
  ],

  // 3. DATA NODES - Data handling + transformation
  'data': [
    { type: 'data-input', label: 'Data Input', icon: Upload },
    { type: 'transform-json', label: 'Transform / Parse JSON', icon: Code },
    { type: 'format-text', label: 'Format Text', icon: FileText },
    { type: 'calculation', label: 'Math / Calculation', icon: Calculator },
    { type: 'filter-condition', label: 'Filter / Condition', icon: Filter },
    { type: 'merge-split', label: 'Merge / Split Data', icon: GitBranch },
  ],

  // 4. INTEGRATION NODES - Connect external systems
  'integration': [
    { type: 'http-request', label: 'HTTP Request / API Call', icon: Code },
    { type: 'google-sheets', label: 'Google Sheets / Excel', icon: Grid3x3 },
    { type: 'slack-teams', label: 'Slack / Teams', icon: Megaphone },
    { type: 'email-integration', label: 'Email / Gmail / Outlook', icon: Mail },
    { type: 'crm-integration', label: 'CRM (HubSpot, Salesforce)', icon: Users },
    { type: 'erp-accounting', label: 'ERP / Accounting (SAP, QuickBooks, Xero)', icon: Calculator },
    { type: 'cloud-storage', label: 'Cloud Storage (S3, Drive, OneDrive)', icon: Database },
  ],

  // 5. CONTROL FLOW NODES - Workflow logic & orchestration
  'control-flow': [
    { type: 'if-else', label: 'If / Else (Conditional Branch)', icon: GitBranch },
    { type: 'switch-case', label: 'Switch / Case', icon: Grid3x3 },
    { type: 'loop-foreach', label: 'Loop / For Each', icon: Activity },
    { type: 'wait-delay', label: 'Wait / Delay', icon: Clock },
    { type: 'parallel-execution', label: 'Parallel Execution', icon: Workflow },
    { type: 'end-node', label: 'End Node', icon: Circle },
  ],

  // 6. NOTIFICATION NODES - Send alerts or updates
  'notification': [
    { type: 'slack-teams-message', label: 'Slack / Teams Message', icon: Megaphone },
    { type: 'email-notification', label: 'Email Notification', icon: Mail },
    { type: 'system-alert', label: 'System Alert / In-App Notification', icon: Zap },
    { type: 'webhook-response', label: 'Webhook Response', icon: Code },
  ],

  // 7. STORAGE & OUTPUT NODES - Save or expose results
  'storage-output': [
    { type: 'write-database', label: 'Write to Database', icon: Database },
    { type: 'export-file', label: 'Export File / Document', icon: FileText },
    { type: 'store-knowledge', label: 'Store in Knowledgebase', icon: FileCheck },
    { type: 'return-output', label: 'Return Output / Webhook Response', icon: Check },
  ],

  // 8. HUMAN-IN-THE-LOOP NODES - Checkpoints for human review
  'human-review': [
    { type: 'approval-request', label: 'Approval Request', icon: Shield },
    { type: 'human-review-task', label: 'Human Review Task', icon: Users },
    { type: 'assignment-node', label: 'Assignment Node', icon: Target },
  ],
};

export const WorkflowBuilder: React.FC = () => {
  const { currentWorkspace: _currentWorkspace, currentWorkspace } = useWorkspace();
  const [_workflows, setWorkflows] = useState<WorkflowData[]>([]);
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowData | null>(null);
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [connections, setConnections] = useState<WorkflowConnection[]>([]);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [showNodePalette, setShowNodePalette] = useState(false);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [connectionStart, setConnectionStart] = useState<{ nodeId: string; type: 'output' } | null>(null);
  const [tempConnection, setTempConnection] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // ==================== PHASE 4: AI AGENT INTEGRATION ====================
  const [availableAgents, setAvailableAgents] = useState<Agent[]>([]);
  const [isLoadingAgents, setIsLoadingAgents] = useState(false);

  // Load AI agents for workflow nodes
  useEffect(() => {
    const loadAgents = async () => {
      setIsLoadingAgents(true);
      try {
        const agents = await agentsService.listAllAgents({ status: 'active' });
        setAvailableAgents(agents);
        console.log(' Loaded', agents.length, 'agents for workflows');
      } catch (error) {
        console.error(' Failed to load agents:', error);
      } finally {
        setIsLoadingAgents(false);
      }
    };
    loadAgents();
  }, []);

  // Execute multi-agent workflow
  const executeWorkflow = useCallback(async () => {
    if (!activeWorkflow || nodes.length === 0) return;
    const aiNodes = nodes.filter(n => n.type.startsWith('ai-'));
    if (aiNodes.length === 0) {
      console.warn(' No AI nodes in workflow');
      return;
    }
    try {
      console.log(' Executing multi-agent workflow');
      
      // Build agent assignments
      const agentAssignments = aiNodes
        .filter(n => n.data.employee)
        .map(node => ({
          step_id: node.id,
          agent_id: node.data.employee as string,
          instructions: node.data.config?.prompt || node.label
        }));
      
      const response = await builderService.executeMultiAgentWorkflow(
        activeWorkflow.id,
        agentAssignments,
        {
          workspace_id: currentWorkspace?.id,
          description: activeWorkflow.description || 'Execute workflow',
          coordination_strategy: 'sequential'
        }
      );
      
      if (response && response.execution_id) {
        console.log(' Workflow started:', response.execution_id);
        setNodes(prev => prev.map(node => 
          aiNodes.find(n => n.id === node.id) ? { ...node, status: 'running' } : node
        ));
      }
    } catch (error) {
      console.error(' Workflow execution failed:', error);
      alert('Failed to execute workflow. Please check your agent assignments.');
    }
  }, [activeWorkflow, nodes, connections, currentWorkspace]);
  // ==================== END PHASE 4 ====================

  // Workflow Templates
  const WORKFLOW_TEMPLATES = {
    'email-notification': {
      name: 'Email Notification',
      description: 'Send email on schedule',
      nodes: [
        {
          id: 'node-1',
          type: 'trigger' as const,
          label: 'Schedule',
          icon: Clock,
          position: { x: 100, y: 100 },
          data: { config: { scheduleType: 'cron', schedule: '0 9 * * *' } },
          status: 'idle' as const,
        },
        {
          id: 'node-2',
          type: 'action' as const,
          label: 'Send Email',
          icon: Mail,
          position: { x: 100, y: 250 },
          data: { config: { toEmail: '', subject: 'Daily Report', body: 'Your daily report is ready.' } },
          status: 'idle' as const,
        },
      ],
      connections: [{ id: 'conn-1', source: 'node-1', target: 'node-2' }],
    },
    'ai-content-pipeline': {
      name: 'AI Content Pipeline',
      description: 'Generate content with AI',
      nodes: [
        {
          id: 'node-1',
          type: 'trigger' as const,
          label: 'Webhook',
          icon: Zap,
          position: { x: 100, y: 100 },
          data: { config: { webhookUrl: '', method: 'POST' } },
          status: 'idle' as const,
        },
        {
          id: 'node-2',
          type: 'ai-employee' as const,
          label: 'Content Writer',
          icon: FileText,
          position: { x: 100, y: 250 },
          data: { employee: 'CY_CONTENT_WRITER', config: { prompt: 'Write a blog post about {{topic}}' } },
          status: 'idle' as const,
        },
        {
          id: 'node-3',
          type: 'action' as const,
          label: 'Create File',
          icon: FileText,
          position: { x: 100, y: 400 },
          data: { config: { filename: 'output.md' } },
          status: 'idle' as const,
        },
      ],
      connections: [
        { id: 'conn-1', source: 'node-1', target: 'node-2' },
        { id: 'conn-2', source: 'node-2', target: 'node-3' },
      ],
    },
  };

  const loadTemplate = useCallback((templateKey: string) => {
    const template = WORKFLOW_TEMPLATES[templateKey as keyof typeof WORKFLOW_TEMPLATES];
    if (template) {
      const newWorkflow: WorkflowData = {
        id: `workflow-${Date.now()}`,
        name: template.name,
        description: template.description,
        nodes: template.nodes,
        connections: template.connections,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'draft',
      };
      setActiveWorkflow(newWorkflow);
      setNodes(template.nodes);
      setConnections(template.connections);
      setWorkflows((prev) => [...prev, newWorkflow]);
    }
  }, []);

  // Initialize with empty workflow
  useEffect(() => {
    const initialWorkflow: WorkflowData = {
      id: 'workflow-1',
      name: 'Untitled Workflow',
      nodes: [],
      connections: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'draft',
    };
    setWorkflows([initialWorkflow]);
    setActiveWorkflow(initialWorkflow);
  }, []);

  // Add node to canvas
  const addNode = useCallback((template: any, position: { x: number; y: number }) => {
    const newNode: WorkflowNode = {
      id: `node-${Date.now()}`,
      type: template.type.includes('cy-') ? 'ai-employee' : 
            ['webhook', 'schedule', 'email', 'file'].includes(template.type) ? 'trigger' :
            ['if-else', 'filter', 'switch'].includes(template.type) ? 'condition' : 'action',
      label: template.label,
      icon: template.icon,
      position,
      data: {},
      status: 'idle',
    };
    setNodes((prev) => [...prev, newNode]);
    setShowNodePalette(false);
  }, []);

  // Delete node
  const deleteNode = useCallback((nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setConnections((prev) => prev.filter((c) => c.source !== nodeId && c.target !== nodeId));
    setSelectedNode(null);
  }, []);

  // Connect nodes
  const connectNodes = useCallback((sourceId: string, targetId: string) => {
    // Prevent self-connections and duplicate connections
    if (sourceId === targetId) {
      console.log(' Cannot connect node to itself');
      return;
    }
    const exists = connections.some(c => c.source === sourceId && c.target === targetId);
    if (exists) {
      console.log(' Connection already exists');
      return;
    }

    const connection: WorkflowConnection = {
      id: `conn-${Date.now()}`,
      source: sourceId,
      target: targetId,
    };
    setConnections((prev) => {
      const newConnections = [...prev, connection];
      console.log(' Connection created! Total connections:', newConnections.length);
      return newConnections;
    });
  }, [connections]);

  // Delete connection
  const deleteConnection = useCallback((connectionId: string) => {
    setConnections((prev) => prev.filter((c) => c.id !== connectionId));
  }, []);

  // Update node position
  const updateNodePosition = useCallback((nodeId: string, position: { x: number; y: number }) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === nodeId ? { ...node, position } : node
      )
    );
  }, []);

  // Update node data
  const updateNodeData = useCallback((nodeId: string, data: Record<string, any>) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      )
    );
    if (selectedNode?.id === nodeId) {
      setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, ...data } } : null);
    }
  }, [selectedNode]);

  // Handle node drag start
  const handleNodeDragStart = useCallback((e: React.MouseEvent, node: WorkflowNode) => {
    e.stopPropagation();
    setDraggingNodeId(node.id);
    setSelectedNode(node);
    
    // Get the canvas element to calculate proper offsets
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const scrollLeft = canvasRef.current.scrollLeft;
      const scrollTop = canvasRef.current.scrollTop;
      
      // Calculate offset accounting for scroll and zoom
      setDragOffset({
        x: (e.clientX - rect.left + scrollLeft) / zoom - node.position.x,
        y: (e.clientY - rect.top + scrollTop) / zoom - node.position.y,
      });
    }
  }, [zoom]);

  // Handle node drag
  const handleNodeDrag = useCallback((e: React.MouseEvent) => {
    if (draggingNodeId && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const scrollLeft = canvasRef.current.scrollLeft;
      const scrollTop = canvasRef.current.scrollTop;
      
      // Calculate new position accounting for scroll and zoom - NO RESTRICTIONS!
      const newX = (e.clientX - rect.left + scrollLeft) / zoom - dragOffset.x;
      const newY = (e.clientY - rect.top + scrollTop) / zoom - dragOffset.y;
      
      updateNodePosition(draggingNodeId, { x: newX, y: newY });
    }
  }, [draggingNodeId, dragOffset, updateNodePosition, zoom]);

  // Handle node drag end
  const handleNodeDragEnd = useCallback(() => {
    setDraggingNodeId(null);
  }, []);

  // Handle connection start (from output handle)
  const handleConnectionStart = useCallback((e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    e.preventDefault();
    setConnectionStart({ nodeId, type: 'output' });
    console.log(' Connection started from node:', nodeId);
  }, []);

  // Handle connection move (follow mouse)
  const handleConnectionMove = useCallback((e: React.MouseEvent) => {
    if (connectionStart && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const scrollLeft = canvasRef.current.scrollLeft;
      const scrollTop = canvasRef.current.scrollTop;
      setTempConnection({
        x: e.clientX - rect.left + scrollLeft,
        y: e.clientY - rect.top + scrollTop,
      });
    }
  }, [connectionStart]);

  // Handle connection end (to input handle)
  const handleConnectionEnd = useCallback((nodeId: string) => {
    if (connectionStart && connectionStart.nodeId !== nodeId) {
      console.log(' Connecting:', connectionStart.nodeId, '→', nodeId);
      connectNodes(connectionStart.nodeId, nodeId);
    }
    setConnectionStart(null);
    setTempConnection(null);
  }, [connectionStart, connectNodes]);

  // Cancel connection
  const handleCanvasClick = useCallback(() => {
    setConnectionStart(null);
    setTempConnection(null);
  }, []);

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + 0.1, 2));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - 0.1, 0.5));
  }, []);

  const handleZoomReset = useCallback(() => {
    setZoom(1);
    setCanvasOffset({ x: 0, y: 0 });
  }, []);

  // Canvas pan (with middle mouse button or space+drag)
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1) { // Middle mouse button
      e.preventDefault();
      setIsPanning(true);
      setPanStart({ x: e.clientX - canvasOffset.x, y: e.clientY - canvasOffset.y });
    }
  }, [canvasOffset]);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setCanvasOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    }
  }, [isPanning, panStart]);

  const handleCanvasMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Save workflow to backend
  const saveWorkflow = useCallback(async () => {
    if (!activeWorkflow) return;

    try {
      const workflowData = {
        id: activeWorkflow.id,
        name: activeWorkflow.name,
        description: activeWorkflow.description,
        nodes: nodes.map(node => ({
          id: node.id,
          type: node.type,
          label: node.label,
          position: node.position,
          data: node.data,
        })),
        connections: connections.map(conn => ({
          id: conn.id,
          source: conn.source,
          target: conn.target,
        })),
        status: activeWorkflow.status,
      };

      // Save to backend
      const response = await builderService.createWorkflow(currentWorkspace?.id || '', {
        name: workflowData.name,
        steps: workflowData.nodes.map((node: any) => ({
          type: node.type,
          config: node.data,
        })),
      });
      
      const updated: WorkflowData = {
        ...activeWorkflow,
        nodes,
        connections,
        updatedAt: new Date().toISOString(),
      };
      
      setActiveWorkflow(updated);
      setWorkflows((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
      
      console.log(' Workflow saved to backend:', response);
      alert('Workflow saved successfully!');
    } catch (error) {
      console.error(' Failed to save workflow:', error);
      alert('Failed to save workflow. Please try again.');
    }
  }, [activeWorkflow, nodes, connections]);

  // Run workflow on backend
  const runWorkflow = useCallback(async () => {
    if (!activeWorkflow) return;

    try {
      // Update all node statuses to running
      setNodes((prev) => prev.map(node => ({ ...node, status: 'running' })));

      console.log(' Executing workflow on backend:', activeWorkflow.id);
      
      // Execute on backend
      const response = await builderService.executeWorkflow(activeWorkflow.id, {
        nodes: nodes.map(node => ({
          id: node.id,
          type: node.type,
          label: node.label,
          data: node.data,
        })),
        connections: connections.map(conn => ({
          source: conn.source,
          target: conn.target,
        })),
      });

      console.log(' Workflow execution started:', response);

      // Simulate execution progress
      let currentIndex = 0;
      const executeNext = () => {
        if (currentIndex < nodes.length) {
          const currentNode = nodes[currentIndex];
          setNodes((prev) =>
            prev.map((node) =>
              node.id === currentNode.id
                ? { ...node, status: 'completed' }
                : node
            )
          );
          currentIndex++;
          setTimeout(executeNext, 1000);
        }
      };
      
      setTimeout(executeNext, 500);
      alert('Workflow execution started!');
    } catch (error) {
      console.error(' Failed to execute workflow:', error);
      setNodes((prev) => prev.map(node => ({ ...node, status: 'failed' })));
      alert('Failed to execute workflow. Please try again.');
    }
  }, [activeWorkflow, nodes, connections]);

  // Load workflows from backend
  useEffect(() => {
    const loadWorkflows = async () => {
      try {
        const response = await builderService.list(currentWorkspace?.id || '');
        if (response && Array.isArray(response)) {
          // Map backend workflows to our format
          const loadedWorkflows: WorkflowData[] = response.map((wf: any) => ({
            id: wf.id || `workflow-${Date.now()}`,
            name: wf.name || 'Untitled Workflow',
            description: wf.description,
            nodes: wf.nodes || [],
            connections: wf.connections || [],
            createdAt: wf.created_at || new Date().toISOString(),
            updatedAt: wf.updated_at || new Date().toISOString(),
            status: wf.status || 'draft',
          }));

          if (loadedWorkflows.length > 0) {
            setWorkflows(loadedWorkflows);
            setActiveWorkflow(loadedWorkflows[0]);
            setNodes(loadedWorkflows[0].nodes);
            setConnections(loadedWorkflows[0].connections);
          }
        }
      } catch (error) {
        console.error('Failed to load workflows:', error);
        // Keep default empty workflow if loading fails
      }
    };

    loadWorkflows();
  }, []);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-100">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Workflow className="w-5 h-5 text-gray-900" />
              <h1 className="text-h4 text-gray-900">
                {activeWorkflow?.name || 'Workflow Builder'}
              </h1>
            </div>
            {activeWorkflow?.status && (
              <span className={`px-3 py-1 rounded-full text-caption font-medium ${
                activeWorkflow.status === 'active' ? 'bg-green-100 text-green-700' :
                activeWorkflow.status === 'paused' ? 'bg-yellow-100 text-yellow-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {activeWorkflow.status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Template Dropdown */}
            <div className="relative group">
              <button className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-body-small text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Grid3x3 className="w-3.5 h-3.5" />
                Templates
                <ChevronRight className="w-3 h-3 rotate-90" />
              </button>
              <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="p-2 space-y-1">
                  <button
                    onClick={() => loadTemplate('email-notification')}
                    className="w-full text-left px-3 py-2 text-body-small text-gray-700 hover:bg-gray-100 rounded transition-colors"
                  >
                    <div className="font-medium">Email Notification</div>
                    <div className="text-caption text-gray-500">Send email on schedule</div>
                  </button>
                  <button
                    onClick={() => loadTemplate('ai-content-pipeline')}
                    className="w-full text-left px-3 py-2 text-body-small text-gray-700 hover:bg-gray-100 rounded transition-colors"
                  >
                    <div className="font-medium">AI Content Pipeline</div>
                    <div className="text-caption text-gray-500">Generate content with AI</div>
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowNodePalette(!showNodePalette)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-body-small text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Node
            </button>
            <button
              onClick={saveWorkflow}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-body-small text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
            <button
              onClick={() => {
                // Use multi-agent execution if agents are assigned to nodes
                const hasAgentAssignments = nodes.some(node => 
                  node.data && 'agentId' in node.data && node.data.agentId
                );
                if (hasAgentAssignments) {
                  executeWorkflow();
                } else {
                  runWorkflow();
                }
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-body-small text-white bg-black rounded-lg hover:bg-gray-800 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              Run
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative overflow-hidden bg-gray-50">
        {/* Canvas Area */}
        <div
          ref={canvasRef}
          className="absolute inset-0 overflow-auto cursor-grab active:cursor-grabbing"
          style={{
            backgroundImage: 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)',
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
          }}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={(e) => {
            handleNodeDrag(e);
            handleConnectionMove(e);
            handleCanvasMouseMove(e);
          }}
          onMouseUp={() => {
            handleNodeDragEnd();
            handleCanvasMouseUp();
          }}
          onClick={handleCanvasClick}
        >
            {/* Canvas content - 80% width/height centered with zoom/pan */}
            <div 
              className="min-h-full flex items-center justify-center p-12"
              style={{
                transform: `translate(${canvasOffset.x}px, ${canvasOffset.y}px) scale(${zoom})`,
                transformOrigin: 'center',
                transition: isPanning ? 'none' : 'transform 0.1s ease-out',
              }}
            >
              <div className="relative" style={{ width: '80%', minHeight: '80%' }}>
                {nodes.length === 0 ? (
                  /* Empty State */
                  <div className="flex flex-col items-center justify-center h-96 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                      <Workflow className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-h4 text-gray-900 mb-2">Build Your First Workflow</h3>
                    <p className="text-body text-gray-600 max-w-md mb-6">
                      Create automated workflows by connecting triggers, actions, and AI employees.
                    </p>
                    <button
                      onClick={() => setShowNodePalette(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-button text-white bg-black rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Add First Node
                    </button>
                  </div>
                ) : (
                  /* Nodes */
                  <>
                    {nodes.map((node) => (
                      <motion.div
                        key={node.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        style={{
                          position: 'absolute',
                          left: node.position.x,
                          top: node.position.y,
                          zIndex: 10,
                        }}
                        className="cursor-move select-none"
                        onMouseDown={(e) => handleNodeDragStart(e, node)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedNode(node);
                        }}
                      >
                        <div className={`bg-white border-2 rounded-xl shadow-sm hover:shadow-md transition-all ${
                          selectedNode?.id === node.id ? 'border-black' : 'border-gray-200'
                        }`}>
                          {/* Connection Handles */}
                          <div className="relative">
                            {/* Input Handle (top) - Receive connections */}
                            <div
                              className={`absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full transition-all cursor-crosshair z-20 ${
                                connectionStart ? 'bg-green-500 border-2 border-green-600 scale-110' : 'bg-white border-2 border-gray-300 hover:border-black hover:bg-gray-100'
                              }`}
                              onMouseUp={(e) => {
                                e.stopPropagation();
                                if (connectionStart) {
                                  handleConnectionEnd(node.id);
                                }
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (connectionStart) {
                                  handleConnectionEnd(node.id);
                                }
                              }}
                              title="Connect to this node (input)"
                            />
                            {/* Output Handle (bottom) - Start connections */}
                            <div
                              className={`absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full transition-all cursor-crosshair z-20 ${
                                connectionStart?.nodeId === node.id ? 'bg-blue-500 border-2 border-blue-600 scale-110' : 'bg-white border-2 border-gray-300 hover:border-black hover:bg-gray-100'
                              }`}
                              onMouseDown={(e) => {
                                e.stopPropagation();
                                handleConnectionStart(e, node.id);
                              }}
                              title="Connect from this node (output)"
                            />
                          </div>

                          <div className="flex items-start gap-3 min-w-[200px] p-4">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              node.type === 'trigger' ? 'bg-blue-100' :
                              node.type === 'action' ? 'bg-purple-100' :
                              node.type === 'condition' ? 'bg-yellow-100' :
                              node.type === 'ai-employee' ? 'bg-green-100' :
                              'bg-gray-100'
                            }`}>
                              <node.icon className={`w-5 h-5 ${
                                node.type === 'trigger' ? 'text-blue-600' :
                                node.type === 'action' ? 'text-purple-600' :
                                node.type === 'condition' ? 'text-yellow-600' :
                                node.type === 'ai-employee' ? 'text-green-600' :
                                'text-gray-600'
                              }`} />
                            </div>
                            <div className="flex-1">
                              <div className="text-body-small font-medium text-gray-900">
                                {node.label}
                              </div>
                              <div className="text-caption text-gray-500 capitalize">
                                {node.type.replace('-', ' ')}
                              </div>
                            </div>
                            {node.status && (
                              <div className="flex-shrink-0">
                                {node.status === 'completed' ? (
                                  <Check className="w-4 h-4 text-green-600" />
                                ) : node.status === 'failed' ? (
                                  <X className="w-4 h-4 text-red-600" />
                                ) : node.status === 'running' ? (
                                  <Circle className="w-4 h-4 text-blue-600 animate-pulse" />
                                ) : null}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    
                    {/* Connections SVG Layer - Always render, behind nodes */}
                    <svg 
                      className="absolute inset-0 pointer-events-none" 
                      style={{ 
                        width: '100%',
                        height: '100%',
                        zIndex: 1,
                        overflow: 'visible'
                      }}
                    >
                      <defs>
                        <marker
                          id="arrowhead"
                          markerWidth="10"
                          markerHeight="10"
                          refX="9"
                          refY="3"
                          orient="auto"
                        >
                          <polygon points="0 0, 10 3, 0 6" fill="#000000" />
                        </marker>
                      </defs>
                      
                      {connections.map((conn) => {
                        const sourceNode = nodes.find((n) => n.id === conn.source);
                        const targetNode = nodes.find((n) => n.id === conn.target);
                        if (!sourceNode || !targetNode) {
                          console.log(' Connection found but nodes missing:', conn);
                          return null;
                        }

                        // Calculate positions - center of node cards (200px wide)
                        const startX = sourceNode.position.x + 100;
                        const startY = sourceNode.position.y + 80; // Bottom of card
                        const endX = targetNode.position.x + 100;
                        const endY = targetNode.position.y - 10; // Top of card

                        // Create smooth vertical bezier curve
                        const controlOffset = Math.abs(endY - startY) * 0.5;
                        const controlPoint1Y = startY + controlOffset;
                        const controlPoint2Y = endY - controlOffset;

                        console.log('🎨 Drawing connection:', {
                          from: sourceNode.label,
                          to: targetNode.label,
                          path: `M ${startX},${startY} → C ${startX},${controlPoint1Y} ${endX},${controlPoint2Y} → ${endX},${endY}`
                        });

                        return (
                          <g key={conn.id}>
                            {/* Connection line with arrow */}
                            <path
                              d={`M ${startX} ${startY} C ${startX} ${controlPoint1Y}, ${endX} ${controlPoint2Y}, ${endX} ${endY}`}
                              stroke="#000000"
                              strokeWidth="3"
                              fill="none"
                              markerEnd="url(#arrowhead)"
                              className="pointer-events-auto cursor-pointer transition-all hover:stroke-gray-600"
                              style={{ pointerEvents: 'stroke' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm('Delete this connection?')) {
                                  deleteConnection(conn.id);
                                }
                              }}
                            />
                          </g>
                        );
                      })}
                    </svg>

                    {/* Temporary connection line while dragging */}
                    {connectionStart && tempConnection && (() => {
                      const sourceNode = nodes.find((n) => n.id === connectionStart.nodeId);
                      if (!sourceNode) return null;

                      const startX = sourceNode.position.x + 100;
                      const startY = sourceNode.position.y + 70;
                      const endX = tempConnection.x;
                      const endY = tempConnection.y;
                      const controlPoint1Y = startY + (endY - startY) * 0.5;
                      const controlPoint2Y = endY - (endY - startY) * 0.5;

                      return (
                        <svg 
                          className="absolute inset-0 w-full h-full pointer-events-none" 
                          style={{ zIndex: 100 }}
                        >
                          <path
                            d={`M ${startX} ${startY} C ${startX} ${controlPoint1Y}, ${endX} ${controlPoint2Y}, ${endX} ${endY}`}
                            stroke="#000000"
                            strokeWidth="3"
                            strokeDasharray="8,4"
                            fill="none"
                          />
                          <circle cx={endX} cy={endY} r="5" fill="#000000" />
                        </svg>
                      );
                    })()}
                  </>
                )}
              </div>
            </div>
          </div>

        {/* Debug Info - Top Left */}
        {connections.length > 0 && (
          <div className="absolute top-4 left-4 z-20 bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-caption">
            <div className="font-medium text-gray-900 mb-1">Connections: {connections.length}</div>
            {connections.map((conn, idx) => (
              <div key={conn.id} className="text-gray-600">
                {idx + 1}. {nodes.find(n => n.id === conn.source)?.label} → {nodes.find(n => n.id === conn.target)?.label}
              </div>
            ))}
          </div>
        )}

        {/* Connection Status Indicator */}
        {connectionStart && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg text-body-small font-medium">
            Click on a node's top handle to connect
          </div>
        )}

        {/* Zoom Controls - Bottom Center */}
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20"
        >
          <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg shadow-lg p-1">
            <button
              onClick={handleZoomOut}
              className="p-2 hover:bg-gray-100 rounded transition-colors"
              title="Zoom Out"
            >
              <Search className="w-4 h-4 text-gray-700 scale-75" />
            </button>
            <button
              onClick={handleZoomReset}
              className="px-3 py-1.5 hover:bg-gray-100 rounded transition-colors text-caption font-medium text-gray-700 min-w-[60px]"
              title="Reset Zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              onClick={handleZoomIn}
              className="p-2 hover:bg-gray-100 rounded transition-colors"
              title="Zoom In"
            >
              <Search className="w-4 h-4 text-gray-700 scale-125" />
            </button>
          </div>
        </motion.div>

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
                  <h3 className="text-body font-medium text-gray-900">Add Node</h3>
                  <button
                    onClick={() => setShowNodePalette(false)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search nodes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {Object.entries(NODE_TEMPLATES).map(([category, templates]) => {
                  // Format category names for display
                  const categoryNames: Record<string, string> = {
                    'trigger': '1. Trigger Nodes',
                    'ai': '2. AI Nodes',
                    'data': '3. Data Nodes',
                    'integration': '4. Integration Nodes',
                    'control-flow': '5. Control Flow Nodes',
                    'notification': '6. Notification Nodes',
                    'storage-output': '7. Storage & Output Nodes',
                    'human-review': '8. Human-in-the-Loop Nodes'
                  };
                  
                  // Filter templates based on search query
                  const filteredTemplates = templates.filter(template =>
                    template.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    template.type.toLowerCase().includes(searchQuery.toLowerCase())
                  );
                  
                  // Don't show category if no templates match search
                  if (filteredTemplates.length === 0) return null;
                  
                  return (
                  <div key={category}>
                    <h4 className="text-caption font-medium text-gray-500 uppercase tracking-wider mb-3">
                      {categoryNames[category] || category.replace('-', ' ')}
                    </h4>
                    <div className="space-y-2">
                      {filteredTemplates.map((template) => (
                        <button
                          key={template.type}
                          onClick={() => addNode(template, { x: 100, y: 100 + nodes.length * 120 })}
                          className="w-full flex items-center gap-3 p-3 text-left border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-all group"
                        >
                          <div className="w-10 h-10 rounded-lg bg-gray-100 group-hover:bg-black flex items-center justify-center transition-colors">
                            <template.icon className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
                          </div>
                          <div className="flex-1">
                            <div className="text-body-small font-medium text-gray-900">
                              {template.label}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-black transition-colors" />
                        </button>
                      ))}
                    </div>
                  </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Node Properties Panel - Floating Modal */}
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
                  <h3 className="text-body font-medium text-gray-900">Node Properties</h3>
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
                <div>
                  <label className="block text-caption font-medium text-gray-700 mb-2">
                    Node Name
                  </label>
                  <input
                    type="text"
                    value={selectedNode.label}
                    onChange={(e) => {
                      setNodes((prev) =>
                        prev.map((n) => (n.id === selectedNode.id ? { ...n, label: e.target.value } : n))
                      );
                      setSelectedNode({ ...selectedNode, label: e.target.value });
                    }}
                    className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-caption font-medium text-gray-700 mb-2">
                    Node Type
                  </label>
                  <div className="px-3 py-2 text-body-small border border-gray-200 rounded-lg bg-gray-50">
                    {selectedNode.type.replace('-', ' ').charAt(0).toUpperCase() + selectedNode.type.replace('-', ' ').slice(1)}
                  </div>
                </div>

                {/* Configuration Forms Based on Node Type */}
                <div className="space-y-4">
                  <label className="block text-caption font-medium text-gray-700">
                    Configuration
                  </label>

                  {/* Webhook Configuration */}
                  {selectedNode.label.toLowerCase().includes('webhook') && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Webhook URL</label>
                        <input
                          type="text"
                          placeholder="https://..."
                          value={selectedNode.data.config?.webhookUrl || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, webhookUrl: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">HTTP Method</label>
                        <select
                          value={selectedNode.data.config?.method || 'POST'}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, method: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="GET">GET</option>
                          <option value="POST">POST</option>
                          <option value="PUT">PUT</option>
                          <option value="DELETE">DELETE</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Email Configuration */}
                  {selectedNode.label.toLowerCase().includes('email') && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">To Email</label>
                        <input
                          type="email"
                          placeholder="recipient@example.com"
                          value={selectedNode.data.config?.toEmail || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, toEmail: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Subject</label>
                        <input
                          type="text"
                          placeholder="Email subject..."
                          value={selectedNode.data.config?.subject || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, subject: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Body</label>
                        <textarea
                          placeholder="Email body..."
                          value={selectedNode.data.config?.body || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, body: e.target.value } })}
                          rows={4}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                    </div>
                  )}

                  {/* Schedule Configuration */}
                  {selectedNode.label.toLowerCase().includes('schedule') && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Schedule Type</label>
                        <select
                          value={selectedNode.data.config?.scheduleType || 'cron'}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, scheduleType: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="cron">Cron Expression</option>
                          <option value="interval">Interval</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">
                          {selectedNode.data.config?.scheduleType === 'interval' ? 'Interval (seconds)' : 'Cron Expression'}
                        </label>
                        <input
                          type="text"
                          placeholder={selectedNode.data.config?.scheduleType === 'interval' ? '3600' : '0 0 * * *'}
                          value={selectedNode.data.config?.schedule || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, schedule: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                    </div>
                  )}

                  {/* API Call Configuration */}
                  {selectedNode.label.toLowerCase().includes('api') && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">API Endpoint</label>
                        <input
                          type="text"
                          placeholder="https://api.example.com/endpoint"
                          value={selectedNode.data.config?.apiUrl || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, apiUrl: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Method</label>
                        <select
                          value={selectedNode.data.config?.apiMethod || 'GET'}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, apiMethod: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="GET">GET</option>
                          <option value="POST">POST</option>
                          <option value="PUT">PUT</option>
                          <option value="DELETE">DELETE</option>
                          <option value="PATCH">PATCH</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Headers (JSON)</label>
                        <textarea
                          placeholder='{"Authorization": "Bearer token"}'
                          value={selectedNode.data.config?.headers || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, headers: e.target.value } })}
                          rows={3}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {/* AI Agent Configuration */}
                  {selectedNode.type.startsWith('ai-') && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">
                          Select AI Employee
                          {isLoadingAgents && <span className="ml-2 text-xs text-gray-400">(Loading...)</span>}
                        </label>
                        <select
                          value={selectedNode.data.employee || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { employee: e.target.value })}
                          disabled={isLoadingAgents}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-50"
                        >
                          <option value="">
                            {isLoadingAgents ? 'Loading agents...' : 'Select AI Employee...'}
                          </option>
                          {availableAgents.map((agent) => (
                            <option key={agent.id} value={agent.id}>
                              {agent.name} - {agent.specializations.join(', ')}
                            </option>
                          ))}
                        </select>
                        {selectedNode.data.employee && availableAgents.find(a => a.id === selectedNode.data.employee) && (
                          <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
                            <strong>Status:</strong> {availableAgents.find(a => a.id === selectedNode.data.employee)?.status}
                            {availableAgents.find(a => a.id === selectedNode.data.employee)?.performance_score && (
                              <span className="ml-2">
                                | <strong>Performance:</strong> {Math.round((availableAgents.find(a => a.id === selectedNode.data.employee)?.performance_score || 0) * 100)}%
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Task Instructions</label>
                        <textarea
                          placeholder="Describe what this AI employee should do..."
                          value={selectedNode.data.config?.prompt || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, prompt: e.target.value } })}
                          rows={4}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                    </div>
                  )}

                  {/* Condition Configuration */}
                  {selectedNode.type === 'condition' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Condition Type</label>
                        <select
                          value={selectedNode.data.config?.conditionType || 'if-else'}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, conditionType: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="if-else">If/Else</option>
                          <option value="equals">Equals</option>
                          <option value="contains">Contains</option>
                          <option value="greater-than">Greater Than</option>
                          <option value="less-than">Less Than</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Condition Value</label>
                        <input
                          type="text"
                          placeholder="Value to compare..."
                          value={selectedNode.data.config?.conditionValue || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, conditionValue: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                    </div>
                  )}

                  {/* Database Query Configuration */}
                  {selectedNode.label.toLowerCase().includes('database') && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Query Type</label>
                        <select
                          value={selectedNode.data.config?.queryType || 'SELECT'}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, queryType: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="SELECT">SELECT</option>
                          <option value="INSERT">INSERT</option>
                          <option value="UPDATE">UPDATE</option>
                          <option value="DELETE">DELETE</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">SQL Query</label>
                        <textarea
                          placeholder="SELECT * FROM table WHERE..."
                          value={selectedNode.data.config?.query || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, query: e.target.value } })}
                          rows={4}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {/* Manual Trigger Configuration */}
                  {selectedNode.type === 'manual-trigger' && (
                    <div className="space-y-3">
                      <div className="p-3 bg-gray-50 rounded text-caption text-gray-600">
                        This workflow will start when manually triggered by a user.
                      </div>
                    </div>
                  )}

                  {/* Form Submission Configuration */}
                  {selectedNode.type === 'form-submission' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Form ID</label>
                        <input
                          type="text"
                          placeholder="form-123"
                          value={selectedNode.data.config?.formId || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, formId: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                    </div>
                  )}

                  {/* Data Input Configuration */}
                  {selectedNode.type === 'data-input' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Input Format</label>
                        <select
                          value={selectedNode.data.config?.inputFormat || 'json'}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, inputFormat: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="json">JSON</option>
                          <option value="text">Text</option>
                          <option value="form">Form Fields</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Input Data</label>
                        <textarea
                          placeholder='{"key": "value"}'
                          value={selectedNode.data.config?.inputData || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, inputData: e.target.value } })}
                          rows={4}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {/* Transform JSON Configuration */}
                  {selectedNode.type === 'transform-json' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Transformation Script</label>
                        <textarea
                          placeholder="// Transform data here&#10;return data.map(item => ({ ...item, transformed: true }));"
                          value={selectedNode.data.config?.transformScript || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, transformScript: e.target.value } })}
                          rows={6}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {/* Loop Configuration */}
                  {selectedNode.type === 'loop-foreach' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Array Path</label>
                        <input
                          type="text"
                          placeholder="data.items"
                          value={selectedNode.data.config?.arrayPath || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, arrayPath: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Max Iterations</label>
                        <input
                          type="number"
                          placeholder="100"
                          value={selectedNode.data.config?.maxIterations || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, maxIterations: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                    </div>
                  )}

                  {/* Wait/Delay Configuration */}
                  {selectedNode.type === 'wait-delay' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Delay Type</label>
                        <select
                          value={selectedNode.data.config?.delayType || 'fixed'}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, delayType: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="fixed">Fixed Duration</option>
                          <option value="until">Until Specific Time</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">
                          {selectedNode.data.config?.delayType === 'until' ? 'Wait Until' : 'Duration (seconds)'}
                        </label>
                        <input
                          type={selectedNode.data.config?.delayType === 'until' ? 'datetime-local' : 'number'}
                          placeholder="60"
                          value={selectedNode.data.config?.delayValue || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, delayValue: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                    </div>
                  )}

                  {/* Approval Request Configuration */}
                  {selectedNode.type === 'approval-request' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Approver Email</label>
                        <input
                          type="email"
                          placeholder="approver@company.com"
                          value={selectedNode.data.config?.approverEmail || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, approverEmail: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Approval Message</label>
                        <textarea
                          placeholder="Please review and approve..."
                          value={selectedNode.data.config?.approvalMessage || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, approvalMessage: e.target.value } })}
                          rows={3}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Timeout (hours)</label>
                        <input
                          type="number"
                          placeholder="24"
                          value={selectedNode.data.config?.timeout || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, timeout: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                    </div>
                  )}

                  {/* Integration Nodes Configuration */}
                  {(selectedNode.type === 'google-sheets' || selectedNode.type === 'cloud-storage' || selectedNode.type === 'crm-integration') && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Connection</label>
                        <select
                          value={selectedNode.data.config?.connection || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, connection: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="">Select Connection...</option>
                          <option value="conn-1">Connection 1</option>
                          <option value="conn-2">Connection 2</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Action</label>
                        <select
                          value={selectedNode.data.config?.action || 'read'}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, action: e.target.value } })}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="read">Read</option>
                          <option value="write">Write</option>
                          <option value="update">Update</option>
                          <option value="delete">Delete</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Generic configuration for other node types */}
                  {!selectedNode.type.includes('trigger') &&
                   !selectedNode.type.includes('email') &&
                   !selectedNode.type.includes('webhook') &&
                   !selectedNode.type.includes('schedule') &&
                   !selectedNode.type.includes('api') &&
                   !selectedNode.type.includes('database') &&
                   !selectedNode.type.includes('data-input') &&
                   !selectedNode.type.includes('transform') &&
                   !selectedNode.type.includes('loop') &&
                   !selectedNode.type.includes('wait') &&
                   !selectedNode.type.includes('approval') &&
                   !selectedNode.type.includes('google-sheets') &&
                   !selectedNode.type.includes('cloud-storage') &&
                   !selectedNode.type.includes('crm-integration') &&
                   !selectedNode.type.startsWith('ai-') &&
                   selectedNode.type !== 'condition' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-caption text-gray-600 mb-1">Description</label>
                        <textarea
                          placeholder="Describe what this node does..."
                          value={selectedNode.data.config?.description || ''}
                          onChange={(e) => updateNodeData(selectedNode.id, { config: { ...selectedNode.data.config, description: e.target.value } })}
                          rows={3}
                          className="w-full px-3 py-2 text-body-small border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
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

export default WorkflowBuilder;
