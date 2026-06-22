import { useEffect } from 'react';
import clsx from 'clsx';

interface ToastProps {
  id: string;
  variant: 'success' | 'warning' | 'error' | 'info';
  message: string;
  onDismiss: (id: string) => void;
}

const variantMap: Record<string, { container: string; icon: string }> = {
  success: {
    container: 'bg-success-50 border-success-300 text-success-800',
    icon: 'text-success-500',
  },
  warning: {
    container: 'bg-warning-50 border-warning-300 text-warning-800',
    icon: 'text-warning-500',
  },
  error: {
    container: 'bg-danger-50 border-danger-300 text-danger-800',
    icon: 'text-danger-500',
  },
  info: {
    container: 'bg-primary-50 border-primary-300 text-primary-800',
    icon: 'text-primary-500',
  },
};

const iconPaths: Record<string, string> = {
  success:
    'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  warning:
    'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  error:
    'M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  info:
    'M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z',
};

export const Toast: React.FC<ToastProps> = ({ id, variant, message, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);

  const styles = variantMap[variant];

  return (
    <div
      className={clsx(
        'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border p-4 shadow-card-hover',
        styles.container,
      )}
      role="alert"
    >
      <svg
        className={clsx('h-5 w-5 flex-shrink-0 mt-0.5', styles.icon)}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d={iconPaths[variant]} />
      </svg>

      <p className="flex-1 text-sm">{message}</p>

      <button
        type="button"
        onClick={() => onDismiss(id)}
        className="flex-shrink-0 rounded-md p-1 hover:bg-black/5 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
        aria-label="Dismiss notification"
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
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
