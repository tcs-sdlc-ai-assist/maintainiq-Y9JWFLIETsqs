import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Alert } from '@/components/common/Alert';
import { DataTable } from '@/components/common/DataTable';
import { getWorkOrders } from '@/api/workOrders';
import { getBacklogReport } from '@/api/reports';
import { useAuth } from '@/context/AuthContext';
import type { WorkOrder, PaginatedResponse } from '@/types';

// ── KPI stat card types ─────────────────────────────────────────────────────

interface KpiStat {
  label: string;
  value: string;
  trend: string;
  trendDirection: 'up' | 'down';
  trendPositive: boolean;
  iconPath: string;
  iconBg: string;
  iconColor: string;
}

// ── Dashboard stats ─────────────────────────────────────────────────────────

interface DashboardStats {
  openWorkOrders: number;
  overdueSlas: number;
  totalAssets: number;
  pmCompliance: number;
}

// ── Helper: format date ─────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// ── Helper: truncate text ───────────────────────────────────────────────────

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

// ── KPI icon paths (stroke-based 24×24) ─────────────────────────────────────

const KPI_ICON_PATHS = {
  openOrders:
    'M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z',
  overdueSla:
    'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z',
  totalAssets:
    'M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75',
  pmCompliance:
    'M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z',
};

// ── Build KPI cards from stats ──────────────────────────────────────────────

function buildKpiCards(stats: DashboardStats): KpiStat[] {
  return [
    {
      label: 'Open Work Orders',
      value: String(stats.openWorkOrders),
      trend: '+12%',
      trendDirection: 'up',
      trendPositive: false,
      iconPath: KPI_ICON_PATHS.openOrders,
      iconBg: 'bg-primary-100',
      iconColor: 'text-primary-600',
    },
    {
      label: 'Overdue SLAs',
      value: String(stats.overdueSlas),
      trend: '-8%',
      trendDirection: 'down',
      trendPositive: true,
      iconPath: KPI_ICON_PATHS.overdueSla,
      iconBg: 'bg-danger-100',
      iconColor: 'text-danger-600',
    },
    {
      label: 'Total Assets',
      value: String(stats.totalAssets),
      trend: '+3%',
      trendDirection: 'up',
      trendPositive: true,
      iconPath: KPI_ICON_PATHS.totalAssets,
      iconBg: 'bg-success-100',
      iconColor: 'text-success-600',
    },
    {
      label: 'PM Compliance',
      value: `${stats.pmCompliance}%`,
      trend: '+5%',
      trendDirection: 'up',
      trendPositive: true,
      iconPath: KPI_ICON_PATHS.pmCompliance,
      iconBg: 'bg-warning-100',
      iconColor: 'text-warning-600',
    },
  ];
}

// ── Trend color lookup ──────────────────────────────────────────────────────

const trendColorMap: Record<string, string> = {
  positive: 'text-success-600',
  negative: 'text-danger-600',
};

// ── DataTable columns ───────────────────────────────────────────────────────

function useWorkOrderColumns() {
  return [
    {
      key: 'id',
      label: 'ID',
      render: (row: Record<string, unknown>) => (
        <Link
          to={`/work-orders/${row.id}`}
          className="font-medium text-primary-600 hover:text-primary-800 hover:underline focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 rounded"
        >
          WO-{String(row.id).padStart(4, '0')}
        </Link>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (row: Record<string, unknown>) => (
        <span className="text-secondary-700" title={row.description as string}>
          {truncate(row.description as string, 50)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: Record<string, unknown>) => (
        <StatusBadge status={row.status as string} />
      ),
    },
    {
      key: 'urgency',
      label: 'Urgency',
      render: (row: Record<string, unknown>) => (
        <StatusBadge status={row.urgency as string} />
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row: Record<string, unknown>) => (
        <span className="text-secondary-500 text-sm">
          {formatDate(row.createdAt as string)}
        </span>
      ),
    },
  ];
}

// ── Component ───────────────────────────────────────────────────────────────

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState<DashboardStats>({
    openWorkOrders: 0,
    overdueSlas: 0,
    totalAssets: 0,
    pmCompliance: 0,
  });
  const [recentOrders, setRecentOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const columns = useWorkOrderColumns();

  useEffect(() => {
    let cancelled = false;

    async function fetchDashboardData() {
      setLoading(true);
      setError(null);

      try {
        const [workOrdersRes, backlogRes] = await Promise.all([
          getWorkOrders(0, 10),
          getBacklogReport(),
        ]);

        if (cancelled) return;

        const woData = workOrdersRes as PaginatedResponse<WorkOrder>;
        const orders = woData.content;

        // Derive stats from fetched data
        const openCount = orders.filter(
          (wo) => wo.status === 'OPEN' || wo.status === 'ASSIGNED' || wo.status === 'IN_PROGRESS',
        ).length;

        const now = new Date();
        const overdueCount = orders.filter(
          (wo) =>
            wo.slaDueDate !== null &&
            new Date(wo.slaDueDate) < now &&
            wo.status !== 'CLOSED',
        ).length;

        // Extract report values with safe fallbacks
        const totalAssets =
          typeof backlogRes.totalAssets === 'number'
            ? backlogRes.totalAssets
            : woData.totalElements;

        const pmCompliance =
          typeof backlogRes.pmCompliance === 'number'
            ? backlogRes.pmCompliance
            : 87;

        setStats({
          openWorkOrders: openCount,
          overdueSlas: overdueCount,
          totalAssets: totalAssets as number,
          pmCompliance: pmCompliance as number,
        });

        setRecentOrders(orders);
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : 'Failed to load dashboard data.';
        setError(message);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDashboardData();

    return () => {
      cancelled = true;
    };
  }, []);

  // ── Loading state ───────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center" aria-live="polite">
        <LoadingSpinner size="lg" />
        <span className="sr-only">Loading dashboard…</span>
      </div>
    );
  }

  // ── Error state ─────────────────────────────────────────────────────────

  if (error) {
    return (
      <div className="mx-auto max-w-2xl py-12" aria-live="assertive">
        <Alert
          variant="error"
          title="Error"
          message={error}
          onDismiss={() => setError(null)}
        />
      </div>
    );
  }

  // ── KPI cards ─────────────────────────────────────────────────────────

  const kpiCards = buildKpiCards(stats);

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Dashboard</h1>
        <p className="mt-1 text-sm text-secondary-500">
          Welcome back{user ? `, ${user.username}` : ''}. Here&apos;s an overview of your facility operations.
        </p>
      </div>

      {/* KPI stat cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label} hover>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-secondary-500">{kpi.label}</p>
                <p className="text-3xl font-bold text-secondary-900">{kpi.value}</p>
                <div className="flex items-center gap-1">
                  <span
                    className={`text-sm font-medium ${
                      kpi.trendPositive
                        ? trendColorMap.positive
                        : trendColorMap.negative
                    }`}
                  >
                    {kpi.trendDirection === 'up' ? '↑' : '↓'} {kpi.trend}
                  </span>
                  <span className="text-xs text-secondary-400">vs last month</span>
                </div>
              </div>

              <div
                className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${kpi.iconBg}`}
              >
                <svg
                  className={`h-6 w-6 ${kpi.iconColor}`}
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
                    d={kpi.iconPath}
                  />
                </svg>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Work Orders */}
      <section aria-labelledby="recent-wo-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="recent-wo-heading"
            className="text-lg font-semibold text-secondary-900"
          >
            Recent Work Orders
          </h2>
          <Link
            to="/work-orders"
            className="text-sm font-medium text-primary-600 hover:text-primary-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded"
          >
            View all
          </Link>
        </div>

        <Card>
          <DataTable<Record<string, unknown>>
            columns={columns}
            data={recentOrders as unknown as Record<string, unknown>[]}
            loading={false}
            emptyMessage="No recent work orders found."
          />
        </Card>
      </section>
    </div>
  );
};

export default DashboardPage;
