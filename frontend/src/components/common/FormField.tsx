import clsx from 'clsx';

interface FormFieldOption {
  value: string;
  label: string;
}

interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  error?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  as?: 'input' | 'textarea' | 'select';
  options?: FormFieldOption[];
  rows?: number;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder,
  disabled = false,
  as = 'input',
  options = [],
  rows = 3,
}) => {
  const inputId = `field-${name}`;
  const errorId = `${inputId}-error`;

  const baseClasses = clsx(
    'block w-full rounded-md border bg-white px-3 py-2 text-sm transition-colors',
    'placeholder:text-secondary-400',
    'focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500',
    'disabled:bg-secondary-50 disabled:cursor-not-allowed',
    error
      ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20'
      : 'border-secondary-300',
  );

  const renderControl = () => {
    if (as === 'textarea') {
      return (
        <textarea
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          aria-required={required}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={baseClasses}
        />
      );
    }

    if (as === 'select') {
      return (
        <select
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          aria-required={required}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={baseClasses}
        >
          <option value="">{placeholder || 'Select...'}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    }

    return (
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={baseClasses}
      />
    );
  };

  return (
    <div className="mb-4">
      <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-secondary-700">
        {label}
        {required && <span className="ml-0.5 text-danger-500">*</span>}
      </label>
      {renderControl()}
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-danger-600">
          {error}
        </p>
      )}
    </div>
  );
};
