import { useMemo } from 'react';
import clsx from 'clsx';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { SearchBar } from './SearchBar';
import { Button } from './Button';

interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
}

interface PaginationConfig {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearch?: (value: string) => void;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (column: string) => void;
  pagination?: PaginationConfig;
}

function getAriaSortValue(
  columnKey: string,
  sortColumn?: string,
  sortDirection?: 'asc' | 'desc',
): 'ascending' | 'descending' | 'none' {
  if (columnKey !== sortColumn) return 'none';
  return sortDirection === 'asc' ? 'ascending' : 'descending';
}

function SortIcon({ direction }: { direction: 'asc' | 'desc' | 'none' }) {
  if (direction === 'none') {
    return (
      <svg
        className="ml-1 inline h-4 w-4 text-secondary-300"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4M16 15l-4 4-4-4" />
      </svg>
    );
  }

  return (
    <svg
      className="ml-1 inline h-4 w-4 text-primary-600"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d={direction === 'asc' ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'}
      />
    </svg>
  );
}

function SkeletonRow({ cols }: { cols: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 w-3/4 animate-pulse rounded bg-secondary-200" />
        </td>
      ))}
    </tr>
  );
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  loading = false,
  emptyMessage = 'No data available.',
  searchable = false,
  searchPlaceholder = 'Search…',
  onSearch,
  sortColumn,
  sortDirection,
  onSort,
  pagination,
}: DataTableProps<T>) {
  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.totalItems / pagination.pageSize))
    : 1;

  const paginationRange = useMemo(() => {
    if (!pagination) return [];
    const pages: number[] = [];
    const start = Math.max(1, pagination.page - 2);
    const end = Math.min(totalPages, pagination.page + 2);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }, [pagination, totalPages]);

  const showingStart = pagination
    ? (pagination.page - 1) * pagination.pageSize + 1
    : 1;
  const showingEnd = pagination
    ? Math.min(pagination.page * pagination.pageSize, pagination.totalItems)
    : data.length;

  const renderSortDirection = (colKey: string): 'asc' | 'desc' | 'none' => {
    if (colKey !== sortColumn) return 'none';
    return sortDirection ?? 'none';
  };

  return (
    <div className="space-y-4">
      {searchable && onSearch && (
        <div className="max-w-sm">
          <SearchBar value="" onChange={onSearch} placeholder={searchPlaceholder} />
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-secondary-200">
        <table className="min-w-full divide-y divide-secondary-200">
          <thead className="bg-secondary-50">
            <tr>
              {columns.map((col) => {
                const ariaSort = col.sortable
                  ? getAriaSortValue(col.key, sortColumn, sortDirection)
                  : undefined;

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={clsx(
                      'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-600',
                      col.sortable && 'cursor-pointer select-none hover:text-secondary-900',
                    )}
                    onClick={col.sortable && onSort ? () => onSort(col.key) : undefined}
                  >
                    <span className="inline-flex items-center">
                      {col.label}
                      {col.sortable && <SortIcon direction={renderSortDirection(col.key)} />}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-secondary-100 bg-white">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <SkeletonRow key={i} cols={columns.length} />
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8">
                  <EmptyState
                    title="No results"
                    message={emptyMessage}
                    icon={
                      <svg
                        className="mx-auto h-10 w-10 text-secondary-300"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
                        />
                      </svg>
                    }
                  />
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => (
                <tr
                  key={(row['id'] as string | number) ?? rowIdx}
                  className="hover:bg-secondary-50 transition-colors"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="whitespace-nowrap px-4 py-3 text-sm text-secondary-700">
                      {col.render ? col.render(row) : (row[col.key] as React.ReactNode)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>

          {pagination && !loading && data.length > 0 && (
            <tfoot>
              <tr>
                <td colSpan={columns.length} className="px-4 py-3">
                  <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                    <span className="text-sm text-secondary-600">
                      Showing {showingStart}–{showingEnd} of {pagination.totalItems}
                    </span>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page <= 1}
                        onClick={() => pagination.onPageChange(pagination.page - 1)}
                      >
                        Previous
                      </Button>

                      {paginationRange.map((p) => (
                        <button
                          key={p}
                          type="button"
                          aria-current={p === pagination.page ? 'page' : undefined}
                          onClick={() => pagination.onPageChange(p)}
                          className={clsx(
                            'inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-colors',
                            p === pagination.page
                              ? 'bg-primary-600 text-white'
                              : 'text-secondary-600 hover:bg-secondary-100',
                          )}
                        >
                          {p}
                        </button>
                      ))}

                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page >= totalPages}
                        onClick={() => pagination.onPageChange(pagination.page + 1)}
                      >
                        Next
                      </Button>
                    </div>

                    <div className="flex items-center gap-2">
                      <label htmlFor="page-size-select" className="text-sm text-secondary-600">
                        Rows:
                      </label>
                      <select
                        id="page-size-select"
                        value={pagination.pageSize}
                        onChange={(e) => pagination.onPageSizeChange(Number(e.target.value))}
                        className="rounded-md border border-secondary-300 bg-white px-2 py-1 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                      >
                        {[5, 10, 20, 50].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
