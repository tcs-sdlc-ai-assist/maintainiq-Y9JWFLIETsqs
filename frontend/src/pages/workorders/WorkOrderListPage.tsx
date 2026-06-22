import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import type { WorkOrder, WorkOrderStatus, PaginatedResponse } from '@/types';
import { getWorkOrders } from '@/api/workOrders';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SearchBar } from '@/components/common/SearchBar';
import { Alert } from '@/components/common/Alert';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'OPEN', label: 'Open' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'PAUSED', label: 'Paused' },
  { value: 'CLOSED', label: 'Closed' },
];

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

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max) + '…';
}

const WorkOrderListPage: React.FC = () => {
  const navigate = useNavigate();

  const [data, setData] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [totalItems, setTotalItems] = useState<number>(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result: PaginatedResponse<WorkOrder> = await getWorkOrders(
        page - 1,
        pageSize,
      );
      setData(result.content);
      setTotalItems(result.totalElements);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load work orders.');
      }
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredData = data.filter((wo) => {
    const matchesSearch =
      search === '' ||
      wo.description.toLowerCase().includes(search.toLowerCase()) ||
      String(wo.id).includes(search);

    const matchesStatus =
      statusFilter === '' || wo.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleRowClick = (wo: WorkOrder) => {
    navigate(`/work-orders/${wo.id}`);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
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
      key: 'id',
      label: 'ID',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const wo = row as unknown as WorkOrder;
        return (
          <span className="font-medium text-primary-600">#{wo.id}</span>
        );
      },
    },
    {
      key: 'description',
      label: 'Description',
      render: (row: Record<string, unknown>) => {
        const wo = row as unknown as WorkOrder;
        return (
          <span title={wo.description}>
            {truncate(wo.description, 50)}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const wo = row as unknown as WorkOrder;
        return <StatusBadge status={wo.status} />;
      },
    },
    {
      key: 'urgency',
      label: 'Urgency',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const wo = row as unknown as WorkOrder;
        return <StatusBadge status={wo.urgency} />;
      },
    },
    {
      key: 'assignedTo',
      label: 'Assigned To',
      render: (row: Record<string, unknown>) => {
        const wo = row as unknown as WorkOrder;
        return wo.assignedTo !== null ? (
          <span className="text-secondary-700">User #{wo.assignedTo}</span>
        ) : (
          <span className="text-secondary-400 italic">Unassigned</span>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (row: Record<string, unknown>) => {
        const wo = row as unknown as WorkOrder;
        return <span>{formatDate(wo.createdAt)}</span>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-secondary-900">
          Work Orders
        </h1>
        <Link to="/work-orders/new">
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
            New Work Order
          </Button>
        </Link>
      </div>

      {error && (
        <Alert
          variant="error"
          message={error}
          onDismiss={() => setError('')}
        />
      )}

      {/* Filters */}
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search by ID or description…"
            />
          </div>
          <div className="w-full sm:w-48">
            <label
              htmlFor="status-filter"
              className="mb-1 block text-sm font-medium text-secondary-700"
            >
              Status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={handleStatusChange}
              className="block w-full rounded-md border border-secondary-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="p-0">
        <div
          className="cursor-pointer"
          onClick={(e: React.MouseEvent<HTMLDivElement>) => {
            const target = e.target as HTMLElement;
            const row = target.closest('tr');
            if (!row) return;
            const rowIndex = row.rowIndex;
            if (rowIndex > 0 && rowIndex <= filteredData.length) {
              handleRowClick(filteredData[rowIndex - 1]);
            }
          }}
        >
          <DataTable
            columns={columns}
            data={filteredData as unknown as Record<string, unknown>[]}
            loading={loading}
            emptyMessage="No work orders found."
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

export default WorkOrderListPage;
