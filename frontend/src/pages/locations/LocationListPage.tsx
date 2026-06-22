import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { DataTable } from '@/components/common/DataTable';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { getLocations } from '@/api/locations';
import type { Location, PaginatedResponse } from '@/types';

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

const LocationListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [data, setData] = useState<PaginatedResponse<Location> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [search, setSearch] = useState<string>('');

  const fetchLocations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getLocations(page - 1, pageSize);
      setData(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load locations.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  // Client-side search filter
  const filteredLocations = (data?.content ?? []).filter((loc) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      loc.name.toLowerCase().includes(q) ||
      loc.address.toLowerCase().includes(q)
    );
  });

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (row: Location) => (
        <button
          type="button"
          onClick={() => navigate(`/locations/${row.id}/edit`)}
          className="font-medium text-primary-600 hover:text-primary-700 hover:underline focus:outline-none focus:ring-2 focus:ring-primary-500 rounded"
        >
          {row.name}
        </button>
      ),
    },
    {
      key: 'address',
      label: 'Address',
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row: Location) => formatDate(row.createdAt),
    },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            label: '',
            render: (row: Location) => (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/locations/${row.id}/edit`)}
              >
                <svg
                  className="h-3.5 w-3.5"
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
                    d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125"
                  />
                </svg>
                Edit
              </Button>
            ),
          },
        ]
      : []),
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
        <h1 className="text-2xl font-bold text-secondary-900">Locations</h1>
        {isAdmin && (
          <Button onClick={() => navigate('/locations/new')}>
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
            Add Location
          </Button>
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
        <DataTable<Location & Record<string, unknown>>
          columns={columns}
          data={filteredLocations as (Location & Record<string, unknown>)[]}
          loading={loading}
          emptyMessage="No locations found. Add your first location to get started."
          searchable
          searchPlaceholder="Search locations by name or address…"
          onSearch={setSearch}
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

export default LocationListPage;
