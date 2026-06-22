import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastProvider';
import { getAsset, createAsset, updateAsset } from '@/api/assets';
import { getLocations } from '@/api/locations';
import type { AssetRequest, Location, PaginatedResponse } from '@/types';

// ── Criticality options ──────────────────────────────────────────────────────

const criticalityOptions = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];

// ── Component ────────────────────────────────────────────────────────────────

const AssetFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const isEdit = Boolean(id);

  // Admin-only guard
  if (user?.role !== 'ADMIN') {
    return (
      <div className="space-y-4">
        <Alert variant="error" title="Access Denied" message="Only administrators can manage assets." />
        <Button variant="outline" onClick={() => navigate('/assets')}>
          Back to Assets
        </Button>
      </div>
    );
  }

  const [formLoading, setFormLoading] = useState<boolean>(isEdit);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);

  const [name, setName] = useState<string>('');
  const [serialNumber, setSerialNumber] = useState<string>('');
  const [locationId, setLocationId] = useState<string>('');
  const [warrantyDate, setWarrantyDate] = useState<string>('');
  const [criticality, setCriticality] = useState<string>('');
  const [serviceIntervalDays, setServiceIntervalDays] = useState<string>('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch locations for dropdown
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const result: PaginatedResponse<Location> = await getLocations(0, 200);
        setLocations(result.content);
      } catch {
        // Locations will just be empty in the dropdown
      }
    };
    fetchLocations();
  }, []);

  // Fetch existing asset for edit mode
  useEffect(() => {
    if (!isEdit || !id) return;

    const fetchAsset = async () => {
      try {
        setFormLoading(true);
        const asset = await getAsset(Number(id));
        setName(asset.name);
        setSerialNumber(asset.serialNumber);
        setLocationId(String(asset.locationId));
        setWarrantyDate(asset.warrantyDate);
        setCriticality(asset.criticality);
        setServiceIntervalDays(String(asset.serviceIntervalDays));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load asset.';
        setError(message);
      } finally {
        setFormLoading(false);
      }
    };

    fetchAsset();
  }, [isEdit, id]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required.';
    }
    if (!serialNumber.trim()) {
      newErrors.serialNumber = 'Serial number is required.';
    }
    if (!locationId) {
      newErrors.locationId = 'Location is required.';
    }
    if (!warrantyDate) {
      newErrors.warrantyDate = 'Warranty date is required.';
    }
    if (!criticality) {
      newErrors.criticality = 'Criticality is required.';
    }
    if (!serviceIntervalDays || Number(serviceIntervalDays) <= 0) {
      newErrors.serviceIntervalDays = 'Service interval must be a positive number.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload: AssetRequest = {
      name: name.trim(),
      serialNumber: serialNumber.trim(),
      locationId: Number(locationId),
      warrantyDate,
      criticality,
      serviceIntervalDays: Number(serviceIntervalDays),
    };

    try {
      setSubmitting(true);
      setError(null);

      if (isEdit && id) {
        await updateAsset(Number(id), payload);
        addToast('success', 'Asset updated successfully.');
      } else {
        await createAsset(payload);
        addToast('success', 'Asset created successfully.');
      }

      navigate('/assets');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save asset.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const locationOptions = locations.map((loc) => ({
    value: String(loc.id),
    label: loc.name,
  }));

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
        <h1 className="text-2xl font-bold text-secondary-900">
          {isEdit ? 'Edit Asset' : 'Add Asset'}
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
            placeholder="Enter asset name"
          />

          <FormField
            label="Serial Number"
            name="serialNumber"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value)}
            error={errors.serialNumber}
            required
            placeholder="Enter serial number"
          />

          <FormField
            label="Location"
            name="locationId"
            as="select"
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            error={errors.locationId}
            required
            placeholder="Select a location"
            options={locationOptions}
          />

          <FormField
            label="Warranty Date"
            name="warrantyDate"
            type="date"
            value={warrantyDate}
            onChange={(e) => setWarrantyDate(e.target.value)}
            error={errors.warrantyDate}
            required
          />

          <FormField
            label="Criticality"
            name="criticality"
            as="select"
            value={criticality}
            onChange={(e) => setCriticality(e.target.value)}
            error={errors.criticality}
            required
            placeholder="Select criticality"
            options={criticalityOptions}
          />

          <FormField
            label="Service Interval (days)"
            name="serviceIntervalDays"
            type="number"
            value={serviceIntervalDays}
            onChange={(e) => setServiceIntervalDays(e.target.value)}
            error={errors.serviceIntervalDays}
            required
            placeholder="e.g. 90"
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => navigate('/assets')}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting} disabled={submitting}>
              {isEdit ? 'Update Asset' : 'Create Asset'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AssetFormPage;
