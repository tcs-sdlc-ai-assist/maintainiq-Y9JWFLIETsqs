import type { ReportExport } from '../types';
import apiClient from './client';

export async function getBacklogReport(): Promise<Record<string, unknown>> {
  const response = await apiClient.get<Record<string, unknown>>(
    '/reports/backlog',
  );
  return response.data;
}

export async function getCompletionTimeReport(): Promise<
  Record<string, unknown>
> {
  const response = await apiClient.get<Record<string, unknown>>(
    '/reports/completion-time',
  );
  return response.data;
}

export async function getRepeatAssetsReport(): Promise<
  Record<string, unknown>
> {
  const response = await apiClient.get<Record<string, unknown>>(
    '/reports/repeat-assets',
  );
  return response.data;
}

export async function getPartsCostReport(): Promise<Record<string, unknown>> {
  const response = await apiClient.get<Record<string, unknown>>(
    '/reports/parts-cost',
  );
  return response.data;
}

export async function getPMComplianceReport(): Promise<
  Record<string, unknown>
> {
  const response = await apiClient.get<Record<string, unknown>>(
    '/reports/pm-compliance',
  );
  return response.data;
}

export async function exportReport(
  type: string,
  format: string,
): Promise<ReportExport> {
  const response = await apiClient.post<ReportExport>('/reports/export', {
    reportType: type,
    format,
  });
  return response.data;
}
