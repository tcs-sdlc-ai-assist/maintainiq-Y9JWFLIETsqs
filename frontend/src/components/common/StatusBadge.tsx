import clsx from 'clsx';

interface StatusBadgeProps {
  status: string;
}

const statusVariantMap: Record<string, string> = {
  OPEN: 'bg-primary-100 text-primary-800',
  ASSIGNED: 'bg-warning-100 text-warning-800',
  IN_PROGRESS: 'bg-primary-100 text-primary-700',
  PAUSED: 'bg-secondary-100 text-secondary-700',
  CLOSED: 'bg-success-100 text-success-800',
  CRITICAL: 'bg-danger-100 text-danger-800',
  HIGH: 'bg-warning-200 text-warning-900',
  MEDIUM: 'bg-warning-100 text-warning-800',
  LOW: 'bg-success-100 text-success-800',
};

const fallbackVariant = 'bg-secondary-100 text-secondary-700';

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        statusVariantMap[status] ?? fallbackVariant,
      )}
      role="status"
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
};
