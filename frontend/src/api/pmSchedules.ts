import type {
  PMSchedule,
  PMScheduleRequest,
  PaginatedResponse,
} from '../types';
import apiClient from './client';

export async function getPMSchedules(
  page = 0,
  size = 20,
): Promise<PaginatedResponse<PMSchedule>> {
  const response = await apiClient.get<PaginatedResponse<PMSchedule>>(
    '/pm-schedules',
    { params: { page, size } },
  );
  return response.data;
}

export async function getPMSchedule(id: number): Promise<PMSchedule> {
  const response = await apiClient.get<PMSchedule>(`/pm-schedules/${id}`);
  return response.data;
}

export async function createPMSchedule(
  req: PMScheduleRequest,
): Promise<PMSchedule> {
  const response = await apiClient.post<PMSchedule>('/pm-schedules', req);
  return response.data;
}

export async function updatePMSchedule(
  id: number,
  req: PMScheduleRequest,
): Promise<PMSchedule> {
  const response = await apiClient.put<PMSchedule>(
    `/pm-schedules/${id}`,
    req,
  );
  return response.data;
}
