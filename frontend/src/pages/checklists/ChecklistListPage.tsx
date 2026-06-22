import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import type { Checklist, PaginatedResponse } from '@/types';
import { getChecklists } from '@/api/checklists';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { DataTable } from '@/components/common/DataTable';
import { Alert } from '@/components/common/Alert';

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

const ChecklistListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [data, setData] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [totalItems, setTotalItems] = useState<number>(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result: PaginatedResponse<Checklist> = await getChecklists(
        page - 1,
        pageSize,
      );
      setData(result.content);
      setTotalItems(result.totalElements);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load checklists.');
      }
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRowClick = (checklist: Checklist) => {
    navigate(`/checklists/${checklist.id}/edit`);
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
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const cl = row as unknown as Checklist;
        return <span className="font-medium text-secondary-900">{cl.name}</span>;
      },
    },
    {
      key: 'items',
      label: 'Items Count',
      sortable: false,
      render: (row: Record<string, unknown>) => {
        const cl = row as unknown as Checklist;
        return (
          <span className="inline-flex items-center rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-700">
            {cl.items.length}
          </span>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const cl = row as unknown as Checklist;
        return <span>{formatDate(cl.createdAt)}</span>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-secondary-900">
          Checklists
        </h1>
        {isAdmin && (
          <Link to="/checklists/new">
            <Button variant="primary">
              <svg
                className="h-5 w-5"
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
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
              New Checklist
            </Button>
          </Link>
        )}
      </div>

      {error && (
        <Alert
          variant="error"
          message={error}
          onDismiss={() => setError('')}
        />
      )}

      {/* Table */}
      <Card className="p-0">
        <div
          className="cursor-pointer"
          onClick={(e: React.MouseEvent<HTMLDivElement>) => {
            const target = e.target as HTMLElement;
            const row = target.closest('tr');
            if (!row) return;
            const rowIndex = row.rowIndex;
            if (rowIndex > 0 && rowIndex <= data.length) {
              handleRowClick(data[rowIndex - 1]);
            }
          }}
        >
          <DataTable
            columns={columns}
            data={data as unknown as Record<string, unknown>[]}
            loading={loading}
            emptyMessage="No checklists found."
            pagination={{
              page,
              pageSize,
              totalItems,
              onPageChange: handlePageChange,
              onPageSizeChange: handlePageSizeChange,
            }}
          />
        </div>
      </Card>
    </div>
  );
};

export default ChecklistListPage;
