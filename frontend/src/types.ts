// ---------------------------------------------------------------------------
// Shared types – single source of truth for the MaintainIQ frontend
// ---------------------------------------------------------------------------

export type UserRole = 'ADMIN' | 'DISPATCHER' | 'TECHNICIAN' | 'REQUESTER';

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  enabled: boolean;
}

// ── Auth ───────────────────────────────────────────────────────────────────

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: UserRole;
  username: string;
}

// ── Assets ─────────────────────────────────────────────────────────────────

export interface Asset {
  id: number;
  name: string;
  serialNumber: string;
  locationId: number;
  locationName: string;
  warrantyDate: string;
  criticality: string;
  serviceIntervalDays: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface AssetRequest {
  name: string;
  serialNumber: string;
  locationId: number;
  warrantyDate: string;
  criticality: string;
  serviceIntervalDays: number;
}

// ── Locations ──────────────────────────────────────────────────────────────

export interface Location {
  id: number;
  name: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocationRequest {
  name: string;
  address: string;
}

// ── Work Orders ────────────────────────────────────────────────────────────

export type WorkOrderStatus =
  | 'OPEN'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'PAUSED'
  | 'CLOSED';

export interface WorkOrder {
  id: number;
  locationId: number;
  assetId: number;
  category: string;
  urgency: string;
  description: string;
  status: WorkOrderStatus;
  assignedTo: number | null;
  priority: string;
  requesterId: number;
  slaDueDate: string | null;
  closedAt: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkOrderRequest {
  locationId: number;
  assetId: number;
  category: string;
  urgency: string;
  description: string;
  priority: string;
}

export interface WorkOrderPatchRequest {
  status?: WorkOrderStatus;
  assignedTo?: number | null;
  priority?: string;
  description?: string;
}

export interface WorkOrderUpdate {
  id: number;
  workOrderId: number;
  laborTimeMinutes: number;
  partsUsed: string;
  workPerformed: string;
  photos: string[];
  completionNotes: string;
  draft: boolean;
  updatedBy: number;
  savedAt: string;
}

export interface WorkOrderUpdateRequest {
  laborTimeMinutes: number;
  partsUsed: string;
  workPerformed: string;
  photos: string[];
  completionNotes: string;
  draft: boolean;
}

// ── SLA ────────────────────────────────────────────────────────────────────

export interface SlaStatus {
  workOrderId: number;
  slaDueDate: string | null;
  breached: boolean;
  escalationReason: string | null;
  escalatedAt: string | null;
}

// ── PM Schedules ───────────────────────────────────────────────────────────

export interface PMSchedule {
  id: number;
  assetId: number;
  startDate: string;
  intervalDays: number;
  checklistId: number;
  nextDueDate: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface PMScheduleRequest {
  assetId: number;
  startDate: string;
  intervalDays: number;
  checklistId: number;
}

// ── Checklists ─────────────────────────────────────────────────────────────

export interface Checklist {
  id: number;
  name: string;
  items: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistRequest {
  name: string;
  items: string[];
}

// ── Reports & Exports ──────────────────────────────────────────────────────

export interface ReportExport {
  id: number;
  reportType: string;
  format: string;
  url: string;
  requestedBy: number;
  requestedAt: string;
}

// ── Import ─────────────────────────────────────────────────────────────────

export interface ImportJob {
  id: number;
  userId: number;
  status: string;
  startedAt: string;
  completedAt: string | null;
}

// ── Admin / Audit ──────────────────────────────────────────────────────────

export interface AdminAuditLog {
  id: number;
  userId: number;
  action: string;
  entity: string;
  entityId: number;
  timestamp: string;
  details: string;
}

// ── Error ──────────────────────────────────────────────────────────────────

export interface ApiError {
  status: number;
  message: string;
  timestamp: string;
  errors: Record<string, string>;
}

// ── Pagination (matches Spring Data Page<T>) ───────────────────────────────

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}
