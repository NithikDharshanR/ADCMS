import React from 'react';
import { motion } from 'motion/react';

interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
  className?: string;
  align?: 'left' | 'center' | 'right';
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  isLoading?: boolean;
  emptyMessage?: string;
  onRowClick?: (item: T) => void;
  animate?: boolean;
}

export function Table<T extends { id: string | number }>({
  data,
  columns,
  isLoading = false,
  emptyMessage = 'No data found',
  onRowClick,
  animate = true,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className="w-full bg-white rounded-3xl border border-gray-100 shadow-soft shadow-gray-200/30 p-16 text-center">
        <div className="relative w-12 h-12 mx-auto mb-6">
          <div className="absolute inset-0 border-4 border-brand-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-brand-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <p className="text-gray-500 text-sm font-black uppercase tracking-widest">Loading data...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full bg-white rounded-3xl border border-gray-100 shadow-soft shadow-gray-200/30 p-16 text-center">
        <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-xl font-black text-gray-900 font-display tracking-tight">{emptyMessage}</h3>
        <p className="text-gray-500 text-sm font-medium mt-2">There are no items to display at this time.</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-3xl border border-gray-100 shadow-soft shadow-gray-200/30 overflow-hidden overflow-x-auto scrollbar-hide">
      <table className="w-full text-left border-collapse">
        <thead className="bg-gray-50/50 border-b border-gray-100">
          <tr>
            {columns.map((col, idx) => (
              <th
                key={idx}
                className={`px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest ${col.className || ''} ${
                  col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {data.map((item, rowIdx) => {
            const RowWrapper = animate ? motion.tr : 'tr';
            return (
              <RowWrapper
                key={item.id || rowIdx}
                onClick={() => onRowClick?.(item)}
                initial={animate ? { opacity: 0, y: 10 } : undefined}
                animate={animate ? { opacity: 1, y: 0 } : undefined}
                transition={animate ? { delay: rowIdx * 0.05, duration: 0.3 } : undefined}
                className={`group transition-all duration-200 ${onRowClick ? 'cursor-pointer hover:bg-brand-50/30' : 'hover:bg-gray-50/50'}`}
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={colIdx}
                    className={`px-6 py-5 text-sm font-medium text-gray-600 ${col.className || ''} ${
                      col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                    }`}
                  >
                    {typeof col.accessor === 'function'
                      ? col.accessor(item)
                      : (item[col.accessor] as React.ReactNode)}
                  </td>
                ))}
              </RowWrapper>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
