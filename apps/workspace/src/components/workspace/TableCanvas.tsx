import React, { useState, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type SortingState,
  type ColumnDef,
} from '@tanstack/react-table';
import { Plus, ArrowUp, ArrowDown } from 'lucide-react';
import { AIChatSidePeek } from './AIChatSidePeek';
import { AIChatFloatingButton } from './AIChatFloatingButton';

interface TableCanvasProps {}

// Empty data structure - backend will populate
type TableRow = Record<string, any>;

export const TableCanvas: React.FC<TableCanvasProps> = () => {
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  // Sample data - backend will populate with real data
  const data = useMemo<TableRow[]>(() => {
    return Array.from({ length: 20 }, () => {
      const row: TableRow = {};
      for (let j = 1; j <= 10; j++) {
        row[`column_${j}`] = '';
      }
      return row;
    });
  }, []);
  
  // Default empty columns - backend will replace with real columns
  const columns = useMemo<ColumnDef<TableRow>[]>(() => {
    // Backend will stream actual columns - these are placeholders
    return Array.from({ length: 10 }, (_, i) => ({
      id: `column_${i + 1}`,
      accessorKey: `column_${i + 1}`,
      header: '',
      meta: { type: 'text' },
    }));
  }, []);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const rowHeight = 'h-8';

  return (
    <div className="flex flex-col h-full w-full bg-white">
      {/* Table Container with proper overflow */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-[1%]">
        <div className="w-full h-full overflow-auto">
          <table className="w-full border-collapse">
          {/* Header - Sticky */}
          <thead className="sticky top-0 z-10 bg-white">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {/* Checkbox column */}
                <th className={`w-12 px-3 text-left border-t border-b border-r border-gray-300 bg-white ${rowHeight}`}>
                  <input
                    type="checkbox"
                    className="w-3.5 h-3.5 rounded border-gray-300"
                  />
                </th>

                {headerGroup.headers.map((header) => {
                  return (
                    <th
                      key={header.id}
                      className={`px-3 text-left border-t border-b border-r border-gray-300 bg-white group cursor-pointer hover:bg-gray-50 transition-colors min-w-[250px] ${rowHeight}`}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex items-center h-full">
                        {header.column.getIsSorted() && (
                          header.column.getIsSorted() === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-gray-600" />
                          ) : (
                            <ArrowDown className="w-3 h-3 text-gray-600" />
                          )
                        )}
                      </div>
                    </th>
                  );
                })}

                {/* Actions column */}
                <th className={`w-12 px-3 border-t border-b border-r border-gray-300 bg-white ${rowHeight}`}></th>
              </tr>
            ))}
          </thead>

          {/* Body */}
          <tbody>
            {table.getRowModel().rows.length > 0 ? (
              // Backend data rows
              table.getRowModel().rows.map((row, index) => (
                <tr
                  key={row.id}
                  className="hover:bg-gray-50 transition-colors group"
                >
                  <td className={`px-3 border border-gray-100 ${rowHeight}`}>
                    <div className="flex items-center justify-center h-full">
                      <span className="text-xs text-gray-400">{index + 1}</span>
                    </div>
                  </td>
                  
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={`px-3 border border-gray-100 ${rowHeight} cursor-text`}
                    >
                      <div className="flex items-center h-full text-xs text-gray-700 truncate">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    </td>
                  ))}
                  
                  <td className={`px-3 border border-gray-100 ${rowHeight}`}></td>
                </tr>
              ))
            ) : (
              // Empty rows - default state
              Array.from({ length: 20 }, (_, i) => (
                <tr
                  key={`empty-${i}`}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className={`px-3 border border-gray-100 ${rowHeight}`}>
                    <div className="flex items-center justify-center h-full">
                      <span className="text-xs text-gray-400">{i + 1}</span>
                    </div>
                  </td>
                  
                  {Array.from({ length: 10 }, (_, j) => (
                    <td
                      key={`empty-cell-${i}-${j}`}
                      className={`px-3 border border-gray-100 ${rowHeight} cursor-text hover:bg-gray-50`}
                    >
                      <div className="flex items-center h-full"></div>
                    </td>
                  ))}
                  
                  <td className={`px-3 border border-gray-100 ${rowHeight}`}></td>
                </tr>
              ))
            )}

            {/* Add Row Button */}
            <tr className="hover:bg-gray-50 transition-colors">
              <td colSpan={100} className="px-3 py-2">
                <button className="flex items-center space-x-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                  <Plus className="w-4 h-4" />
                  <span>Add row</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        </div>
      </div>

      {/* AI Chat Components */}
      <AIChatFloatingButton onClick={() => setShowAIChatSidePeek(true)} />
      <AIChatSidePeek 
        isOpen={showAIChatSidePeek} 
        onClose={() => setShowAIChatSidePeek(false)}
      />
    </div>
  );
};
