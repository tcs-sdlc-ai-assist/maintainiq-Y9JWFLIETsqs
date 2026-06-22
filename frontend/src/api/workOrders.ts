import type {
  WorkOrder,
  WorkOrderRequest,
  WorkOrderPatchRequest,
  WorkOrderUpdate,
  WorkOrderUpdateRequest,
  SlaStatus,
  PaginatedResponse,
} from '../types';
import apiClient from './client';

export async function getWorkOrders(
  page = 0,
  size = 20,
): Promise<PaginatedResponse<WorkOrder>> {
  const response = await apiClient.get<PaginatedResponse<WorkOrder>>(
    '/work-orders',
    { params: { page, size } },
  );
  return response.data;
}

export async function getWorkOrder(id: number): Promise<WorkOrder> {
  const response = await apiClient.get<WorkOrder>(`/work-orders/${id}`);
  return response.data;
}

export async function createWorkOrder(
  req: WorkOrderRequest,
): Promise<WorkOrder> {
  const response = await apiClient.post<WorkOrder>('/work-orders', req);
  return response.data;
}

export async function updateWorkOrder(
  id: number,
  patch: WorkOrderPatchRequest,
): Promise<WorkOrder> {
  const response = await apiClient.patch<WorkOrder>(
    `/work-orders/${id}`,
    patch,
  );
  return response.data;
}

export async function addWorkOrderUpdate(
  id: number,
  update: WorkOrderUpdateRequest,
): Promise<WorkOrderUpdate> {
  const response = await apiClient.post<WorkOrderUpdate>(
    `/work-orders/${id}/updates`,
    update,
  );
  return response.data;
}

export async function getSlaStatus(id: number): Promise<SlaStatus> {
  const response = await apiClient.get<SlaStatus>(
    `/work-orders/${id}/sla-status`,
  );
  return response.data;
}
