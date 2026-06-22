import clsx from 'clsx';
import { LoadingSpinner } from './LoadingSpinner';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  children: React.ReactNode;
}

const variantMap: Record<string, string> = {
  primary:
    'bg-primary-600 text-white shadow-card hover:bg-primary-700 hover:shadow-card-hover focus:ring-primary-500',
  secondary:
    'bg-secondary-100 text-secondary-800 hover:bg-secondary-200 focus:ring-secondary-500',
  danger:
    'bg-danger-600 text-white hover:bg-danger-700 focus:ring-danger-500',
  outline:
    'border border-secondary-300 bg-white text-secondary-700 hover:bg-secondary-50 focus:ring-primary-500',
};

const sizeMap: Record<string, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  children,
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-150 ease-in-out',
        'focus:outline-none focus:ring-2 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantMap[variant],
        sizeMap[size],
      )}
    >
      {loading && <LoadingSpinner size="sm" />}
      {children}
    </button>
  );
};
