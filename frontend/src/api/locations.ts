import type { Location, LocationRequest, PaginatedResponse } from '../types';
import apiClient from './client';

export async function getLocations(
  page = 0,
  size = 20,
): Promise<PaginatedResponse<Location>> {
  const response = await apiClient.get<PaginatedResponse<Location>>(
    '/locations',
    { params: { page, size } },
  );
  return response.data;
}

export async function getLocation(id: number): Promise<Location> {
  const response = await apiClient.get<Location>(`/locations/${id}`);
  return response.data;
}

export async function createLocation(req: LocationRequest): Promise<Location> {
  const response = await apiClient.post<Location>('/locations', req);
  return response.data;
}

export async function updateLocation(
  id: number,
  req: LocationRequest,
): Promise<Location> {
  const response = await apiClient.put<Location>(`/locations/${id}`, req);
  return response.data;
}
