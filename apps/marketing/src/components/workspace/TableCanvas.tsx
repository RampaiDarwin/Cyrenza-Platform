import React, { useState } from 'react';
import { Type, Hash, Calendar, DollarSign, ChevronDown, Tag, Percent, Star, BarChart3, X, Plus } from 'lucide-react';
import { useWorkspace } from '@/store/workspace';
import { AIChatSidePeek } from './AIChatSidePeek';
import { AIChatFloatingButton } from './AIChatFloatingButton';

interface TableCanvasProps {
  // Props can be added here if needed in the future
}

interface Cell {
  value: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'select' | 'tag' | 'attachment' | 'computed';
  sourceEvidence?: string; // Citation link to PDF/document snippet
  confidenceScore?: number; // AI confidence (0-100)
  humanReviewRequired?: boolean; // Needs human validation
  lastReviewer?: string; // Who last validated this
  linkedDocument?: string; // Attachment preview link
}

interface Entity {
  id: string; // Auto-generated unique identifier
  entityType: 'document' | 'task' | 'project' | 'case' | 'record' | 'deal' | 'claim';
  title: string; // Human-readable name
  createdAt: string;
  updatedAt: string;
  assignedEmployee?: string; // AI Employee or human
  status: 'open' | 'in-progress' | 'completed' | 'needs-review' | 'flagged';
}

interface TableColumn {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'select' | 'tag' | 'attachment' | 'computed' | 'percentage' | 'rating' | 'metric';
  category: 'core' | 'ai-specific' | 'domain-specific' | 'universal-metadata' | 'performance-quality' | 'compliance-audit';
  computed?: boolean; // Auto-calculated field
  dynamic?: boolean; // Can be added by AI when patterns detected
  aiEmployee?: string; // Which AI Employee typically extracts this
  businessDomain?: 'insurance' | 'legal' | 'financial' | 'real-estate' | 'marketing' | 'consulting' | 'operations' | 'workflow';
}

interface TableData {
  [key: string]: Cell;
}

export const TableCanvas: React.FC<TableCanvasProps> = () => {
  const { canvasTitle, setCanvasTitle } = useWorkspace();
  const [tableData, setTableData] = useState<TableData>({});
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [isSelectingMultiple, setIsSelectingMultiple] = useState(false);
  const [activeBusinessDomain, setActiveBusinessDomain] = useState<string | null>(null);
  const [activeAIEmployee, setActiveAIEmployee] = useState<string | null>(null);
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartCell, setDragStartCell] = useState<{ entityId: string; columnId: string } | null>(null);
  const [customColumns, setCustomColumns] = useState<TableColumn[]>([]);
  const [showAddPropertyModal, setShowAddPropertyModal] = useState(false);
  const [newPropertyName, setNewPropertyName] = useState('');
  const [newPropertyType, setNewPropertyType] = useState<TableColumn['type']>('text');
  const [columnWidths, setColumnWidths] = useState<{ [key: string]: number }>({});
  const [isResizing, setIsResizing] = useState(false);
  const [resizingColumn, setResizingColumn] = useState<string | null>(null);
  const [resizeStartX, setResizeStartX] = useState(0);
  const [resizeStartWidth, setResizeStartWidth] = useState(0);

  // Comprehensive 62 AI Knowledge Workers Property Extraction Framework
  const tableColumns: TableColumn[] = [
    // Core Properties (exist everywhere)
    { id: 'id', label: 'Entity ID', type: 'text', category: 'core' },
    { id: 'entityType', label: 'Entity Type', type: 'select', category: 'core' },
    { id: 'title', label: 'Title/Name', type: 'text', category: 'core' },
    { id: 'status', label: 'Status', type: 'select', category: 'core' },
    { id: 'assignedEmployee', label: 'Assigned AI Employee', type: 'select', category: 'core' },
    
    // Universal Metadata Properties
    { id: 'documentId', label: 'Document ID', type: 'text', category: 'universal-metadata' },
    { id: 'creationDate', label: 'Creation Date', type: 'date', category: 'universal-metadata' },
    { id: 'lastModified', label: 'Last Modified', type: 'date', category: 'universal-metadata' },
    { id: 'author', label: 'Author/Creator', type: 'text', category: 'universal-metadata' },
    { id: 'department', label: 'Department', type: 'select', category: 'universal-metadata' },
    
    // Performance & Quality Metrics
    { id: 'processingTime', label: 'Processing Time', type: 'number', category: 'performance-quality', computed: true },
    { id: 'accuracyScore', label: 'Accuracy Score', type: 'percentage', category: 'performance-quality', computed: true },
    { id: 'confidenceLevel', label: 'Confidence Level', type: 'percentage', category: 'performance-quality', computed: true },
    
    // Compliance & Audit Trail
    { id: 'complianceStatus', label: 'Compliance Status', type: 'select', category: 'compliance-audit' },
    { id: 'auditTimestamp', label: 'Audit Timestamp', type: 'date', category: 'compliance-audit' },
    { id: 'retentionSchedule', label: 'Retention Schedule', type: 'date', category: 'compliance-audit' },

    // Insurance Domain Properties
    { id: 'riskFactors', label: 'Risk Factors', type: 'text', category: 'domain-specific', aiEmployee: 'CY_ACTUARY', businessDomain: 'insurance' },
    { id: 'mortalityRates', label: 'Mortality Rates', type: 'percentage', category: 'domain-specific', aiEmployee: 'CY_ACTUARY', businessDomain: 'insurance' },
    { id: 'reserveCalculations', label: 'Reserve Calculations', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_ACTUARY', businessDomain: 'insurance' },
    { id: 'riskAssessmentScores', label: 'Risk Assessment Scores', type: 'rating', category: 'domain-specific', aiEmployee: 'CY_UNDERWRITER', businessDomain: 'insurance' },
    { id: 'coverageMappings', label: 'Coverage Mappings', type: 'text', category: 'domain-specific', aiEmployee: 'CY_UNDERWRITER', businessDomain: 'insurance' },
    { id: 'premiumCalculations', label: 'Premium Calculations', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_UNDERWRITER', businessDomain: 'insurance' },
    { id: 'claimsValidationData', label: 'Claims Validation Data', type: 'text', category: 'domain-specific', aiEmployee: 'CY_CLAIMS_SPECIALIST', businessDomain: 'insurance' },
    { id: 'hazardAssessments', label: 'Hazard Assessments', type: 'rating', category: 'domain-specific', aiEmployee: 'CY_CLAIMS_SPECIALIST', businessDomain: 'insurance' },
    { id: 'damageValuations', label: 'Damage Valuations', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_CLAIMS_SPECIALIST', businessDomain: 'insurance' },
    { id: 'settlementAmounts', label: 'Settlement Amounts', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_CLAIMS_SPECIALIST', businessDomain: 'insurance' },

    // Legal Domain Properties
    { id: 'keyContractClauses', label: 'Key Contract Clauses', type: 'text', category: 'domain-specific', aiEmployee: 'CY_CORPORATE_LAWYER', businessDomain: 'legal' },
    { id: 'legalObligations', label: 'Legal Obligations', type: 'text', category: 'domain-specific', aiEmployee: 'CY_CORPORATE_LAWYER', businessDomain: 'legal' },
    { id: 'contractTerms', label: 'Contract Terms', type: 'text', category: 'domain-specific', aiEmployee: 'CY_CONTRACT_ANALYST', businessDomain: 'legal' },
    { id: 'renewalDates', label: 'Renewal Dates', type: 'date', category: 'domain-specific', aiEmployee: 'CY_CONTRACT_ANALYST', businessDomain: 'legal' },
    { id: 'caseSummaries', label: 'Case Summaries', type: 'text', category: 'domain-specific', aiEmployee: 'CY_LITIGATION_ANALYST', businessDomain: 'legal' },
    { id: 'evidenceMarkers', label: 'Evidence Markers', type: 'text', category: 'domain-specific', aiEmployee: 'CY_LITIGATION_ANALYST', businessDomain: 'legal' },
    { id: 'legalPrecedents', label: 'Legal Precedents', type: 'text', category: 'domain-specific', aiEmployee: 'CY_LITIGATION_ANALYST', businessDomain: 'legal' },
    { id: 'employmentTerms', label: 'Employment Terms', type: 'text', category: 'domain-specific', aiEmployee: 'CY_EMPLOYMENT_LAWYER', businessDomain: 'legal' },
    { id: 'policyViolations', label: 'Policy Violations', type: 'text', category: 'domain-specific', aiEmployee: 'CY_EMPLOYMENT_LAWYER', businessDomain: 'legal' },

    // Financial Domain Properties
    { id: 'financialRatios', label: 'Financial Ratios', type: 'number', category: 'domain-specific', aiEmployee: 'CY_INVESTMENT_ANALYST', businessDomain: 'financial' },
    { id: 'marketTrends', label: 'Market Trends', type: 'text', category: 'domain-specific', aiEmployee: 'CY_INVESTMENT_ANALYST', businessDomain: 'financial' },
    { id: 'investmentMetrics', label: 'Investment Metrics', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_INVESTMENT_ANALYST', businessDomain: 'financial' },
    { id: 'accountBalances', label: 'Account Balances', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_FINANCIAL_ACCOUNTANT', businessDomain: 'financial' },
    { id: 'transactionDetails', label: 'Transaction Details', type: 'text', category: 'domain-specific', aiEmployee: 'CY_FINANCIAL_ACCOUNTANT', businessDomain: 'financial' },
    { id: 'cashFlowData', label: 'Cash Flow Data', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_TREASURY_SPECIALIST', businessDomain: 'financial' },
    { id: 'liquidityRatios', label: 'Liquidity Ratios', type: 'number', category: 'domain-specific', aiEmployee: 'CY_TREASURY_SPECIALIST', businessDomain: 'financial' },
    { id: 'investmentYields', label: 'Investment Yields', type: 'percentage', category: 'domain-specific', aiEmployee: 'CY_TREASURY_SPECIALIST', businessDomain: 'financial' },
    { id: 'auditFindings', label: 'Audit Findings', type: 'text', category: 'domain-specific', aiEmployee: 'CY_AUDITOR', businessDomain: 'financial' },
    { id: 'controlAssessments', label: 'Control Assessments', type: 'rating', category: 'domain-specific', aiEmployee: 'CY_AUDITOR', businessDomain: 'financial' },
    
    // Real Estate Domain Properties
    { id: 'assetPerformance', label: 'Asset Performance', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_CRE_ASSET_MANAGER', businessDomain: 'real-estate' },
    { id: 'propertyFinancials', label: 'Property Financials', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_CRE_ASSET_MANAGER', businessDomain: 'real-estate' },
    { id: 'leaseTerms', label: 'Lease Terms', type: 'text', category: 'domain-specific', aiEmployee: 'CY_CRE_ASSET_MANAGER', businessDomain: 'real-estate' },
    { id: 'propertyFeatures', label: 'Property Features', type: 'text', category: 'domain-specific', aiEmployee: 'CY_PROPERTY_MANAGER', businessDomain: 'real-estate' },
    { id: 'maintenanceRecords', label: 'Maintenance Records', type: 'text', category: 'domain-specific', aiEmployee: 'CY_PROPERTY_MANAGER', businessDomain: 'real-estate' },
    { id: 'tenantData', label: 'Tenant Data', type: 'text', category: 'domain-specific', aiEmployee: 'CY_PROPERTY_MANAGER', businessDomain: 'real-estate' },
    { id: 'propertyValuations', label: 'Property Valuations', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_CRE_VALUATION_EMPLOYEE', businessDomain: 'real-estate' },
    { id: 'marketComparables', label: 'Market Comparables', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_CRE_VALUATION_EMPLOYEE', businessDomain: 'real-estate' },
    { id: 'leaseDates', label: 'Lease Dates', type: 'date', category: 'domain-specific', aiEmployee: 'CY_LEASING_RENT_AGENT', businessDomain: 'real-estate' },
    { id: 'rentSchedules', label: 'Rent Schedules', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_LEASING_RENT_AGENT', businessDomain: 'real-estate' },

    // Marketing Domain Properties
    { id: 'campaignMetrics', label: 'Campaign Metrics', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_DIGITAL_MARKETING_STRATEGIST', businessDomain: 'marketing' },
    { id: 'customerInsights', label: 'Customer Insights', type: 'text', category: 'domain-specific', aiEmployee: 'CY_DIGITAL_MARKETING_STRATEGIST', businessDomain: 'marketing' },
    { id: 'customerBehavior', label: 'Customer Behavior', type: 'text', category: 'domain-specific', aiEmployee: 'CY_MARKETING_DATA_ANALYST', businessDomain: 'marketing' },
    { id: 'campaignPerformance', label: 'Campaign Performance', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_MARKETING_DATA_ANALYST', businessDomain: 'marketing' },
    { id: 'roiMetrics', label: 'ROI Metrics', type: 'percentage', category: 'domain-specific', aiEmployee: 'CY_MARKETING_DATA_ANALYST', businessDomain: 'marketing' },
    { id: 'brandStandardsAdherence', label: 'Brand Standards Adherence', type: 'rating', category: 'domain-specific', aiEmployee: 'CY_AD_STANDARDS_COMPLIANCE_EMPLOYEE', businessDomain: 'marketing' },
    { id: 'pricingModels', label: 'Pricing Models', type: 'text', category: 'domain-specific', aiEmployee: 'CY_PRICING_STRATEGIST', businessDomain: 'marketing' },
    { id: 'competitiveAnalysis', label: 'Competitive Analysis', type: 'text', category: 'domain-specific', aiEmployee: 'CY_PRICING_STRATEGIST', businessDomain: 'marketing' },

    // Consulting Domain Properties  
    { id: 'processMetrics', label: 'Process Metrics', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_MANAGEMENT_CONSULTANT', businessDomain: 'consulting' },
    { id: 'strategicInsights', label: 'Strategic Insights', type: 'text', category: 'domain-specific', aiEmployee: 'CY_MANAGEMENT_CONSULTANT', businessDomain: 'consulting' },
    { id: 'efficiencyMeasures', label: 'Efficiency Measures', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_MANAGEMENT_CONSULTANT', businessDomain: 'consulting' },
    { id: 'strategicMetrics', label: 'Strategic Metrics', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_STRATEGY_CONSULTANT', businessDomain: 'consulting' },
    { id: 'marketOpportunities', label: 'Market Opportunities', type: 'text', category: 'domain-specific', aiEmployee: 'CY_STRATEGY_CONSULTANT', businessDomain: 'consulting' },
    { id: 'competitiveAdvantages', label: 'Competitive Advantages', type: 'text', category: 'domain-specific', aiEmployee: 'CY_STRATEGY_CONSULTANT', businessDomain: 'consulting' },

    // Operations Domain Properties
    { id: 'supplyMetrics', label: 'Supply Metrics', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_SUPPLY_CHAIN_ANALYST', businessDomain: 'operations' },
    { id: 'inventoryLevels', label: 'Inventory Levels', type: 'number', category: 'domain-specific', aiEmployee: 'CY_SUPPLY_CHAIN_ANALYST', businessDomain: 'operations' },
    { id: 'vendorPerformance', label: 'Vendor Performance', type: 'rating', category: 'domain-specific', aiEmployee: 'CY_SUPPLY_CHAIN_ANALYST', businessDomain: 'operations' },
    { id: 'employeeMetrics', label: 'Employee Metrics', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_HR_ANALYST', businessDomain: 'operations' },
    { id: 'industryPatterns', label: 'Industry Patterns', type: 'text', category: 'domain-specific', aiEmployee: 'CY_MARKET_TREND_ANALYST', businessDomain: 'operations' },
    { id: 'economicIndicators', label: 'Economic Indicators', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_MARKET_TREND_ANALYST', businessDomain: 'operations' },

    // Workflow Management Properties
    { id: 'actionItems', label: 'Action Items', type: 'text', category: 'domain-specific', aiEmployee: 'CY_TASK_MANAGEMENT_PILOT', businessDomain: 'workflow' },
    { id: 'workflowStatus', label: 'Workflow Status', type: 'select', category: 'domain-specific', aiEmployee: 'CY_FINANCIAL_PILOT', businessDomain: 'workflow' },
    { id: 'taskPriorities', label: 'Task Priorities', type: 'rating', category: 'domain-specific', aiEmployee: 'CY_TASK_MANAGEMENT_PILOT', businessDomain: 'workflow' },
    { id: 'resourceAllocation', label: 'Resource Allocation', type: 'text', category: 'domain-specific', aiEmployee: 'CY_CONSULTING_PROJECT_PILOT', businessDomain: 'workflow' },
    { id: 'progressTracking', label: 'Progress Tracking', type: 'percentage', category: 'domain-specific', aiEmployee: 'CY_TASK_MANAGEMENT_PILOT', businessDomain: 'workflow' },

    // Missing Agent #1: CY_FINANCIAL_PLANNER_MODELING - Financial Planning Models
    { id: 'planningMetrics', label: 'Planning Metrics', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_FINANCIAL_PLANNER_MODELING', businessDomain: 'financial' },
    { id: 'investmentStrategies', label: 'Investment Strategies', type: 'text', category: 'domain-specific', aiEmployee: 'CY_FINANCIAL_PLANNER_MODELING', businessDomain: 'financial' },

    // Missing Agent #2: CY_TREASURY_SPECIALIST_MODELING - Treasury Modeling
    { id: 'treasuryMetrics', label: 'Treasury Metrics', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_TREASURY_SPECIALIST_MODELING', businessDomain: 'financial' },
    { id: 'riskModels', label: 'Risk Models', type: 'text', category: 'domain-specific', aiEmployee: 'CY_TREASURY_SPECIALIST_MODELING', businessDomain: 'financial' },

    // Missing Agent #4: CY_CLAIM_RISK_PREDICTOR - Claims Risk Prediction
    { id: 'riskMetrics', label: 'Risk Metrics', type: 'metric', category: 'domain-specific', aiEmployee: 'CY_CLAIM_RISK_PREDICTOR', businessDomain: 'insurance' },
    { id: 'lossForecasts', label: 'Loss Forecasts', type: 'currency', category: 'domain-specific', aiEmployee: 'CY_CLAIM_RISK_PREDICTOR', businessDomain: 'insurance' },
    { id: 'predictionModels', label: 'Prediction Models', type: 'text', category: 'domain-specific', aiEmployee: 'CY_CLAIM_RISK_PREDICTOR', businessDomain: 'insurance' },

    // Missing Agent #5: CY_POLICY_CLAIMS_EMPLOYEE - Policy Claims Processing  
    { id: 'coverageDeterminations', label: 'Coverage Determinations', type: 'text', category: 'domain-specific', aiEmployee: 'CY_POLICY_CLAIMS_EMPLOYEE', businessDomain: 'insurance' },

    // Universal Generic Properties
    { id: 'amount', label: 'Amount', type: 'currency', category: 'domain-specific' },
    { id: 'date', label: 'Date', type: 'date', category: 'domain-specific' },
    { id: 'notes', label: 'Notes', type: 'text', category: 'domain-specific' }
  ];
  
  // Dynamic entities - start with one empty row, add more as needed
  const [entities, setEntities] = useState<Entity[]>([
    {
      id: `ENT-001`,
      entityType: 'document',
      title: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      assignedEmployee: undefined,
      status: 'open'
    }
  ]);

  const getCellKey = (entityId: string, columnId: string) => `${entityId}-${columnId}`;

  const getCellValue = (entityId: string, columnId: string) => {
    const key = getCellKey(entityId, columnId);
    return tableData[key]?.value || '';
  };

  const updateCell = (entityId: string, columnId: string, value: string, cellType?: string) => {
    const key = getCellKey(entityId, columnId);
    const column = tableColumns.find(col => col.id === columnId);
    setTableData(prev => ({
      ...prev,
      [key]: { 
        value, 
        type: (cellType || column?.type || 'text') as Cell['type'],
        sourceEvidence: undefined,
        confidenceScore: undefined,
        humanReviewRequired: false,
        lastReviewer: undefined,
        linkedDocument: undefined
      }
    }));

    // Add a new row if this is the last row and has content
    const currentEntityIndex = entities.findIndex(e => e.id === entityId);
    const isLastRow = currentEntityIndex === entities.length - 1;
    const hasContent = value.trim() !== '';
    
    if (isLastRow && hasContent) {
      addNewRow();
    }
  };

  const addNewRow = () => {
    const newEntity: Entity = {
      id: `ENT-${String(entities.length + 1).padStart(3, '0')}`,
      entityType: 'document',
      title: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      assignedEmployee: undefined,
      status: 'open'
    };
    setEntities(prev => [...prev, newEntity]);
  };

  // Column resize functions
  const getColumnWidth = (columnId: string) => {
    return columnWidths[columnId] || (columnId === 'id' ? 48 : columnId === 'add-property' ? 128 : 128); // Default widths
  };



  const startResize = (columnId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const currentWidth = getColumnWidth(columnId);
    
    setIsResizing(true);
    setResizingColumn(columnId);
    setResizeStartX(e.clientX);
    setResizeStartWidth(currentWidth);
    
    // Prevent text selection during resize
    document.body.style.userSelect = 'none';
  };

  const handleResize = (e: MouseEvent) => {
    if (!isResizing || !resizingColumn) return;
    
    const deltaX = e.clientX - resizeStartX;
    const newWidth = Math.max(60, resizeStartWidth + deltaX); // Reduced minimum width to 60px
    
    setColumnWidths(prev => ({
      ...prev,
      [resizingColumn]: newWidth
    }));
  };

  const stopResize = () => {
    setIsResizing(false);
    setResizingColumn(null);
    setResizeStartX(0);
    setResizeStartWidth(0);
    
    // Restore text selection
    document.body.style.userSelect = '';
  };

  const handleCellClick = (entityId: string, columnId: string) => {
    const key = getCellKey(entityId, columnId);
    setEditingCell(key);
  };

  const handleCellBlur = (entityId: string, columnId: string, value: string) => {
    updateCell(entityId, columnId, value);
    setEditingCell(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent, entityId: string, columnId: string) => {
    if (e.key === 'Enter') {
      handleCellBlur(entityId, columnId, (e.target as HTMLInputElement).value);
    }
  };

  const handleCellSelection = (entityId: string, columnId: string, e: React.MouseEvent) => {
    const cellKey = getCellKey(entityId, columnId);
    
    if (e.ctrlKey || e.metaKey) {
      // Multi-select with Ctrl/Cmd
      setSelectedCells(prev => {
        const newSet = new Set(prev);
        if (newSet.has(cellKey)) {
          newSet.delete(cellKey);
        } else {
          newSet.add(cellKey);
        }
        return newSet;
      });
      setIsSelectingMultiple(true);
    } else if (e.shiftKey && selectedCells.size > 0) {
      // Range select with Shift (simplified - select all cells in range)
      setSelectedCells(prev => new Set([...prev, cellKey]));
    } else {
      // Single select
      setSelectedCells(new Set([cellKey]));
      setSelectedRows(new Set());
      setIsSelectingMultiple(false);
    }
  };

  const handleRowSelection = (entityId: string, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      // Multi-select rows
      setSelectedRows(prev => {
        const newSet = new Set(prev);
        if (newSet.has(entityId)) {
          newSet.delete(entityId);
        } else {
          newSet.add(entityId);
        }
        return newSet;
      });
    } else {
      // Single row select
      setSelectedRows(new Set([entityId]));
      setSelectedCells(new Set());
    }
  };

  const handleSelectAll = () => {
    // Check if all cells are currently selected
    const allCells = new Set<string>();
    getVisibleRows().forEach(entity => {
      getVisibleColumns().forEach(col => {
        allCells.add(getCellKey(entity.id, col.id));
      });
    });
    
    const allSelected = allCells.size > 0 && 
      Array.from(allCells).every(cellKey => selectedCells.has(cellKey)) &&
      selectedRows.size === 0;
    
    if (allSelected) {
      // Deselect all
      setSelectedCells(new Set());
      setSelectedRows(new Set());
    } else {
      // Select all
      setSelectedCells(allCells);
      setSelectedRows(new Set());
    }
  };

  const isCellSelected = (entityId: string, columnId: string) => {
    const cellKey = getCellKey(entityId, columnId);
    return selectedCells.has(cellKey) || selectedRows.has(entityId);
  };

  const isRowSelected = (entityId: string) => {
    return selectedRows.has(entityId);
  };

  const areAllCellsSelected = () => {
    const totalCells = getVisibleRows().length * getVisibleColumns().length;
    return totalCells > 0 && selectedCells.size === totalCells && selectedRows.size === 0;
  };

  const handleMouseDown = (entityId: string, columnId: string, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      handleCellSelection(entityId, columnId, e);
      return;
    }
    
    setIsDragging(true);
    setDragStartCell({ entityId, columnId });
    setSelectedCells(new Set([getCellKey(entityId, columnId)]));
    setSelectedRows(new Set());
    setIsSelectingMultiple(false);
  };

  const handleMouseEnter = (entityId: string, columnId: string) => {
    if (!isDragging || !dragStartCell) return;
    
    // Calculate the range of cells to select
    const startEntityIndex = entities.findIndex(e => e.id === dragStartCell.entityId);
    const endEntityIndex = entities.findIndex(e => e.id === entityId);
    const startColumnIndex = getVisibleColumns().findIndex(c => c.id === dragStartCell.columnId);
    const endColumnIndex = getVisibleColumns().findIndex(c => c.id === columnId);
    
    const minEntityIndex = Math.min(startEntityIndex, endEntityIndex);
    const maxEntityIndex = Math.max(startEntityIndex, endEntityIndex);
    const minColumnIndex = Math.min(startColumnIndex, endColumnIndex);
    const maxColumnIndex = Math.max(startColumnIndex, endColumnIndex);
    
    const newSelectedCells = new Set<string>();
    for (let entityIndex = minEntityIndex; entityIndex <= maxEntityIndex; entityIndex++) {
      for (let columnIndex = minColumnIndex; columnIndex <= maxColumnIndex; columnIndex++) {
        const entity = entities[entityIndex];
        const column = getVisibleColumns()[columnIndex];
        if (entity && column) {
          newSelectedCells.add(getCellKey(entity.id, column.id));
        }
      }
    }
    
    setSelectedCells(newSelectedCells);
    setSelectedRows(new Set());
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragStartCell(null);
  };

  const handleAddProperty = () => {
    if (newPropertyName.trim()) {
      const newColumn: TableColumn = {
        id: `custom_${Date.now()}`,
        label: newPropertyName.trim(),
        type: newPropertyType,
        category: 'domain-specific',
        computed: false,
        dynamic: true
      };
      
      setCustomColumns(prev => [...prev, newColumn]);
      setNewPropertyName('');
      setNewPropertyType('text');
      setShowAddPropertyModal(false);
    }
  };

  const handleRemoveCustomProperty = (columnId: string) => {
    setCustomColumns(prev => prev.filter(col => col.id !== columnId));
    // Also clear any data for this column
    setTableData(prev => {
      const newData = { ...prev };
      Object.keys(newData).forEach(key => {
        if (key.includes(columnId)) {
          delete newData[key];
        }
      });
      return newData;
    });
  };



  // Add global mouse up listener
  React.useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
      setDragStartCell(null);
      stopResize(); // Also stop column resizing
    };
    
    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  // Add global mouse move listener for column resizing
  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleResize);
      document.addEventListener('mouseup', stopResize);
      
      return () => {
        document.removeEventListener('mousemove', handleResize);
        document.removeEventListener('mouseup', stopResize);
      };
    }
  }, [isResizing, resizingColumn, resizeStartX, resizeStartWidth]);

  // Dynamic column management - show columns with content or core columns
  const getVisibleColumns = () => {
    // Always show core columns (minimal set)
    let visibleColumns = tableColumns.filter(col => 
      col.category === 'core' && ['id', 'title'].includes(col.id)
    );

    // Add columns that have content in any row
    const columnsWithContent = new Set<string>();
    Object.keys(tableData).forEach(key => {
      if (tableData[key]?.value?.trim()) {
        const columnId = key.split('-').slice(1).join('-');
        columnsWithContent.add(columnId);
      }
    });

    // Add columns with content
    const contentColumns = tableColumns.filter(col => 
      columnsWithContent.has(col.id) && !visibleColumns.find(vc => vc.id === col.id)
    );

    // Add domain-specific columns only when AI Employee/Business Domain is active
    if (activeBusinessDomain || activeAIEmployee) {
      // Add relevant metadata and quality metrics when context is active
      const contextColumns = tableColumns.filter(col => 
        (col.category === 'universal-metadata' ||
        col.category === 'performance-quality' ||
        col.category === 'compliance-audit') &&
        !visibleColumns.find(vc => vc.id === col.id) &&
        !contentColumns.find(cc => cc.id === col.id)
      );
      
      // Add domain-specific columns for the active context
      const domainColumns = tableColumns.filter(col => 
        col.category === 'domain-specific' && 
        (col.businessDomain === activeBusinessDomain || col.aiEmployee === activeAIEmployee) &&
        !visibleColumns.find(vc => vc.id === col.id) &&
        !contentColumns.find(cc => cc.id === col.id)
      );
      
      visibleColumns = [...visibleColumns, ...contextColumns, ...domainColumns];
    }

    // Add content columns and custom columns
    visibleColumns = [...visibleColumns, ...contentColumns, ...customColumns];

    return visibleColumns;
  };



  // Get rows that have content or are empty rows (show all rows)
  const getVisibleRows = () => {
    // Show all entities - let the table grow naturally
    return entities;
  };

  // This function is used in file upload handling - ready for backend integration
  React.useEffect(() => {

  }, []);

  return (
    <div className={`h-full w-full bg-white flex items-center justify-center transition-all duration-300 ease-in-out ${
      showAIChatSidePeek ? 'mr-[35vw]' : 'mr-0'
    }`}>
      {/* Main Content Container - 90% width/height, centered */}
      <div className="w-[90%] h-[90%] flex flex-col">
        {/* Project Title Input */}
        <div className="mb-4">
          <input
            type="text"
            value={canvasTitle}
            onChange={(e) => setCanvasTitle(e.target.value)}
            className="heading-primary text-primary-content bg-transparent border-none outline-none focus:outline-none focus:ring-0 focus:border-transparent p-0 w-full placeholder-gray-400"
            placeholder="Project Title"
            autoFocus
          />
        </div>

        {/* AI Employee Context Header */}
        {(activeAIEmployee || activeBusinessDomain) && (
          <div className="mb-4 p-3 bg-gray-50 border border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-body-medium text-primary-content">Active Context:</span>
                {activeAIEmployee && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-body-small font-medium">
                    {activeAIEmployee}
                  </span>
                )}
                {activeBusinessDomain && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-body-small font-medium capitalize">
                    {activeBusinessDomain}
                  </span>
                )}
              </div>
              <button 
                onClick={() => {
                  setActiveAIEmployee(null);
                  setActiveBusinessDomain(null);
                }}
                className="text-body-small text-secondary-content hover:text-primary-content"
              >
                Clear Context
              </button>
            </div>
          </div>
        )}

        {/* Table Container */}
        <div 
          className="flex-1 overflow-auto border border-gray-100 overscroll-none" 
          style={{ 
            WebkitOverflowScrolling: 'auto', 
            userSelect: (isDragging || isResizing) ? 'none' : 'auto',
            cursor: isResizing ? 'col-resize' : 'auto'
          }}
        >
          <table 
            className="border-collapse" 
            style={{ 
              tableLayout: 'auto',
              width: 'max-content',
              minWidth: '100%'
            }}
          >
            {/* Header Row */}
            <thead className="sticky top-0 z-10">
              <tr>
                {/* Select All / Row Numbers Header */}
                <th 
                  className="h-10 bg-white border border-gray-100 text-body-small text-secondary-content relative"
                  style={{ width: `${getColumnWidth('id')}px` }}
                >
                  <button 
                    className="w-full h-full flex items-center justify-center hover:bg-gray-50 transition-colors"
                    title="Select all"
                    onClick={handleSelectAll}
                  >
                    <input 
                      type="checkbox" 
                      className="w-3 h-3 text-gray-600 border-gray-300 focus:ring-0" 
                      checked={areAllCellsSelected()}
                      onChange={() => {}} // Controlled by onClick handler
                      ref={(input) => {
                        if (input) {
                          input.indeterminate = selectedCells.size > 0 && !areAllCellsSelected();
                        }
                      }}
                    />
                  </button>
                  {/* Resize handle */}
                  <div
                    className="absolute top-0 right-0 w-2 h-full cursor-col-resize hover:bg-blue-500 hover:opacity-50 -mr-1"
                    onMouseDown={(e) => startResize('id', e)}
                    style={{ zIndex: 20 }}
                  />
                </th>
                {/* Column Headers */}
                {getVisibleColumns().map((col) => (
                  <th
                    key={col.id}
                    className="h-10 bg-white border border-gray-100 border-r border-r-gray-200 text-body-small text-secondary-content text-center px-2 last:border-r-gray-100 relative group"
                    style={{ width: `${getColumnWidth(col.id)}px` }}
                    title={`${col.category}${col.aiEmployee ? ` | ${col.aiEmployee}` : ''}${col.businessDomain ? ` | ${col.businessDomain}` : ''} - ${col.type}`}
                  >
                    <div className="flex flex-col items-center relative">
                      <span className="truncate">{col.label}</span>
                      {col.aiEmployee && (
                        <span className="text-body-small text-blue-400 mt-0.5">AI</span>
                      )}
                      {col.dynamic && (
                        <button
                          onClick={() => handleRemoveCustomProperty(col.id)}
                          className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-body-small hover:bg-red-600"
                          title="Remove property"
                        >
                          <X className="w-2 h-2" />
                        </button>
                      )}
                    </div>
                    {/* Resize handle */}
                    <div
                      className="absolute top-0 right-0 w-2 h-full cursor-col-resize hover:bg-blue-500 hover:opacity-50 -mr-1"
                      onMouseDown={(e) => startResize(col.id, e)}
                      style={{ zIndex: 20 }}
                    />
                  </th>
                ))}
                {/* Add Property Button/Form */}
                <th 
                  className="h-10 bg-white border border-gray-100 text-body-small text-secondary-content text-center px-2 relative"
                  style={{ width: `${getColumnWidth('add-property')}px` }}
                >
                  {!showAddPropertyModal ? (
                    <button
                      onClick={() => setShowAddPropertyModal(true)}
                      className="w-full h-full flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-400 hover:text-gray-600"
                      title="Add new property"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="absolute top-0 left-0 w-48 bg-white border border-gray-300 shadow-lg z-50 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-body-medium text-primary-content">Add Property</span>
                        <button
                          onClick={() => {
                            setShowAddPropertyModal(false);
                            setNewPropertyName('');
                            setNewPropertyType('text');
                          }}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={newPropertyName}
                          onChange={(e) => setNewPropertyName(e.target.value)}
                          className="w-full px-2 py-1 text-body-small text-primary-content border border-gray-300 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
                          placeholder="Property name"
                          autoFocus
                        />
                        
                        <div className="space-y-0.5">
                          {[
                            { value: 'text', label: 'Text', icon: Type },
                            { value: 'number', label: 'Number', icon: Hash },
                            { value: 'date', label: 'Date', icon: Calendar },
                            { value: 'currency', label: 'Currency', icon: DollarSign },
                            { value: 'select', label: 'Select', icon: ChevronDown },
                            { value: 'tag', label: 'Tag', icon: Tag },
                            { value: 'percentage', label: 'Percentage', icon: Percent },
                            { value: 'rating', label: 'Rating', icon: Star },
                            { value: 'metric', label: 'Metric', icon: BarChart3 }
                          ].map((option) => {
                            const IconComponent = option.icon;
                            return (
                              <div
                                key={option.value}
                                onClick={() => setNewPropertyType(option.value as TableColumn['type'])}
                                className={`w-full px-2 py-1 text-body-small cursor-pointer transition-colors text-left flex items-center space-x-2 ${
                                  newPropertyType === option.value 
                                    ? 'text-primary-content font-medium' 
                                    : 'text-secondary-content hover:text-primary-content'
                                }`}
                              >
                                <IconComponent className="w-3 h-3" />
                                <span>{option.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-end space-x-2 mt-3 pt-2 border-t border-gray-100">
                        <button
                          onClick={() => {
                            setShowAddPropertyModal(false);
                            setNewPropertyName('');
                            setNewPropertyType('text');
                          }}
                          className="px-2 py-1 text-body-small text-secondary-content bg-gray-100 hover:bg-gray-200 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            handleAddProperty();
                          }}
                          disabled={!newPropertyName.trim()}
                          className="px-2 py-1 text-body-small text-white bg-gray-900 hover:bg-black disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}
                </th>
              </tr>
            </thead>
            
            {/* Data Rows */}
            <tbody>
              {getVisibleRows().map((entity, index) => (
                <tr key={entity.id}>
                  {/* Entity ID / Add Row Button */}
                  <td 
                    className={`h-10 text-body-small text-center cursor-pointer transition-all ${
                      isRowSelected(entity.id) 
                        ? 'border-2 border-blue-600 bg-white text-blue-700 relative z-10' 
                        : 'border border-gray-100 bg-white text-secondary-content hover:bg-gray-100'
                    }`}
                    style={{ width: `${getColumnWidth('id')}px` }}
                    onClick={(e) => handleRowSelection(entity.id, e)}
                    title={`${entity.entityType} - ${entity.title}`}
                  >
                    {/* Show + button for last empty row, otherwise show row number */}
                    {index === getVisibleRows().length - 1 && !getVisibleColumns().some(col => getCellValue(entity.id, col.id).trim() !== '') ? (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addNewRow();
                        }}
                        className="w-full h-full flex items-center justify-center text-gray-400 hover:text-gray-600"
                        title="Add new row"
                        type="button"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    ) : (
                      entity.id.split('-')[1]
                    )}
                  </td>
                  {/* Data Cells */}
                  {getVisibleColumns().map((col) => {
                    const cellKey = getCellKey(entity.id, col.id);
                    const isEditing = editingCell === cellKey;
                    const cellValue = getCellValue(entity.id, col.id);
                    
                    return (
                      <td
                        key={cellKey}
                        className={`h-10 px-2 text-body-medium cursor-cell transition-all ${
                          isCellSelected(entity.id, col.id) 
                            ? 'border-2 border-blue-600 text-primary-content bg-white relative z-10' 
                            : 'border border-gray-100 border-r border-r-gray-200 text-primary-content hover:bg-gray-50 last:border-r-gray-100'
                        }`}
                        style={{ width: `${getColumnWidth(col.id)}px` }}
                        onMouseDown={(e) => handleMouseDown(entity.id, col.id, e)}
                        onMouseEnter={() => handleMouseEnter(entity.id, col.id)}
                        onMouseUp={handleMouseUp}
                        onClick={(e) => {
                          if (!isDragging && !isSelectingMultiple && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                            handleCellClick(entity.id, col.id);
                          }
                        }}
                        title={`${col.category} - ${col.type}`}
                      >
                        {isEditing ? (
                          <input
                            type="text"
                            defaultValue={cellValue}
                            className="w-full h-full bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-body-medium text-primary-content px-0 py-0 m-0 flex items-center overflow-hidden"
                            onBlur={(e) => handleCellBlur(entity.id, col.id, e.target.value)}
                            onKeyPress={(e) => handleKeyPress(e, entity.id, col.id)}
                            autoFocus
                            style={{ minHeight: '40px', lineHeight: '40px', maxWidth: '100%', width: '100%' }}
                          />
                        ) : (
                          <span className="w-full h-full flex items-center truncate">
                            {cellValue}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Row Button */}
        <div className="mt-2 flex items-center">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addNewRow();
            }}
            className="flex items-center space-x-2 px-3 py-1.5 text-body-small text-secondary-content hover:text-primary-content hover:bg-gray-50 transition-colors"
            title="Add new row"
            type="button"
          >
            <Plus className="w-3 h-3" />
            <span>Add Row</span>
          </button>
        </div>


      </div>

      {/* AI Chat Floating Button and SidePeek */}
      <AIChatFloatingButton onClick={() => setShowAIChatSidePeek(true)} />
      <AIChatSidePeek 
        isOpen={showAIChatSidePeek} 
        onClose={() => setShowAIChatSidePeek(false)}
      />
    </div>
  );
};
