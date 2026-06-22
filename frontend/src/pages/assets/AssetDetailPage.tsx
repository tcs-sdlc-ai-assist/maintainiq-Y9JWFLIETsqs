import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { getAsset } from '@/api/assets';
import type { Asset } from '@/types';

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// ── Detail row ───────────────────────────────────────────────────────────────

interface DetailRowProps {
  label: string;
  children: React.ReactNode;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, children }) => (
  <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
    <dt className="w-40 flex-shrink-0 text-sm font-medium text-secondary-500">{label}</dt>
    <dd className="text-sm text-secondary-900">{children}</dd>
  </div>
);

// ── Component ────────────────────────────────────────────────────────────────

const AssetDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchAsset = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getAsset(Number(id));
        setAsset(result);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load asset details.';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchAsset();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Alert variant="error" title="Error" message={error} />
        <Button variant="outline" onClick={() => navigate('/assets')}>
          Back to Assets
        </Button>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="space-y-4">
        <Alert variant="warning" title="Not Found" message="Asset not found." />
        <Button variant="outline" onClick={() => navigate('/assets')}>
          Back to Assets
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/assets')}
            className="rounded-md p-1 text-secondary-400 hover:text-secondary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Back to assets"
          >
            <svg
              className="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-secondary-900">{asset.name}</h1>
          <StatusBadge status={asset.criticality} />
        </div>
        {isAdmin && (
          <Button onClick={() => navigate(`/assets/${asset.id}/edit`)}>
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
                d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125"
              />
            </svg>
            Edit Asset
          </Button>
        )}
      </div>

      {/* Details card */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Asset Details</h2>
        <dl className="space-y-3">
          <DetailRow label="Name">{asset.name}</DetailRow>
          <DetailRow label="Serial Number">{asset.serialNumber}</DetailRow>
          <DetailRow label="Location">
            <Link
              to={`/locations/${asset.locationId}/edit`}
              className="font-medium text-primary-600 hover:text-primary-700 hover:underline focus:outline-none focus:ring-2 focus:ring-primary-500 rounded"
            >
              {asset.locationName}
            </Link>
          </DetailRow>
          <DetailRow label="Criticality">
            <StatusBadge status={asset.criticality} />
          </DetailRow>
          <DetailRow label="Warranty Date">{formatDate(asset.warrantyDate)}</DetailRow>
          <DetailRow label="Service Interval">{asset.serviceIntervalDays} days</DetailRow>
          <DetailRow label="Created">{formatDateTime(asset.createdAt)}</DetailRow>
          <DetailRow label="Last Updated">{formatDateTime(asset.updatedAt)}</DetailRow>
        </dl>
      </Card>

      {/* Service history placeholder */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Service History</h2>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <svg
            className="mb-3 h-10 w-10 text-secondary-300"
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
              d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-sm text-secondary-500">
            Service history will be populated from completed work orders.
          </p>
        </div>
      </Card>
    </div>
  );
};

export default AssetDetailPage;
