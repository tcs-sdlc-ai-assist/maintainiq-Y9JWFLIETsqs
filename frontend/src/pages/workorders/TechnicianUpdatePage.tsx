import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { WorkOrder, WorkOrderUpdate, WorkOrderUpdateRequest } from '@/types';
import { getWorkOrder, addWorkOrderUpdate } from '@/api/workOrders';
import apiClient from '@/api/client';
import { useToast } from '@/components/common/ToastProvider';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FormField } from '@/components/common/FormField';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

interface PartEntry {
  name: string;
  cost: string;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

const TechnicianUpdatePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const numericId = Number(id);

  // Work order data
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const [existingUpdates, setExistingUpdates] = useState<WorkOrderUpdate[]>([]);
  const [pageLoading, setPageLoading] = useState<boolean>(true);
  const [pageError, setPageError] = useState<string>('');

  // Form state
  const [laborTime, setLaborTime] = useState<string>('');
  const [parts, setParts] = useState<PartEntry[]>([]);
  const [workPerformed, setWorkPerformed] = useState<string>('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [completionNotes, setCompletionNotes] = useState<string>('');
  const [isDraft, setIsDraft] = useState<boolean>(false);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchData = useCallback(async () => {
    if (isNaN(numericId)) {
      setPageError('Invalid work order ID.');
      setPageLoading(false);
      return;
    }

    setPageLoading(true);
    setPageError('');
    try {
      const wo = await getWorkOrder(numericId);
      setWorkOrder(wo);

      try {
        const updatesRes = await apiClient.get<WorkOrderUpdate[]>(
          `/work-orders/${numericId}/updates`,
        );
        setExistingUpdates(updatesRes.data);
      } catch {
        setExistingUpdates([]);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setPageError(err.message);
      } else {
        setPageError('Failed to load work order.');
      }
    } finally {
      setPageLoading(false);
    }
  }, [numericId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addPart = () => {
    setParts((prev) => [...prev, { name: '', cost: '' }]);
  };

  const removePart = (index: number) => {
    setParts((prev) => prev.filter((_, i) => i !== index));
  };

  const updatePart = (index: number, field: keyof PartEntry, value: string) => {
    setParts((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)),
    );
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!isDraft) {
      if (!workPerformed.trim()) {
        newErrors.workPerformed = 'Work performed is required for final submissions.';
      }
    }

    const laborNum = Number(laborTime);
    if (laborTime && (isNaN(laborNum) || laborNum < 0)) {
      newErrors.laborTime = 'Labor time must be a non-negative number.';
    }

    parts.forEach((part, idx) => {
      if (part.name.trim() && part.cost) {
        const costNum = Number(part.cost);
        if (isNaN(costNum) || costNum < 0) {
          newErrors[`part_${idx}_cost`] = `Part ${idx + 1} cost must be a non-negative number.`;
        }
      }
    });

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    setSubmitting(true);

    const partsUsedStr = parts
      .filter((p) => p.name.trim())
      .map((p) => `${p.name.trim()}${p.cost ? ` ($${p.cost})` : ''}`)
      .join('; ');

    const photoNames = photos.map((f) => f.name);

    const request: WorkOrderUpdateRequest = {
      laborTimeMinutes: laborTime ? Number(laborTime) : 0,
      partsUsed: partsUsedStr,
      workPerformed: workPerformed.trim(),
      photos: photoNames,
      completionNotes: completionNotes.trim(),
      draft: isDraft,
    };

    try {
      await addWorkOrderUpdate(numericId, request);
      addToast(
        'success',
        isDraft ? 'Draft saved successfully.' : 'Update submitted successfully.',
      );
      navigate(`/work-orders/${numericId}`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Failed to save update.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setPhotos(Array.from(e.target.files));
    }
  };

  if (pageLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="space-y-4">
        <Alert variant="error" message={pageError} />
        <Button variant="outline" onClick={() => navigate('/work-orders')}>
          Back to Work Orders
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to={`/work-orders/${numericId}`}
          className="rounded-md p-1 text-secondary-400 hover:text-secondary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Back to work order detail"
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
          Technician Update — WO #{numericId}
        </h1>
      </div>

      {workOrder && (
        <Card className="bg-secondary-50">
          <div className="flex flex-wrap gap-4 text-sm text-secondary-700">
            <span>
              <span className="font-medium">Status:</span> {workOrder.status.replace(/_/g, ' ')}
            </span>
            <span>
              <span className="font-medium">Category:</span> {workOrder.category}
            </span>
            <span>
              <span className="font-medium">Urgency:</span> {workOrder.urgency}
            </span>
          </div>
        </Card>
      )}

      {submitError && (
        <Alert
          variant="error"
          message={submitError}
          onDismiss={() => setSubmitError('')}
        />
      )}

      {/* Update Form */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">
          Add Update
        </h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
            {/* Labor Time */}
            <FormField
              label="Labor Time (minutes)"
              name="laborTime"
              type="number"
              value={laborTime}
              onChange={(e) => setLaborTime(e.target.value)}
              placeholder="0"
              error={formErrors.laborTime}
            />

            {/* Spacer for grid alignment */}
            <div className="hidden md:block" />

            {/* Work Performed */}
            <div className="md:col-span-2">
              <FormField
                label="Work Performed"
                name="workPerformed"
                as="textarea"
                value={workPerformed}
                onChange={(e) => setWorkPerformed(e.target.value)}
                placeholder="Describe the work performed…"
                rows={4}
                required={!isDraft}
                error={formErrors.workPerformed}
              />
            </div>

            {/* Completion Notes */}
            <div className="md:col-span-2">
              <FormField
                label="Completion Notes"
                name="completionNotes"
                as="textarea"
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                placeholder="Any additional notes…"
                rows={3}
              />
            </div>
          </div>

          {/* Parts Used */}
          <div className="mt-4 mb-4">
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-sm font-medium text-secondary-700">
                Parts Used
              </label>
              <Button type="button" variant="outline" size="sm" onClick={addPart}>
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
                Add Part
              </Button>
            </div>

            {parts.length === 0 && (
              <p className="text-sm text-secondary-400 italic">
                No parts added. Click "Add Part" to add one.
              </p>
            )}

            <div className="space-y-3">
              {parts.map((part, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-md border border-secondary-200 bg-secondary-50 p-3"
                >
                  <div className="flex-1">
                    <label
                      htmlFor={`part-name-${idx}`}
                      className="mb-1 block text-xs font-medium text-secondary-600"
                    >
                      Part Name
                    </label>
                    <input
                      id={`part-name-${idx}`}
                      type="text"
                      value={part.name}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        updatePart(idx, 'name', e.target.value)
                      }
                      placeholder="Part name"
                      className="block w-full rounded-md border border-secondary-300 bg-white px-3 py-2 text-sm placeholder:text-secondary-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
                    />
                  </div>
                  <div className="w-32">
                    <label
                      htmlFor={`part-cost-${idx}`}
                      className="mb-1 block text-xs font-medium text-secondary-600"
                    >
                      Cost ($)
                    </label>
                    <input
                      id={`part-cost-${idx}`}
                      type="number"
                      value={part.cost}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        updatePart(idx, 'cost', e.target.value)
                      }
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      className="block w-full rounded-md border border-secondary-300 bg-white px-3 py-2 text-sm placeholder:text-secondary-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
                    />
                    {formErrors[`part_${idx}_cost`] && (
                      <p className="mt-1 text-xs text-danger-600" role="alert">
                        {formErrors[`part_${idx}_cost`]}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removePart(idx)}
                    className="mt-6 rounded-md p-1 text-secondary-400 hover:text-danger-600 transition-colors focus:outline-none focus:ring-2 focus:ring-danger-500"
                    aria-label={`Remove part ${idx + 1}`}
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
                        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Photos */}
          <div className="mb-4">
            <label
              htmlFor="photos-input"
              className="mb-1 block text-sm font-medium text-secondary-700"
            >
              Photos
            </label>
            <input
              id="photos-input"
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-secondary-700 file:mr-4 file:rounded-md file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100 focus:outline-none"
            />
            {photos.length > 0 && (
              <p className="mt-1 text-xs text-secondary-500">
                {photos.length} file{photos.length !== 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          {/* Draft checkbox */}
          <div className="mb-6 flex items-center gap-2">
            <input
              id="draft-checkbox"
              type="checkbox"
              checked={isDraft}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setIsDraft(e.target.checked)
              }
              className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-2 focus:ring-primary-500/20"
            />
            <label
              htmlFor="draft-checkbox"
              className="text-sm font-medium text-secondary-700"
            >
              Save as draft
            </label>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 border-t border-secondary-200 pt-6">
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={submitting}
            >
              {submitting
                ? 'Saving…'
                : isDraft
                  ? 'Save Draft'
                  : 'Submit Update'}
            </Button>
            <Link to={`/work-orders/${numericId}`}>
              <Button type="button" variant="outline" disabled={submitting}>
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </Card>

      {/* Existing Updates */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">
          Previous Updates
        </h2>
        {existingUpdates.length === 0 ? (
          <p className="text-sm text-secondary-500 italic">No previous updates.</p>
        ) : (
          <div className="space-y-4">
            {existingUpdates.map((upd) => (
              <div
                key={upd.id}
                className="rounded-lg border border-secondary-200 bg-secondary-50 p-4"
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-secondary-900">
                    Update by User #{upd.updatedBy}
                  </span>
                  <span className="text-xs text-secondary-500">
                    {formatDateTime(upd.savedAt)}
                  </span>
                  {upd.draft && (
                    <span className="inline-flex items-center rounded-full bg-warning-100 px-2 py-0.5 text-xs font-medium text-warning-800">
                      Draft
                    </span>
                  )}
                </div>
                {upd.workPerformed && (
                  <p className="mb-1 text-sm text-secondary-700">
                    <span className="font-medium">Work performed:</span>{' '}
                    {upd.workPerformed}
                  </p>
                )}
                {upd.laborTimeMinutes > 0 && (
                  <p className="mb-1 text-sm text-secondary-600">
                    <span className="font-medium">Labor:</span>{' '}
                    {upd.laborTimeMinutes} min
                  </p>
                )}
                {upd.partsUsed && (
                  <p className="mb-1 text-sm text-secondary-600">
                    <span className="font-medium">Parts:</span>{' '}
                    {upd.partsUsed}
                  </p>
                )}
                {upd.completionNotes && (
                  <p className="mb-1 text-sm text-secondary-600">
                    <span className="font-medium">Notes:</span>{' '}
                    {upd.completionNotes}
                  </p>
                )}
                {upd.photos.length > 0 && (
                  <p className="text-sm text-secondary-600">
                    <span className="font-medium">Photos:</span>{' '}
                    {upd.photos.length} attached
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default TechnicianUpdatePage;
