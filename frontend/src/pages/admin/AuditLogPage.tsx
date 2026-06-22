import { useState, useEffect, useCallback } from 'react';
import { DataTable } from '@/components/common/DataTable';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiClient from '@/api/client';
import type { AdminAuditLog, PaginatedResponse } from '@/types';

// ── Helpers ─────────────────────────────────────────────────────────────────

function formatTimestamp(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function truncateJson(raw: string, maxLength: number): string {
  if (raw.length <= maxLength) return raw;
  return raw.slice(0, maxLength).trimEnd() + '…';
}

// ── Expandable Details Cell ─────────────────────────────────────────────────

function DetailsCell({ details }: { details: string }) {
  const [expanded, setExpanded] = useState(false);

  let formatted: string;
  try {
    formatted = JSON.stringify(JSON.parse(details), null, 2);
  } catch {
    formatted = details;
  }

  return (
    <div className="max-w-xs">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="text-left text-xs text-primary-600 hover:text-primary-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 rounded"
        aria-expanded={expanded}
      >
        {expanded ? (
          <pre className="whitespace-pre-wrap break-all text-xs text-secondary-700 font-mono">
            {formatted}
          </pre>
        ) : (
          <span className="font-mono">{truncateJson(formatted, 60)}</span>
        )}
      </button>
    </div>
  );
}

// ── Main Page ───────────────────────────────────────────────────────────────

export default function AuditLogPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<AdminAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalItems, setTotalItems] = useState(0);

  // Filters
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [userIdFilter, setUserIdFilter] = useState('');

  // Redirect non-admin
  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const fetchAuditLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number> = {
        page: page - 1,
        size: pageSize,
      };
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;
      if (userIdFilter) params.userId = userIdFilter;

      const response = await apiClient.get<PaginatedResponse<AdminAuditLog>>(
        '/admin/audit',
        { params },
      );
      setData(response.data.content);
      setTotalItems(response.data.totalElements);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load audit logs';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, fromDate, toDate, userIdFilter]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchAuditLogs();
  };

  const handleClearFilters = () => {
    setFromDate('');
    setToDate('');
    setUserIdFilter('');
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const columns = [
    {
      key: 'timestamp',
      label: 'Timestamp',
      sortable: true,
      render: (row: AdminAuditLog & Record<string, unknown>) => (
        <span className="whitespace-nowrap text-xs">{formatTimestamp(row.timestamp)}</span>
      ),
    },
    {
      key: 'userId',
      label: 'User ID',
      sortable: true,
      render: (row: AdminAuditLog & Record<string, unknown>) => (
        <span className="font-mono text-xs">{row.userId}</span>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      sortable: true,
      render: (row: AdminAuditLog & Record<string, unknown>) => (
        <span className="inline-flex items-center rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-800">
          {row.action}
        </span>
      ),
    },
    {
      key: 'entity',
      label: 'Entity',
      sortable: true,
    },
    {
      key: 'entityId',
      label: 'Entity ID',
      render: (row: AdminAuditLog & Record<string, unknown>) => (
        <span className="font-mono text-xs">{row.entityId}</span>
      ),
    },
    {
      key: 'details',
      label: 'Details',
      render: (row: AdminAuditLog & Record<string, unknown>) => (
        <DetailsCell details={row.details} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Audit Log</h1>
        <p className="mt-1 text-sm text-secondary-500">
          Review system activity and user actions.
        </p>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleApplyFilters}
        className="flex flex-wrap items-end gap-4 rounded-lg border border-secondary-200 bg-white p-4 shadow-card"
      >
        <div>
          <label htmlFor="audit-from" className="mb-1 block text-sm font-medium text-secondary-700">
            From Date
          </label>
          <input
            id="audit-from"
            type="date"
            value={fromDate}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFromDate(e.target.value)}
            className="block rounded-md border border-secondary-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
          />
        </div>
        <div>
          <label htmlFor="audit-to" className="mb-1 block text-sm font-medium text-secondary-700">
            To Date
          </label>
          <input
            id="audit-to"
            type="date"
            value={toDate}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setToDate(e.target.value)}
            className="block rounded-md border border-secondary-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
          />
        </div>
        <div>
          <label htmlFor="audit-user-id" className="mb-1 block text-sm font-medium text-secondary-700">
            User ID
          </label>
          <input
            id="audit-user-id"
            type="text"
            value={userIdFilter}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUserIdFilter(e.target.value)}
            placeholder="Filter by user ID"
            className="block rounded-md border border-secondary-300 bg-white px-3 py-2 text-sm placeholder:text-secondary-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" size="sm">
            Apply
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleClearFilters}>
            Clear
          </Button>
        </div>
      </form>

      {error && <Alert variant="error" title="Error" message={error} />}

      <DataTable<AdminAuditLog & Record<string, unknown>>
        columns={columns}
        data={data as (AdminAuditLog & Record<string, unknown>)[]}
        loading={loading}
        emptyMessage="No audit log entries found."
        pagination={{
          page,
          pageSize,
          totalItems,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
      />
    </div>
  );
}
