import type {
  Asset,
  AssetRequest,
  ImportJob,
  PaginatedResponse,
} from '../types';
import apiClient from './client';

export async function getAssets(
  page = 0,
  size = 20,
): Promise<PaginatedResponse<Asset>> {
  const response = await apiClient.get<PaginatedResponse<Asset>>('/assets', {
    params: { page, size },
  });
  return response.data;
}

export async function getAsset(id: number): Promise<Asset> {
  const response = await apiClient.get<Asset>(`/assets/${id}`);
  return response.data;
}

export async function createAsset(req: AssetRequest): Promise<Asset> {
  const response = await apiClient.post<Asset>('/assets', req);
  return response.data;
}

export async function updateAsset(
  id: number,
  req: AssetRequest,
): Promise<Asset> {
  const response = await apiClient.put<Asset>(`/assets/${id}`, req);
  return response.data;
}

export async function importAssets(file: File): Promise<ImportJob> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post<ImportJob>('/assets/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}
