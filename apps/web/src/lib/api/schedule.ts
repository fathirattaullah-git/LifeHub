import type {
  ScheduleEventInput,
  ScheduleEventPatch,
  ScheduleListParams,
  ScheduleListResponse,
  ScheduleResponse,
} from '../../types/schedule';
import { apiRequest } from './client';

export function listScheduleEvents(params: ScheduleListParams) {
  const search = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
  if (params.from) search.set('from', params.from);
  if (params.to) search.set('to', params.to);
  return apiRequest<ScheduleListResponse>(`/schedule?${search.toString()}`);
}

export function createScheduleEvent(body: ScheduleEventInput) {
  return apiRequest<ScheduleResponse>('/schedule', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateScheduleEvent(id: string, body: ScheduleEventPatch) {
  return apiRequest<ScheduleResponse>(`/schedule/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteScheduleEvent(id: string) {
  return apiRequest<null>(`/schedule/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
