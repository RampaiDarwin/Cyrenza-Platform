import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { 
  Grid3X3, Bot, Upload, Download, Play,
  CheckCircle, ChevronDown, ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/workspace';

interface ProjectDocumentsViewProps {
  project: Project;
}

type CellType = 'text' | 'number' | 'currency' | 'date' | 'boolean' | 'dropdown' | 'file' | 'status';

interface CellValue {
  value: string | number | boolean | Date | null;
  confidence?: number;
  source?: string;
  validated?: boolean;
  aiGenerated?: boolean;
}

interface ColumnDef {
  id: string;
  title: string;
  type: CellType;
  width: number;
  minWidth: number;
  resizable: boolean;
  sortable: boolean;
  filterable: boolean;
  required?: boolean;
  options?: string[];
  aiExtractable?: boolean;
}

interface GridRow {
  id: string;
  cells: Record<string, CellValue>;
  height: number;
  selected: boolean;
}

interface GridState {
  rows: GridRow[];
  columns: ColumnDef[];
  selectedCells: Set<string>;
  selectedRows: Set<string>;
  selectedColumns: Set<string>;
  editingCell: { rowId: string; columnId: string } | null;
  sortBy: { columnId: string; direction: 'asc' | 'desc' } | null;
  filters: Record<string, string>;
  scrollTop: number;
  scrollLeft: number;
  viewportWidth: number;
  viewportHeight: number;
}

// Sample document processing columns
const DEFAULT_COLUMNS: ColumnDef[] = [
  { id: 'document', title: 'Document Name', type: 'text', width: 300, minWidth: 250, resizable: true, sortable: true, filterable: true, required: true },
  { id: 'type', title: 'Document Type', type: 'dropdown', width: 150, minWidth: 120, resizable: true, sortable: true, filterable: true, options: ['Invoice', 'Contract', 'Lease', 'Claim', 'Tax', 'Legal'] },
  { id: 'status', title: 'Status', type: 'status', width: 120, minWidth: 100, resizable: true, sortable: true, filterable: true },
  { id: 'uploadDate', title: 'Upload Date', type: 'date', width: 140, minWidth: 120, resizable: true, sortable: true, filterable: true },
  { id: 'vendorName', title: 'Vendor Name', type: 'text', width: 200, minWidth: 180, resizable: true, sortable: true, filterable: true, aiExtractable: true },
  { id: 'invoiceNumber', title: 'Invoice Number', type: 'text', width: 150, minWidth: 120, resizable: true, sortable: true, filterable: true, aiExtractable: true },
  { id: 'totalAmount', title: 'Total Amount', type: 'currency', width: 140, minWidth: 120, resizable: true, sortable: true, filterable: true, aiExtractable: true },
  { id: 'dueDate', title: 'Due Date', type: 'date', width: 130, minWidth: 110, resizable: true, sortable: true, filterable: true, aiExtractable: true },
  { id: 'confidence', title: 'AI Confidence', type: 'number', width: 120, minWidth: 100, resizable: true, sortable: true, filterable: true },
  { id: 'validated', title: 'Validated', type: 'boolean', width: 100, minWidth: 80, resizable: true, sortable: true, filterable: true }
];

// Sample data
const SAMPLE_ROWS: GridRow[] = [
  {
    id: '1',
    height: 50,
    selected: false,
    cells: {
      document: { value: 'Invoice_ABC_Corp_2024.pdf', aiGenerated: false },
      type: { value: 'Invoice', aiGenerated: false },
      status: { value: 'extracted', aiGenerated: false },
      uploadDate: { value: '2024-12-01', aiGenerated: false },
      vendorName: { value: 'ABC Corporation', confidence: 0.96, source: 'lines 1-2', validated: true, aiGenerated: true },
      invoiceNumber: { value: 'INV-2024-001', confidence: 0.98, source: 'line 3', validated: true, aiGenerated: true },
      totalAmount: { value: 2450.00, confidence: 0.92, source: 'line 15', validated: false, aiGenerated: true },
      dueDate: { value: '2024-12-31', confidence: 0.89, source: 'line 16', validated: false, aiGenerated: true },
      confidence: { value: 0.94, aiGenerated: true },
      validated: { value: false, aiGenerated: false }
    }
  },
  {
    id: '2',
    height: 50,
    selected: false,
    cells: {
      document: { value: 'Contract_XYZ_Services.pdf', aiGenerated: false },
      type: { value: 'Contract', aiGenerated: false },
      status: { value: 'processing', aiGenerated: false },
      uploadDate: { value: '2024-12-02', aiGenerated: false },
      vendorName: { value: '', aiGenerated: false },
      invoiceNumber: { value: '', aiGenerated: false },
      totalAmount: { value: null, aiGenerated: false },
      dueDate: { value: null, aiGenerated: false },
      confidence: { value: 0, aiGenerated: false },
      validated: { value: false, aiGenerated: false }
    }
  },
  {
    id: '3',
    height: 50,
    selected: false,
    cells: {
      document: { value: 'Lease_Downtown_Office.pdf', aiGenerated: false },
      type: { value: 'Lease', aiGenerated: false },
      status: { value: 'uploaded', aiGenerated: false },
      uploadDate: { value: '2024-12-03', aiGenerated: false },
      vendorName: { value: 'Metro Properties LLC', confidence: 0.87, source: 'page 1', validated: false, aiGenerated: true },
      invoiceNumber: { value: '', aiGenerated: false },
      totalAmount: { value: 3200.00, confidence: 0.91, source: 'section 3', validated: false, aiGenerated: true },
      dueDate: { value: null, aiGenerated: false },
      confidence: { value: 0.89, aiGenerated: true },
      validated: { value: false, aiGenerated: false }
    }
  }
];

const ROW_HEIGHT = 50;

const ProjectDocumentsView: React.FC<ProjectDocumentsViewProps> = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [gridState, setGridState] = useState<GridState>({
    rows: SAMPLE_ROWS,
    columns: DEFAULT_COLUMNS,
    selectedCells: new Set(),
    selectedRows: new Set(),
    selectedColumns: new Set(),
    editingCell: null,
    sortBy: null,
    filters: {},
    scrollTop: 0,
    scrollLeft: 0,
    viewportWidth: 0,
    viewportHeight: 0
  });

  const [resizingColumn, setResizingColumn] = useState<{ columnId: string; startX: number; startWidth: number } | null>(null);

  // Calculate visible rows for virtualization
  const visibleRows = useMemo(() => {
    const startIndex = Math.floor(gridState.scrollTop / ROW_HEIGHT);
    const endIndex = Math.min(
      startIndex + Math.ceil(gridState.viewportHeight / ROW_HEIGHT) + 5, // Buffer
      gridState.rows.length
    );
    return gridState.rows.slice(startIndex, endIndex).map((row, index) => ({
      ...row,
      index: startIndex + index
    }));
  }, [gridState.scrollTop, gridState.viewportHeight, gridState.rows]);

  // Handle cell click
  const handleCellClick = useCallback((rowId: string, columnId: string, event: React.MouseEvent) => {
    const cellKey = `${rowId}-${columnId}`;
    
    if (event.ctrlKey || event.metaKey) {
      // Multi-select
      setGridState(prev => ({
        ...prev,
        selectedCells: new Set([...prev.selectedCells, cellKey])
      }));
    } else if (event.shiftKey && gridState.selectedCells.size > 0) {
      // Range select - implement range logic here
      // For now, just add to selection
      setGridState(prev => ({
        ...prev,
        selectedCells: new Set([...prev.selectedCells, cellKey])
      }));
    } else {
      // Single select
      setGridState(prev => ({
        ...prev,
        selectedCells: new Set([cellKey]),
        selectedRows: new Set(),
        selectedColumns: new Set()
      }));
    }
  }, [gridState.selectedCells]);

  // Handle cell double click to enter edit mode
  const handleCellDoubleClick = useCallback((rowId: string, columnId: string) => {
    setGridState(prev => ({
      ...prev,
      editingCell: { rowId, columnId }
    }));
  }, []);

  // Handle cell value change
  const handleCellValueChange = useCallback((rowId: string, columnId: string, newValue: string) => {
    setGridState(prev => ({
      ...prev,
      rows: prev.rows.map(row => 
        row.id === rowId 
          ? {
              ...row,
              cells: {
                ...row.cells,
                [columnId]: { ...row.cells[columnId], value: newValue }
              }
            }
          : row
      )
    }));
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (gridState.editingCell) return; // Don't handle navigation while editing

    const selectedCell = Array.from(gridState.selectedCells)[0];
    if (!selectedCell) return;

    const [rowId, columnId] = selectedCell.split('-');
    const rowIndex = gridState.rows.findIndex(r => r.id === rowId);
    const columnIndex = gridState.columns.findIndex(c => c.id === columnId);

    let newRowIndex = rowIndex;
    let newColumnIndex = columnIndex;

    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        newRowIndex = Math.max(0, rowIndex - 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        newRowIndex = Math.min(gridState.rows.length - 1, rowIndex + 1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        newColumnIndex = Math.max(0, columnIndex - 1);
        break;
      case 'ArrowRight':
      case 'Tab':
        event.preventDefault();
        newColumnIndex = Math.min(gridState.columns.length - 1, columnIndex + 1);
        break;
      case 'Enter':
        event.preventDefault();
        setGridState(prev => ({
          ...prev,
          editingCell: { rowId, columnId }
        }));
        return;
      case 'Delete':
        event.preventDefault();
        // Clear selected cells
        gridState.selectedCells.forEach(cellKey => {
          const [rId, cId] = cellKey.split('-');
          handleCellValueChange(rId, cId, '');
        });
        return;
    }

    if (newRowIndex !== rowIndex || newColumnIndex !== columnIndex) {
      const newRowId = gridState.rows[newRowIndex]?.id;
      const newColumnId = gridState.columns[newColumnIndex]?.id;
      if (newRowId && newColumnId) {
        setGridState(prev => ({
          ...prev,
          selectedCells: new Set([`${newRowId}-${newColumnId}`])
        }));
      }
    }
  }, [gridState, handleCellValueChange]);

  // Handle column resize
  const handleMouseDown = useCallback((e: React.MouseEvent, columnId: string) => {
    const column = gridState.columns.find(c => c.id === columnId);
    if (!column) return;

    setResizingColumn({
      columnId,
      startX: e.clientX,
      startWidth: column.width
    });
  }, [gridState.columns]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!resizingColumn) return;

    const deltaX = e.clientX - resizingColumn.startX;
    const newWidth = Math.max(
      resizingColumn.startWidth + deltaX,
      gridState.columns.find(c => c.id === resizingColumn.columnId)?.minWidth || 50
    );

    setGridState(prev => ({
      ...prev,
      columns: prev.columns.map(col =>
        col.id === resizingColumn.columnId
          ? { ...col, width: newWidth }
          : col
      )
    }));
  }, [resizingColumn, gridState.columns]);

  const handleMouseUp = useCallback(() => {
    setResizingColumn(null);
  }, []);

  useEffect(() => {
    if (resizingColumn) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [resizingColumn, handleMouseMove, handleMouseUp]);

  // Handle scroll
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    setGridState(prev => ({
      ...prev,
      scrollTop: target.scrollTop,
      scrollLeft: target.scrollLeft
    }));
  }, []);

  // Sort function
  const handleSort = useCallback((columnId: string) => {
    setGridState(prev => {
      const currentSort = prev.sortBy;
      const newDirection = currentSort?.columnId === columnId && currentSort.direction === 'asc' ? 'desc' : 'asc';
      
      const sortedRows = [...prev.rows].sort((a, b) => {
        const aVal = a.cells[columnId]?.value;
        const bVal = b.cells[columnId]?.value;
        
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;
        
        const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        return newDirection === 'asc' ? comparison : -comparison;
      });

      return {
        ...prev,
        rows: sortedRows,
        sortBy: { columnId, direction: newDirection }
      };
    });
  }, []);

  // Get cell display value
  const getCellDisplayValue = (cell: CellValue, column: ColumnDef): string => {
    if (cell.value === null || cell.value === undefined || cell.value === '') return '';
    
    switch (column.type) {
      case 'currency':
        return typeof cell.value === 'number' ? `$${cell.value.toLocaleString()}` : String(cell.value);
      case 'date':
        return cell.value instanceof Date ? cell.value.toLocaleDateString() : String(cell.value);
      case 'boolean':
        return cell.value ? '✓' : '';
      default:
        return String(cell.value);
    }
  };

  // Get confidence color
  const getConfidenceColor = (confidence?: number): string => {
    if (!confidence) return '';
    if (confidence >= 0.9) return 'border-l-4 border-l-green-500 bg-green-50';
    if (confidence >= 0.7) return 'border-l-4 border-l-yellow-500 bg-yellow-50';
    return 'border-l-4 border-l-red-500 bg-red-50';
  };

  return (
    <div className="w-full h-screen flex flex-col bg-white">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50 min-h-16">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <Grid3X3 className="w-6 h-6 text-gray-600" />
            <h2 className="heading-tertiary text-gray-900">Document Processing Spreadsheet</h2>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline" size="default" className="text-sm px-4 py-2">
              <Upload className="w-4 h-4 mr-2" />
              Upload Documents
            </Button>
            <Button variant="outline" size="default" className="text-sm px-4 py-2">
              <Play className="w-4 h-4 mr-2" />
              Run AI Extraction
            </Button>
            <Button variant="outline" size="default" className="text-sm px-4 py-2">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>{gridState.rows.length} documents</span>
          <span>•</span>
          <span>{gridState.selectedCells.size} selected</span>
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-auto border border-gray-300"
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        {/* Header */}
        <div 
          className="sticky top-0 z-10 bg-gray-100 border-b border-gray-300 flex"
          style={{ marginLeft: -gridState.scrollLeft }}
        >
          {/* Row number header */}
          <div className="w-16 h-12 border-r border-gray-300 bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-600">
            #
          </div>
          
          {/* Column headers */}
          {gridState.columns.map((column) => (
            <div
              key={column.id}
              className="relative border-r border-gray-300 bg-gray-100 flex items-center justify-between px-4 h-12 text-sm font-medium text-gray-700 hover:bg-gray-200 cursor-pointer select-none"
              style={{ width: column.width, minWidth: column.minWidth }}
              onClick={() => column.sortable && handleSort(column.id)}
            >
              <div className="flex items-center gap-1 flex-1 min-w-0">
                <span className="truncate">{column.title}</span>
                {column.required && <span className="text-red-500">*</span>}
                {column.aiExtractable && <Bot className="w-3 h-3 text-blue-500" />}
              </div>
              
              {column.sortable && (
                <div className="flex flex-col ml-1">
                  <ChevronUp className={cn(
                    "w-3 h-3",
                    gridState.sortBy?.columnId === column.id && gridState.sortBy.direction === 'asc'
                      ? "text-blue-600" : "text-gray-400"
                  )} />
                  <ChevronDown className={cn(
                    "w-3 h-3 -mt-1",
                    gridState.sortBy?.columnId === column.id && gridState.sortBy.direction === 'desc'
                      ? "text-blue-600" : "text-gray-400"
                  )} />
                </div>
              )}

              {/* Resize handle */}
              {column.resizable && (
                <div
                  className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-400 bg-transparent"
                  onMouseDown={(e) => handleMouseDown(e, column.id)}
                />
              )}
            </div>
          ))}
        </div>

        {/* Rows */}
        <div className="relative">
          {/* Virtual spacer for scrolled content */}
          <div style={{ height: Math.floor(gridState.scrollTop / ROW_HEIGHT) * ROW_HEIGHT }} />
          
          {visibleRows.map((row) => (
            <div key={row.id} className="flex border-b border-gray-200 hover:bg-gray-50">
              {/* Row number */}
              <div className="w-16 border-r border-gray-200 bg-gray-50 flex items-center justify-center text-sm font-medium text-gray-600 h-12">
                {row.index + 1}
              </div>
              
              {/* Cells */}
              {gridState.columns.map((column) => {
                const cell = row.cells[column.id] || { value: null };
                const cellKey = `${row.id}-${column.id}`;
                const isSelected = gridState.selectedCells.has(cellKey);
                const isEditing = gridState.editingCell?.rowId === row.id && gridState.editingCell?.columnId === column.id;
                
                return (
                  <div
                    key={column.id}
                    className={cn(
                      "border-r border-gray-200 px-4 py-3 text-sm cursor-cell flex items-center h-12 relative",
                      isSelected && "bg-blue-100 ring-2 ring-blue-500 ring-inset",
                      cell.confidence && getConfidenceColor(cell.confidence)
                    )}
                    style={{ width: column.width, minWidth: column.minWidth }}
                    onClick={(e) => handleCellClick(row.id, column.id, e)}
                    onDoubleClick={() => handleCellDoubleClick(row.id, column.id)}
                  >
                    {isEditing ? (
                      <input
                        type="text"
                        value={String(cell.value || '')}
                        onChange={(e) => handleCellValueChange(row.id, column.id, e.target.value)}
                        onBlur={() => setGridState(prev => ({ ...prev, editingCell: null }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'Escape') {
                            setGridState(prev => ({ ...prev, editingCell: null }));
                          }
                        }}
                        className="w-full h-full border-none outline-none bg-transparent text-sm"
                        autoFocus
                      />
                    ) : (
                      <div className="flex items-center justify-between w-full">
                        <span className="truncate flex-1">
                          {getCellDisplayValue(cell, column)}
                        </span>
                        
                        {/* AI confidence indicator */}
                        {cell.confidence && (
                          <div className="flex items-center gap-1 ml-2">
                            <span className={cn(
                              "text-xs px-1 py-0.5 rounded-full font-medium",
                              cell.confidence >= 0.9 ? "bg-green-100 text-green-800" :
                              cell.confidence >= 0.7 ? "bg-yellow-100 text-yellow-800" :
                              "bg-red-100 text-red-800"
                            )}>
                              {Math.round(cell.confidence * 100)}%
                            </span>
                            {cell.validated && <CheckCircle className="w-3 h-3 text-green-600" />}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          
          {/* Virtual spacer for remaining content */}
          <div style={{ 
            height: Math.max(0, (gridState.rows.length - Math.ceil((gridState.scrollTop + gridState.viewportHeight) / ROW_HEIGHT)) * ROW_HEIGHT)
          }} />
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between p-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-600">
        <div className="flex items-center gap-4">
          <span>Ready</span>
          {gridState.selectedCells.size > 0 && (
            <span>{gridState.selectedCells.size} cells selected</span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span>Rows: {gridState.rows.length}</span>
          <span>Columns: {gridState.columns.length}</span>
        </div>
      </div>
    </div>
  );
};

export { ProjectDocumentsView };
export default ProjectDocumentsView;
