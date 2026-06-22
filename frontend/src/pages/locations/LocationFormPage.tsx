import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastProvider';
import { getLocation, createLocation, updateLocation } from '@/api/locations';
import type { LocationRequest } from '@/types';

// ── Component ────────────────────────────────────────────────────────────────

const LocationFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const isEdit = Boolean(id);

  // Admin-only guard
  if (user?.role !== 'ADMIN') {
    return (
      <div className="space-y-4">
        <Alert variant="error" title="Access Denied" message="Only administrators can manage locations." />
        <Button variant="outline" onClick={() => navigate('/locations')}>
          Back to Locations
        </Button>
      </div>
    );
  }

  const [formLoading, setFormLoading] = useState<boolean>(isEdit);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState<string>('');
  const [address, setAddress] = useState<string>('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch existing location for edit mode
  useEffect(() => {
    if (!isEdit || !id) return;

    const fetchLocation = async () => {
      try {
        setFormLoading(true);
        const location = await getLocation(Number(id));
        setName(location.name);
        setAddress(location.address);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load location.';
        setError(message);
      } finally {
        setFormLoading(false);
      }
    };

    fetchLocation();
  }, [isEdit, id]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload: LocationRequest = {
      name: name.trim(),
      address: address.trim(),
    };

    try {
      setSubmitting(true);
      setError(null);

      if (isEdit && id) {
        await updateLocation(Number(id), payload);
        addToast('success', 'Location updated successfully.');
      } else {
        await createLocation(payload);
        addToast('success', 'Location created successfully.');
      }

      navigate('/locations');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save location.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (formLoading) {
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
        <button
          type="button"
          onClick={() => navigate('/locations')}
          className="rounded-md p-1 text-secondary-400 hover:text-secondary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Back to locations"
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
        <h1 className="text-2xl font-bold text-secondary-900">
          {isEdit ? 'Edit Location' : 'Add Location'}
        </h1>
      </div>

      {error && (
        <Alert variant="error" title="Error" message={error} onDismiss={() => setError(null)} />
      )}

      <Card>
        <form onSubmit={handleSubmit} noValidate className="space-y-1">
          <FormField
            label="Name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            required
            placeholder="Enter location name"
          />

          <FormField
            label="Address"
            name="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            error={errors.address}
            placeholder="Enter address"
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => navigate('/locations')}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting} disabled={submitting}>
              {isEdit ? 'Update Location' : 'Create Location'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default LocationFormPage;
