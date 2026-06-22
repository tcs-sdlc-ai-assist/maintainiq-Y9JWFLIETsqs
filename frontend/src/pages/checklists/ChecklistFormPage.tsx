import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getChecklist, createChecklist, updateChecklist } from '@/api/checklists';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastProvider';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FormField } from '@/components/common/FormField';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

interface FormErrors {
  name?: string;
  items?: string;
}

const ChecklistFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addToast } = useToast();

  const isEdit = Boolean(id);
  const isAdmin = user?.role === 'ADMIN';

  const [dataLoading, setDataLoading] = useState<boolean>(isEdit);
  const [name, setName] = useState<string>('');
  const [items, setItems] = useState<string[]>(['']);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (!isEdit || !id) return;

    const loadChecklist = async () => {
      setDataLoading(true);
      try {
        const checklist = await getChecklist(Number(id));
        setName(checklist.name);
        setItems(checklist.items.length > 0 ? checklist.items : ['']);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setSubmitError(err.message);
        } else {
          setSubmitError('Failed to load checklist.');
        }
      } finally {
        setDataLoading(false);
      }
    };
    loadChecklist();
  }, [id, isEdit]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required.';
    }

    const nonEmpty = items.filter((item) => item.trim() !== '');
    if (nonEmpty.length === 0) {
      newErrors.items = 'At least one checklist item is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        items: items.filter((item) => item.trim() !== '').map((item) => item.trim()),
      };

      if (isEdit && id) {
        await updateChecklist(Number(id), payload);
        addToast('success', 'Checklist updated successfully.');
      } else {
        await createChecklist(payload);
        addToast('success', 'Checklist created successfully.');
      }
      navigate('/checklists');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Failed to save checklist.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleItemChange = (index: number, value: string) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, '']);
  };

  const handleReset = () => {
    setName('');
    setItems(['']);
    setErrors({});
    setSubmitError('');
  };

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <Alert variant="error" message="You do not have permission to access this page." />
        <Link to="/checklists">
          <Button variant="outline">Back to Checklists</Button>
        </Link>
      </div>
    );
  }

  if (dataLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/checklists"
          className="rounded-md p-1 text-secondary-400 hover:text-secondary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Back to checklists"
        >
          <svg
            className="h-6 w-6"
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
              d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
            />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-secondary-900">
          {isEdit ? 'Edit Checklist' : 'New Checklist'}
        </h1>
      </div>

      {submitError && (
        <Alert
          variant="error"
          message={submitError}
          onDismiss={() => setSubmitError('')}
        />
      )}

      <Card>
        <form onSubmit={handleSubmit} noValidate className="space-y-1">
          <FormField
            label="Name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter checklist name…"
            required
            error={errors.name}
            disabled={submitting}
          />

          {/* Dynamic items list */}
          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium text-secondary-700">
              Checklist Items
              <span className="ml-0.5 text-danger-500">*</span>
            </label>

            {errors.items && (
              <p role="alert" className="mb-2 text-xs text-danger-600">
                {errors.items}
              </p>
            )}

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-secondary-100 text-xs font-medium text-secondary-600">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      handleItemChange(index, e.target.value)
                    }
                    placeholder={`Item ${index + 1}`}
                    disabled={submitting}
                    aria-label={`Checklist item ${index + 1}`}
                    className="block w-full rounded-md border border-secondary-300 bg-white px-3 py-2 text-sm transition-colors placeholder:text-secondary-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:bg-secondary-50"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    disabled={submitting || items.length <= 1}
                    aria-label={`Remove item ${index + 1}`}
                    className="flex-shrink-0 rounded-md p-1.5 text-secondary-400 transition-colors hover:bg-danger-50 hover:text-danger-600 focus:outline-none focus:ring-2 focus:ring-danger-500 disabled:cursor-not-allowed disabled:opacity-40"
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
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddItem}
              disabled={submitting}
              className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-dashed border-secondary-300 px-3 py-2 text-sm font-medium text-secondary-600 transition-colors hover:border-primary-400 hover:text-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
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
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
              Add Item
            </button>
          </div>

          <div className="flex items-center gap-3 pt-4">
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={submitting}
            >
              {isEdit ? 'Update Checklist' : 'Create Checklist'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={submitting}
            >
              Reset
            </Button>
            <Link to="/checklists">
              <Button type="button" variant="outline" disabled={submitting}>
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ChecklistFormPage;
