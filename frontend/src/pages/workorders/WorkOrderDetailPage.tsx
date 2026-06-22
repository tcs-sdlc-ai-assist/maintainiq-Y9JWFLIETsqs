import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { WorkOrder, WorkOrderUpdate, SlaStatus } from '@/types';
import { getWorkOrder, updateWorkOrder, getSlaStatus } from '@/api/workOrders';
import apiClient from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastProvider';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { FormField } from '@/components/common/FormField';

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

function isOverdue(slaDueDate: string | null): boolean {
  if (!slaDueDate) return false;
  return new Date(slaDueDate) < new Date();
}

const WorkOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const [slaStatus, setSlaStatus] = useState<SlaStatus | null>(null);
  const [updates, setUpdates] = useState<WorkOrderUpdate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  // Assign modal state
  const [assignModalOpen, setAssignModalOpen] = useState<boolean>(false);
  const [assignTechId, setAssignTechId] = useState<string>('');

  // Confirm dialog state
  const [confirmAction, setConfirmAction] = useState<'close' | 'reopen' | null>(null);

  const numericId = Number(id);

  const fetchAll = useCallback(async () => {
    if (isNaN(numericId)) {
      setError('Invalid work order ID.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [wo, sla] = await Promise.all([
        getWorkOrder(numericId),
        getSlaStatus(numericId),
      ]);
      setWorkOrder(wo);
      setSlaStatus(sla);

      try {
        const updatesRes = await apiClient.get<WorkOrderUpdate[]>(
          `/work-orders/${numericId}/updates`,
        );
        setUpdates(updatesRes.data);
      } catch {
        setUpdates([]);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load work order details.');
      }
    } finally {
      setLoading(false);
    }
  }, [numericId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleAssign = async () => {
    if (!workOrder) return;
    const techId = Number(assignTechId);
    if (isNaN(techId) || techId <= 0) {
      addToast('error', 'Please enter a valid technician ID.');
      return;
    }

    setActionLoading(true);
    try {
      const updated = await updateWorkOrder(workOrder.id, {
        assignedTo: techId,
        status: 'ASSIGNED',
      });
      setWorkOrder(updated);
      setAssignModalOpen(false);
      setAssignTechId('');
      addToast('success', 'Work order assigned successfully.');
    } catch (err: unknown) {
      if (err instanceof Error) {
        addToast('error', err.message);
      } else {
        addToast('error', 'Failed to assign work order.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handlePause = async () => {
    if (!workOrder) return;
    setActionLoading(true);
    try {
      const updated = await updateWorkOrder(workOrder.id, {
        status: 'PAUSED',
      });
      setWorkOrder(updated);
      addToast('success', 'Work order paused.');
    } catch (err: unknown) {
      if (err instanceof Error) {
        addToast('error', err.message);
      } else {
        addToast('error', 'Failed to pause work order.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!workOrder || !confirmAction) return;
    setActionLoading(true);
    try {
      const newStatus = confirmAction === 'close' ? 'CLOSED' : 'OPEN';
      const updated = await updateWorkOrder(workOrder.id, {
        status: newStatus,
      });
      setWorkOrder(updated);
      setConfirmAction(null);
      addToast(
        'success',
        confirmAction === 'close'
          ? 'Work order closed.'
          : 'Work order reopened.',
      );
    } catch (err: unknown) {
      if (err instanceof Error) {
        addToast('error', err.message);
      } else {
        addToast('error', `Failed to ${confirmAction} work order.`);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const isDispatcher = user?.role === 'DISPATCHER' || user?.role === 'ADMIN';
  const isTechnician = user?.role === 'TECHNICIAN';

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Alert variant="error" message={error} />
        <Button variant="outline" onClick={() => navigate('/work-orders')}>
          Back to Work Orders
        </Button>
      </div>
    );
  }

  if (!workOrder) {
    return (
      <Alert variant="error" message="Work order not found." />
    );
  }

  const overdue = isOverdue(workOrder.slaDueDate);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
            Work Order #{workOrder.id}
          </h1>
          <StatusBadge status={workOrder.status} />
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2">
          {isTechnician && (workOrder.status === 'ASSIGNED' || workOrder.status === 'IN_PROGRESS') && (
            <Link to={`/work-orders/${workOrder.id}/update`}>
              <Button variant="primary">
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
                    d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"
                  />
                </svg>
                Add Update
              </Button>
            </Link>
          )}
          {isDispatcher && workOrder.status !== 'CLOSED' && (
            <>
              <Button
                variant="secondary"
                onClick={() => setAssignModalOpen(true)}
              >
                Assign
              </Button>
              {workOrder.status !== 'PAUSED' && (
                <Button variant="outline" onClick={handlePause} loading={actionLoading}>
                  Pause
                </Button>
              )}
              <Button
                variant="danger"
                onClick={() => setConfirmAction('close')}
              >
                Close
              </Button>
            </>
          )}
          {isDispatcher && workOrder.status === 'CLOSED' && (
            <Button
              variant="secondary"
              onClick={() => setConfirmAction('reopen')}
            >
              Reopen
            </Button>
          )}
        </div>
      </div>

      {/* Details Card */}
      <Card>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <dt className="text-sm font-medium text-secondary-500">Description</dt>
              <dd className="mt-1 text-sm text-secondary-900">{workOrder.description}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-secondary-500">Category</dt>
              <dd className="mt-1 text-sm text-secondary-900">{workOrder.category}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-secondary-500">Urgency</dt>
              <dd className="mt-1">
                <StatusBadge status={workOrder.urgency} />
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-secondary-500">Priority</dt>
              <dd className="mt-1 text-sm text-secondary-900">{workOrder.priority}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-secondary-500">Status</dt>
              <dd className="mt-1">
                <StatusBadge status={workOrder.status} />
              </dd>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <dt className="text-sm font-medium text-secondary-500">Assigned To</dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {workOrder.assignedTo !== null
                  ? `User #${workOrder.assignedTo}`
                  : 'Unassigned'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-secondary-500">Requester</dt>
              <dd className="mt-1 text-sm text-secondary-900">
                User #{workOrder.requesterId}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-secondary-500">SLA Due Date</dt>
              <dd className="mt-1 flex items-center gap-2 text-sm">
                <span className={overdue ? 'text-danger-600 font-semibold' : 'text-secondary-900'}>
                  {formatDateTime(workOrder.slaDueDate)}
                </span>
                {overdue && workOrder.status !== 'CLOSED' && (
                  <span className="inline-flex items-center rounded-full bg-danger-100 px-2 py-0.5 text-xs font-medium text-danger-800">
                    <svg
                      className="mr-1 h-3 w-3"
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
                        d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                      />
                    </svg>
                    OVERDUE
                  </span>
                )}
              </dd>
            </div>
            {slaStatus?.breached && (
              <div>
                <dt className="text-sm font-medium text-secondary-500">SLA Breach</dt>
                <dd className="mt-1 text-sm text-danger-600 font-medium">
                  {slaStatus.escalationReason ?? 'SLA breached'}
                  {slaStatus.escalatedAt && (
                    <span className="ml-2 text-secondary-500 font-normal">
                      — Escalated {formatDateTime(slaStatus.escalatedAt)}
                    </span>
                  )}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-sm font-medium text-secondary-500">Created</dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {formatDateTime(workOrder.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-secondary-500">Updated</dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {formatDateTime(workOrder.updatedAt)}
              </dd>
            </div>
            {workOrder.closedAt && (
              <div>
                <dt className="text-sm font-medium text-secondary-500">Closed</dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  {formatDateTime(workOrder.closedAt)}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-sm font-medium text-secondary-500">Version</dt>
              <dd className="mt-1 text-sm text-secondary-400">{workOrder.version}</dd>
            </div>
          </div>
        </div>
      </Card>

      {/* Update History Timeline */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">
          Update History
        </h2>
        {updates.length === 0 ? (
          <p className="text-sm text-secondary-500 italic">No updates yet.</p>
        ) : (
          <div className="relative space-y-0">
            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-secondary-200" aria-hidden="true" />
            {updates.map((upd, idx) => (
              <div key={upd.id} className="relative flex gap-4 pb-6 last:pb-0">
                {/* Timeline dot */}
                <div className="relative z-10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600 ring-4 ring-white">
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
                      d="M11.42 15.17l-5.384 5.384a2.025 2.025 0 01-2.862-2.862l5.384-5.384m2.862 2.862a2.025 2.025 0 002.862-2.862L18.18 8.41a2.025 2.025 0 00-2.862 0l-1.42 1.42m-3.475 3.475l3.475-3.475"
                    />
                  </svg>
                </div>

                {/* Content */}
                <div className="flex-1 rounded-lg border border-secondary-200 bg-secondary-50 p-4">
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
                    <p className="mb-2 text-sm text-secondary-700">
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
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Assign Modal */}
      <Modal
        isOpen={assignModalOpen}
        onClose={() => {
          setAssignModalOpen(false);
          setAssignTechId('');
        }}
        title="Assign Work Order"
        size="sm"
      >
        <div className="space-y-4">
          <FormField
            label="Technician ID"
            name="technicianId"
            type="number"
            value={assignTechId}
            onChange={(e) => setAssignTechId(e.target.value)}
            placeholder="Enter technician user ID"
            required
          />
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setAssignModalOpen(false);
                setAssignTechId('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAssign}
              loading={actionLoading}
              disabled={!assignTechId}
            >
              Assign
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Dialog for Close / Reopen */}
      <ConfirmDialog
        isOpen={confirmAction !== null}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
        title={confirmAction === 'close' ? 'Close Work Order' : 'Reopen Work Order'}
        message={
          confirmAction === 'close'
            ? 'Are you sure you want to close this work order? This action can be reversed by reopening.'
            : 'Are you sure you want to reopen this work order?'
        }
        confirmLabel={confirmAction === 'close' ? 'Close' : 'Reopen'}
        variant={confirmAction === 'close' ? 'danger' : 'primary'}
      />
    </div>
  );
};

export default WorkOrderDetailPage;
