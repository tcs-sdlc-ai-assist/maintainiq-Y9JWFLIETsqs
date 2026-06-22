import type { LoginRequest, LoginResponse } from '../types';
import apiClient from './client';

export async function login(req: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/login', req);
  return response.data;
}
