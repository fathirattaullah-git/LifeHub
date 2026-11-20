import { apiRequest } from './client';

export interface HealthResponse {
  data: { status: string };
}

export function getHealth() {
  return apiRequest<HealthResponse>('/health');
}
