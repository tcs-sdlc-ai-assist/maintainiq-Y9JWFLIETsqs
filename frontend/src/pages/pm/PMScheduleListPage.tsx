import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import type { PMSchedule, Asset, Checklist, PaginatedResponse } from '@/types';
import { getPMSchedules } from '@/api/pmSchedules';
import { getAssets } from '@/api/assets';
import { getChecklists } from '@/api/checklists';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { DataTable } from '@/components/common/DataTable';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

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

function isOverdue(dateStr: string): boolean {
  try {
    const due = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  } catch {
    return false;
  }
}

const PMScheduleListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [data, setData] = useState<PMSchedule[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [totalItems, setTotalItems] = useState<number>(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pmResult, assetResult, checklistResult] = await Promise.all([
        getPMSchedules(page - 1, pageSize),
        getAssets(0, 500),
        getChecklists(0, 500),
      ]);
      setData(pmResult.content);
      setTotalItems(pmResult.totalElements);
      setAssets(assetResult.content);
      setChecklists(checklistResult.content);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load PM schedules.');
      }
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const assetMap = new Map(assets.map((a) => [a.id, a.name]));
  const checklistMap = new Map(checklists.map((c) => [c.id, c.name]));

  const handleRowClick = (pm: PMSchedule) => {
    navigate(`/pm-schedules/${pm.id}/edit`);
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
      key: 'assetId',
      label: 'Asset Name',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const pm = row as unknown as PMSchedule;
        const name = assetMap.get(pm.assetId) ?? `Asset #${pm.assetId}`;
        return <span className="font-medium text-secondary-900">{name}</span>;
      },
    },
    {
      key: 'startDate',
      label: 'Start Date',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const pm = row as unknown as PMSchedule;
        return <span>{formatDate(pm.startDate)}</span>;
      },
    },
    {
      key: 'intervalDays',
      label: 'Interval (days)',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const pm = row as unknown as PMSchedule;
        return <span>{pm.intervalDays}</span>;
      },
    },
    {
      key: 'checklistId',
      label: 'Checklist Name',
      render: (row: Record<string, unknown>) => {
        const pm = row as unknown as PMSchedule;
        const name = checklistMap.get(pm.checklistId) ?? `Checklist #${pm.checklistId}`;
        return <span>{name}</span>;
      },
    },
    {
      key: 'nextDueDate',
      label: 'Next Due Date',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const pm = row as unknown as PMSchedule;
        const overdue = isOverdue(pm.nextDueDate);
        return (
          <span
            className={
              overdue
                ? 'font-semibold text-danger-600'
                : 'text-secondary-700'
            }
          >
            {formatDate(pm.nextDueDate)}
            {overdue && (
              <span className="ml-1.5 inline-flex items-center rounded-full bg-danger-100 px-2 py-0.5 text-xs font-medium text-danger-700">
                Overdue
              </span>
            )}
          </span>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const pm = row as unknown as PMSchedule;
        return <span>{formatDate(pm.createdAt)}</span>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-secondary-900">
          PM Schedules
        </h1>
        {isAdmin && (
          <Link to="/pm-schedules/new">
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
              New Schedule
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
            emptyMessage="No PM schedules found."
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

export default PMScheduleListPage;
