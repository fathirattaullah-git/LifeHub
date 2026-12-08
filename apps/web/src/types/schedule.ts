import type { PageMeta } from './pagination';

export interface ScheduleEvent {
  id: string;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleListResponse {
  data: ScheduleEvent[];
  meta: PageMeta;
}

export interface ScheduleResponse {
  data: ScheduleEvent;
}

export interface ScheduleListParams {
  page: number;
  limit: number;
  from?: string;
  to?: string;
}

export interface ScheduleEventInput {
  title: string;
  description: string | null;
  startAt: string;
  endAt: string | null;
}

export type ScheduleEventPatch = Partial<ScheduleEventInput>;
