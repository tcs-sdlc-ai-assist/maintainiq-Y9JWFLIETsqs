import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import type { Asset, Location, PaginatedResponse } from '@/types';
import { createWorkOrder } from '@/api/workOrders';
import { getAssets } from '@/api/assets';
import { getLocations } from '@/api/locations';
import { useToast } from '@/components/common/ToastProvider';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FormField } from '@/components/common/FormField';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

const URGENCY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];

interface FormErrors {
  locationId?: string;
  assetId?: string;
  category?: string;
  urgency?: string;
  description?: string;
}

const WorkOrderCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  // Dropdown data
  const [locations, setLocations] = useState<Location[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  // Form state
  const [locationId, setLocationId] = useState<string>('');
  const [assetId, setAssetId] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [urgency, setUrgency] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [preferredContact, setPreferredContact] = useState<string>('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const loadData = async () => {
      setDataLoading(true);
      try {
        const [locResult, assetResult] = await Promise.all([
          getLocations(0, 200),
          getAssets(0, 200),
        ]);
        setLocations(locResult.content);
        setAssets(assetResult.content);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setSubmitError(err.message);
        } else {
          setSubmitError('Failed to load form data.');
        }
      } finally {
        setDataLoading(false);
      }
    };
    loadData();
  }, []);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!locationId) {
      newErrors.locationId = 'Location is required.';
    }
    if (!assetId) {
      newErrors.assetId = 'Asset is required.';
    }
    if (!category.trim()) {
      newErrors.category = 'Category is required.';
    }
    if (!urgency) {
      newErrors.urgency = 'Urgency is required.';
    }
    if (!description.trim()) {
      newErrors.description = 'Description is required.';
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
      await createWorkOrder({
        locationId: Number(locationId),
        assetId: Number(assetId),
        category: category.trim(),
        urgency,
        description: description.trim(),
        priority: urgency,
      });
      addToast('success', 'Work order created successfully.');
      navigate('/work-orders');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Failed to create work order.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setLocationId('');
    setAssetId('');
    setCategory('');
    setUrgency('');
    setDescription('');
    setPreferredContact('');
    setErrors({});
    setSubmitError('');
  };

  const locationOptions = locations.map((loc) => ({
    value: String(loc.id),
    label: `${loc.name} — ${loc.address}`,
  }));

  const filteredAssets = locationId
    ? assets.filter((a) => a.locationId === Number(locationId))
    : assets;

  const assetOptions = filteredAssets.map((a) => ({
    value: String(a.id),
    label: `${a.name} (${a.serialNumber})`,
  }));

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
          to="/work-orders"
          className="rounded-md p-1 text-secondary-400 hover:text-secondary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Back to work orders"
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
          New Work Order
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
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
            <FormField
              label="Location"
              name="locationId"
              as="select"
              value={locationId}
              onChange={(e) => {
                setLocationId(e.target.value);
                setAssetId('');
              }}
              options={locationOptions}
              placeholder="Select a location"
              required
              error={errors.locationId}
            />

            <FormField
              label="Asset"
              name="assetId"
              as="select"
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              options={assetOptions}
              placeholder="Select an asset"
              required
              error={errors.assetId}
            />

            <FormField
              label="Category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Electrical, Plumbing, HVAC"
              required
              error={errors.category}
            />

            <FormField
              label="Urgency"
              name="urgency"
              as="select"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              options={URGENCY_OPTIONS}
              placeholder="Select urgency"
              required
              error={errors.urgency}
            />

            <div className="md:col-span-2">
              <FormField
                label="Description"
                name="description"
                as="textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue in detail…"
                rows={4}
                required
                error={errors.description}
              />
            </div>

            <div className="md:col-span-2">
              <FormField
                label="Preferred Contact"
                name="preferredContact"
                value={preferredContact}
                onChange={(e) => setPreferredContact(e.target.value)}
                placeholder="Phone number or email"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-secondary-200 pt-6">
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={submitting}
            >
              {submitting ? 'Creating…' : 'Create Work Order'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={submitting}
            >
              Reset
            </Button>
            <Link to="/work-orders" className="ml-auto">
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

export default WorkOrderCreatePage;
