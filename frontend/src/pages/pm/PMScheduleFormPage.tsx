import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import type { Asset, Checklist, PaginatedResponse } from '@/types';
import { getPMSchedule, createPMSchedule, updatePMSchedule } from '@/api/pmSchedules';
import { getAssets } from '@/api/assets';
import { getChecklists } from '@/api/checklists';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastProvider';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FormField } from '@/components/common/FormField';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

interface FormErrors {
  assetId?: string;
  startDate?: string;
  intervalDays?: string;
}

const PMScheduleFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addToast } = useToast();

  const isEdit = Boolean(id);
  const isAdmin = user?.role === 'ADMIN';

  // Dropdown data
  const [assets, setAssets] = useState<Asset[]>([]);
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  // Form state
  const [assetId, setAssetId] = useState<string>('');
  const [checklistId, setChecklistId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [intervalDays, setIntervalDays] = useState<string>('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const loadData = async () => {
      setDataLoading(true);
      try {
        const [assetResult, checklistResult] = await Promise.all([
          getAssets(0, 500),
          getChecklists(0, 500),
        ]);
        setAssets(assetResult.content);
        setChecklists(checklistResult.content);

        if (isEdit && id) {
          const schedule = await getPMSchedule(Number(id));
          setAssetId(String(schedule.assetId));
          setChecklistId(String(schedule.checklistId));
          setStartDate(schedule.startDate.split('T')[0]);
          setIntervalDays(String(schedule.intervalDays));
        }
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
  }, [id, isEdit]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!assetId) {
      newErrors.assetId = 'Asset is required.';
    }
    if (!startDate) {
      newErrors.startDate = 'Start date is required.';
    }
    if (!intervalDays || Number(intervalDays) < 1) {
      newErrors.intervalDays = 'Interval must be at least 1 day.';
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
        assetId: Number(assetId),
        startDate,
        intervalDays: Number(intervalDays),
        checklistId: checklistId ? Number(checklistId) : 0,
      };

      if (isEdit && id) {
        await updatePMSchedule(Number(id), payload);
        addToast('success', 'PM schedule updated successfully.');
      } else {
        await createPMSchedule(payload);
        addToast('success', 'PM schedule created successfully.');
      }
      navigate('/pm-schedules');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Failed to save PM schedule.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setAssetId('');
    setChecklistId('');
    setStartDate('');
    setIntervalDays('');
    setErrors({});
    setSubmitError('');
  };

  const assetOptions = assets.map((a) => ({
    value: String(a.id),
    label: `${a.name} (${a.serialNumber})`,
  }));

  const checklistOptions = checklists.map((c) => ({
    value: String(c.id),
    label: c.name,
  }));

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <Alert variant="error" message="You do not have permission to access this page." />
        <Link to="/pm-schedules">
          <Button variant="outline">Back to PM Schedules</Button>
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
          to="/pm-schedules"
          className="rounded-md p-1 text-secondary-400 hover:text-secondary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Back to PM schedules"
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
          {isEdit ? 'Edit PM Schedule' : 'New PM Schedule'}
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
            label="Asset"
            name="assetId"
            as="select"
            value={assetId}
            onChange={(e) => setAssetId(e.target.value)}
            options={assetOptions}
            placeholder="Select an asset…"
            required
            error={errors.assetId}
            disabled={submitting}
          />

          <FormField
            label="Checklist"
            name="checklistId"
            as="select"
            value={checklistId}
            onChange={(e) => setChecklistId(e.target.value)}
            options={checklistOptions}
            placeholder="Select a checklist (optional)…"
            disabled={submitting}
          />

          <FormField
            label="Start Date"
            name="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
            error={errors.startDate}
            disabled={submitting}
          />

          <FormField
            label="Interval (days)"
            name="intervalDays"
            type="number"
            value={intervalDays}
            onChange={(e) => setIntervalDays(e.target.value)}
            placeholder="e.g. 30"
            required
            error={errors.intervalDays}
            disabled={submitting}
          />

          <div className="flex items-center gap-3 pt-4">
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={submitting}
            >
              {isEdit ? 'Update Schedule' : 'Create Schedule'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={submitting}
            >
              Reset
            </Button>
            <Link to="/pm-schedules">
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

export default PMScheduleFormPage;
