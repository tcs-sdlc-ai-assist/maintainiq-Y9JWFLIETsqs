import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { getAssets } from '@/api/assets';
import type { Asset, PaginatedResponse } from '@/types';

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// ── Component ────────────────────────────────────────────────────────────────

const AssetListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [data, setData] = useState<PaginatedResponse<Asset> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [search, setSearch] = useState<string>('');
  const [sortColumn, setSortColumn] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const fetchAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getAssets(page - 1, pageSize);
      setData(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load assets.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const handleSort = (column: string) => {
    if (column === sortColumn) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  // Client-side search filter
  const filteredAssets = (data?.content ?? []).filter((asset) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      asset.name.toLowerCase().includes(q) ||
      asset.serialNumber.toLowerCase().includes(q) ||
      asset.locationName.toLowerCase().includes(q)
    );
  });

  // Client-side sort
  const sortedAssets = [...filteredAssets].sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    if (sortColumn === 'name') {
      return a.name.localeCompare(b.name) * dir;
    }
    if (sortColumn === 'criticality') {
      const order: Record<string, number> = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
      return ((order[a.criticality] ?? 0) - (order[b.criticality] ?? 0)) * dir;
    }
    if (sortColumn === 'warrantyDate') {
      return (new Date(a.warrantyDate).getTime() - new Date(b.warrantyDate).getTime()) * dir;
    }
    return 0;
  });

  const columns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (row: Asset) => (
        <button
          type="button"
          onClick={() => navigate(`/assets/${row.id}`)}
          className="font-medium text-primary-600 hover:text-primary-700 hover:underline focus:outline-none focus:ring-2 focus:ring-primary-500 rounded"
        >
          {row.name}
        </button>
      ),
    },
    {
      key: 'serialNumber',
      label: 'Serial Number',
    },
    {
      key: 'locationName',
      label: 'Location',
    },
    {
      key: 'criticality',
      label: 'Criticality',
      sortable: true,
      render: (row: Asset) => <StatusBadge status={row.criticality} />,
    },
    {
      key: 'warrantyDate',
      label: 'Warranty Date',
      sortable: true,
      render: (row: Asset) => formatDate(row.warrantyDate),
    },
    {
      key: 'serviceIntervalDays',
      label: 'Service Interval',
      render: (row: Asset) => `${row.serviceIntervalDays} days`,
    },
  ];

  if (loading && !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-secondary-900">Assets</h1>
        {isAdmin && (
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/assets/import')}>
              <svg
                className="h-4 w-4"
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
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
              Import CSV
            </Button>
            <Button onClick={() => navigate('/assets/new')}>
              <svg
                className="h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add Asset
            </Button>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <Alert
          variant="error"
          title="Error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Table */}
      <Card>
        <DataTable<Asset & Record<string, unknown>>
          columns={columns}
          data={sortedAssets as (Asset & Record<string, unknown>)[]}
          loading={loading}
          emptyMessage="No assets found. Add your first asset to get started."
          searchable
          searchPlaceholder="Search assets by name, serial number, or location…"
          onSearch={setSearch}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
          pagination={{
            page,
            pageSize,
            totalItems: data?.totalElements ?? 0,
            onPageChange: handlePageChange,
            onPageSizeChange: handlePageSizeChange,
          }}
        />
      </Card>
    </div>
  );
};

export default AssetListPage;
