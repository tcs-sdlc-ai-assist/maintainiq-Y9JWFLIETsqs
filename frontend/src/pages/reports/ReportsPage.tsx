import { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/common/Card';
import { Tabs } from '@/components/common/Tabs';
import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/common/Button';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/ToastProvider';
import {
  getBacklogReport,
  getCompletionTimeReport,
  getRepeatAssetsReport,
  getPartsCostReport,
  getPMComplianceReport,
  exportReport,
} from '@/api/reports';

// ── Local types ─────────────────────────────────────────────────────────────

interface BacklogEntry {
  status: string;
  count: number;
}

interface CompletionTimeStat {
  category: string;
  avgDays: number;
  minDays: number;
  maxDays: number;
}

interface RepeatAsset {
  id: number;
  assetName: string;
  serialNumber: string;
  workOrderCount: number;
  lastWorkOrderDate: string;
}

interface PartsCostEntry {
  id: number;
  partName: string;
  category: string;
  totalCost: number;
  quantity: number;
}

interface PMComplianceData {
  compliancePercentage: number;
  totalScheduled: number;
  completed: number;
  overdue: number;
}

// ── Report type key ─────────────────────────────────────────────────────────

type ReportType =
  | 'backlog'
  | 'completion-time'
  | 'repeat-assets'
  | 'parts-cost'
  | 'pm-compliance';

// ── Tab content components ──────────────────────────────────────────────────

function ExportButtons({
  reportType,
  onExport,
  exporting,
}: {
  reportType: ReportType;
  onExport: (type: ReportType, format: 'CSV' | 'PDF') => void;
  exporting: boolean;
}) {
  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        loading={exporting}
        onClick={() => onExport(reportType, 'CSV')}
      >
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
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
          />
        </svg>
        Export CSV
      </Button>
      <Button
        variant="outline"
        size="sm"
        loading={exporting}
        onClick={() => onExport(reportType, 'PDF')}
      >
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
            d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
          />
        </svg>
        Export PDF
      </Button>
    </div>
  );
}

// ── Backlog Tab ─────────────────────────────────────────────────────────────

function BacklogTab({
  onExport,
  exporting,
}: {
  onExport: (type: ReportType, format: 'CSV' | 'PDF') => void;
  exporting: boolean;
}) {
  const [data, setData] = useState<BacklogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getBacklogReport()
      .then((res) => {
        if (cancelled) return;
        const entries = (res as Record<string, unknown>).entries as BacklogEntry[] | undefined;
        setData(entries ?? Object.entries(res).map(([status, count]) => ({ status, count: Number(count) })));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Failed to load backlog report';
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="error" title="Error" message={error} />;
  }

  const statusColorMap: Record<string, string> = {
    OPEN: 'bg-primary-100 text-primary-800',
    ASSIGNED: 'bg-warning-100 text-warning-800',
    IN_PROGRESS: 'bg-primary-100 text-primary-700',
    PAUSED: 'bg-secondary-100 text-secondary-700',
    CLOSED: 'bg-success-100 text-success-800',
  };

  const fallbackColor = 'bg-secondary-100 text-secondary-700';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-secondary-900">Work Order Backlog</h3>
        <ExportButtons reportType="backlog" onExport={onExport} exporting={exporting} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {data.map((entry) => (
          <Card key={entry.status} hover>
            <div className="text-center">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColorMap[entry.status] ?? fallbackColor}`}
                role="status"
              >
                {entry.status.replace(/_/g, ' ')}
              </span>
              <p className="mt-3 text-3xl font-bold text-secondary-900">{entry.count}</p>
              <p className="mt-1 text-sm text-secondary-500">work orders</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── Completion Time Tab ─────────────────────────────────────────────────────

function CompletionTimeTab({
  onExport,
  exporting,
}: {
  onExport: (type: ReportType, format: 'CSV' | 'PDF') => void;
  exporting: boolean;
}) {
  const [data, setData] = useState<CompletionTimeStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getCompletionTimeReport()
      .then((res) => {
        if (cancelled) return;
        const stats = (res as Record<string, unknown>).stats as CompletionTimeStat[] | undefined;
        setData(stats ?? []);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Failed to load completion time report';
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="error" title="Error" message={error} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-secondary-900">Average Completion Time</h3>
        <ExportButtons reportType="completion-time" onExport={onExport} exporting={exporting} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((stat) => (
          <Card key={stat.category} hover>
            <p className="text-sm font-medium text-secondary-500">{stat.category}</p>
            <p className="mt-2 text-3xl font-bold text-primary-600">{stat.avgDays.toFixed(1)}</p>
            <p className="text-sm text-secondary-500">avg days</p>
            <div className="mt-3 flex justify-between text-xs text-secondary-400">
              <span>Min: {stat.minDays.toFixed(1)}d</span>
              <span>Max: {stat.maxDays.toFixed(1)}d</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── Repeat Assets Tab ───────────────────────────────────────────────────────

function RepeatAssetsTab({
  onExport,
  exporting,
}: {
  onExport: (type: ReportType, format: 'CSV' | 'PDF') => void;
  exporting: boolean;
}) {
  const [data, setData] = useState<RepeatAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getRepeatAssetsReport()
      .then((res) => {
        if (cancelled) return;
        const assets = (res as Record<string, unknown>).assets as RepeatAsset[] | undefined;
        setData(assets ?? []);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Failed to load repeat assets report';
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="error" title="Error" message={error} />;
  }

  const columns = [
    { key: 'assetName', label: 'Asset Name', sortable: true },
    { key: 'serialNumber', label: 'Serial Number' },
    {
      key: 'workOrderCount',
      label: 'Work Orders',
      sortable: true,
      render: (row: RepeatAsset) => (
        <span className="inline-flex items-center rounded-full bg-warning-100 px-2.5 py-0.5 text-xs font-medium text-warning-800">
          {row.workOrderCount}
        </span>
      ),
    },
    {
      key: 'lastWorkOrderDate',
      label: 'Last WO Date',
      sortable: true,
      render: (row: RepeatAsset) =>
        new Date(row.lastWorkOrderDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-secondary-900">Repeat Assets (&gt;1 Work Order)</h3>
        <ExportButtons reportType="repeat-assets" onExport={onExport} exporting={exporting} />
      </div>
      <DataTable<RepeatAsset & Record<string, unknown>>
        columns={columns as { key: string; label: string; sortable?: boolean; render?: (row: RepeatAsset & Record<string, unknown>) => React.ReactNode }[]}
        data={data as (RepeatAsset & Record<string, unknown>)[]}
        emptyMessage="No repeat assets found."
      />
    </div>
  );
}

// ── Parts Cost Tab ──────────────────────────────────────────────────────────

function PartsCostTab({
  onExport,
  exporting,
}: {
  onExport: (type: ReportType, format: 'CSV' | 'PDF') => void;
  exporting: boolean;
}) {
  const [data, setData] = useState<PartsCostEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getPartsCostReport()
      .then((res) => {
        if (cancelled) return;
        const parts = (res as Record<string, unknown>).parts as PartsCostEntry[] | undefined;
        setData(parts ?? []);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Failed to load parts cost report';
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="error" title="Error" message={error} />;
  }

  const columns = [
    { key: 'partName', label: 'Part Name', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    {
      key: 'quantity',
      label: 'Quantity',
      sortable: true,
      render: (row: PartsCostEntry) => row.quantity.toLocaleString(),
    },
    {
      key: 'totalCost',
      label: 'Total Cost',
      sortable: true,
      render: (row: PartsCostEntry) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(row.totalCost),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-secondary-900">Parts Cost Breakdown</h3>
        <ExportButtons reportType="parts-cost" onExport={onExport} exporting={exporting} />
      </div>
      <DataTable<PartsCostEntry & Record<string, unknown>>
        columns={columns as { key: string; label: string; sortable?: boolean; render?: (row: PartsCostEntry & Record<string, unknown>) => React.ReactNode }[]}
        data={data as (PartsCostEntry & Record<string, unknown>)[]}
        emptyMessage="No parts cost data available."
      />
    </div>
  );
}

// ── PM Compliance Tab ───────────────────────────────────────────────────────

function PMComplianceTab({
  onExport,
  exporting,
}: {
  onExport: (type: ReportType, format: 'CSV' | 'PDF') => void;
  exporting: boolean;
}) {
  const [data, setData] = useState<PMComplianceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getPMComplianceReport()
      .then((res) => {
        if (cancelled) return;
        setData(res as unknown as PMComplianceData);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Failed to load PM compliance report';
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="error" title="Error" message={error} />;
  }

  if (!data) {
    return <Alert variant="info" message="No PM compliance data available." />;
  }

  const percentage = data.compliancePercentage;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const complianceColor =
    percentage >= 90
      ? 'text-success-500'
      : percentage >= 70
        ? 'text-warning-500'
        : 'text-danger-500';

  const complianceStroke =
    percentage >= 90
      ? 'stroke-success-500'
      : percentage >= 70
        ? 'stroke-warning-500'
        : 'stroke-danger-500';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-secondary-900">PM Compliance</h3>
        <ExportButtons reportType="pm-compliance" onExport={onExport} exporting={exporting} />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center lg:col-span-1">
          <div className="relative h-40 w-40">
            <svg className="h-40 w-40 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-secondary-200"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                className={complianceStroke}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.6s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-3xl font-bold ${complianceColor}`}>
                {percentage.toFixed(1)}%
              </span>
            </div>
          </div>
          <p className="mt-2 text-sm font-medium text-secondary-600">Compliance Rate</p>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-2">
          <Card hover>
            <p className="text-sm font-medium text-secondary-500">Total Scheduled</p>
            <p className="mt-2 text-3xl font-bold text-secondary-900">{data.totalScheduled}</p>
          </Card>
          <Card hover>
            <p className="text-sm font-medium text-secondary-500">Completed</p>
            <p className="mt-2 text-3xl font-bold text-success-600">{data.completed}</p>
          </Card>
          <Card hover>
            <p className="text-sm font-medium text-secondary-500">Overdue</p>
            <p className="mt-2 text-3xl font-bold text-danger-600">{data.overdue}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ── Main Reports Page ───────────────────────────────────────────────────────

export default function ReportsPage() {
  const { addToast } = useToast();
  const [exporting, setExporting] = useState(false);

  const handleExport = useCallback(
    async (type: ReportType, format: 'CSV' | 'PDF') => {
      setExporting(true);
      try {
        const result = await exportReport(type, format);
        addToast('success', `Report exported successfully. Download: ${result.url}`);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Export failed';
        addToast('error', message);
      } finally {
        setExporting(false);
      }
    },
    [addToast],
  );

  const tabs = [
    {
      id: 'backlog',
      label: 'Backlog',
      content: <BacklogTab onExport={handleExport} exporting={exporting} />,
    },
    {
      id: 'completion-time',
      label: 'Completion Time',
      content: <CompletionTimeTab onExport={handleExport} exporting={exporting} />,
    },
    {
      id: 'repeat-assets',
      label: 'Repeat Assets',
      content: <RepeatAssetsTab onExport={handleExport} exporting={exporting} />,
    },
    {
      id: 'parts-cost',
      label: 'Parts Cost',
      content: <PartsCostTab onExport={handleExport} exporting={exporting} />,
    },
    {
      id: 'pm-compliance',
      label: 'PM Compliance',
      content: <PMComplianceTab onExport={handleExport} exporting={exporting} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Reports</h1>
        <p className="mt-1 text-sm text-secondary-500">
          View operational reports and export data.
        </p>
      </div>
      <Tabs tabs={tabs} defaultTab="backlog" />
    </div>
  );
}
