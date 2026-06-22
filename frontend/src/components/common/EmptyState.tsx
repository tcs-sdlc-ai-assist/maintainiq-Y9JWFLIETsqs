interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {icon && (
        <div className="mb-4 text-secondary-400">{icon}</div>
      )}
      <h3 className="text-lg font-semibold text-secondary-900">{title}</h3>
      {message && (
        <p className="mt-1 max-w-sm text-sm text-secondary-500">{message}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};
