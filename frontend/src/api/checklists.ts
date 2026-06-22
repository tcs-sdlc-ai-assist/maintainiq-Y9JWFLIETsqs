import type {
  Checklist,
  ChecklistRequest,
  PaginatedResponse,
} from '../types';
import apiClient from './client';

export async function getChecklists(
  page = 0,
  size = 20,
): Promise<PaginatedResponse<Checklist>> {
  const response = await apiClient.get<PaginatedResponse<Checklist>>(
    '/checklists',
    { params: { page, size } },
  );
  return response.data;
}

export async function getChecklist(id: number): Promise<Checklist> {
  const response = await apiClient.get<Checklist>(`/checklists/${id}`);
  return response.data;
}

export async function createChecklist(
  req: ChecklistRequest,
): Promise<Checklist> {
  const response = await apiClient.post<Checklist>('/checklists', req);
  return response.data;
}

export async function updateChecklist(
  id: number,
  req: ChecklistRequest,
): Promise<Checklist> {
  const response = await apiClient.put<Checklist>(`/checklists/${id}`, req);
  return response.data;
}
