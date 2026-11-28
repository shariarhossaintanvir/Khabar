import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface Column<T> {
  header: string;
  accessor?: keyof T | ((item: T) => React.ReactNode);
  className?: string;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  onRowClick?: (item: T) => void;
  renderMobileCard?: (item: T) => React.ReactNode;
  emptyMessage?: string;
  emptySubtext?: string;
  itemsPerPage?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  renderMobileCard,
  emptyMessage = 'No records found',
  emptySubtext = 'Adjust your search or filter selection.',
  itemsPerPage,
  currentPage = 1,
  onPageChange,
  className = '',
}: DataTableProps<T>) {
  const totalPages = itemsPerPage ? Math.max(1, Math.ceil(data.length / itemsPerPage)) : 1;
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const pageData = itemsPerPage
    ? data.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage)
    : data;

  const renderCell = (item: T, col: Column<T>) => {
    if (typeof col.accessor === 'function') {
      return col.accessor(item);
    }
    if (col.accessor) {
      return String(item[col.accessor] ?? '');
    }
    return null;
  };

  if (data.length === 0) {
    return (
      <div className={`rounded-2xl border border-border bg-surface-50 p-8 text-center ${className}`}>
        <p className="text-sm font-bold text-ink">{emptyMessage}</p>
        <p className="text-xs text-ink-muted mt-1">{emptySubtext}</p>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Narrow-Screen Card View */}
      <div className="md:hidden space-y-3">
        {pageData.map((item) => (
          <div key={keyExtractor(item)}>
            {renderMobileCard ? (
              renderMobileCard(item)
            ) : (
              <div
                onClick={onRowClick ? () => onRowClick(item) : undefined}
                className={`rounded-2xl border border-border bg-surface-50 p-4 space-y-2 ${
                  onRowClick ? 'cursor-pointer hover:border-border-strong' : ''
                }`}
              >
                {columns.map((col, cIdx) => (
                  <div key={cIdx} className="flex items-start justify-between gap-3 text-xs">
                    <span className="font-medium text-ink-muted shrink-0">{col.header}</span>
                    <div className="text-right text-ink font-medium min-w-0">{renderCell(item, col)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop / Tablet Data Table */}
      <div className="hidden md:block rounded-2xl border border-border bg-surface-50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-surface-warm">
                {columns.map((col, idx) => (
                  <th
                    key={idx}
                    scope="col"
                    className={`px-4 py-3 text-xs font-semibold text-ink-muted whitespace-nowrap ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    } ${col.className || ''}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/80 text-sm">
              {pageData.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  onClick={onRowClick ? () => onRowClick(item) : undefined}
                  className={onRowClick ? 'hover:bg-surface-warm/75 cursor-pointer transition-colors' : 'hover:bg-surface-warm/40'}
                >
                  {columns.map((col, idx) => (
                    <td
                      key={idx}
                      className={`px-4 py-3.5 align-middle ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                      } ${col.className || ''}`}
                    >
                      {renderCell(item, col)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {itemsPerPage && totalPages > 1 && onPageChange && (
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="text-xs text-ink-muted tabular-nums">
            Page {safePage} of {totalPages} ({data.length} records)
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => onPageChange(safePage - 1)}
              aria-label="Previous page"
              className="min-w-[40px] min-h-[40px] rounded-xl border border-border bg-surface-50 flex items-center justify-center text-ink disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => onPageChange(safePage + 1)}
              aria-label="Next page"
              className="min-w-[40px] min-h-[40px] rounded-xl border border-border bg-surface-50 flex items-center justify-center text-ink disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
