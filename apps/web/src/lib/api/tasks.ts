import type {
  TaskInput,
  TaskListParams,
  TaskListResponse,
  TaskPatch,
  TaskResponse,
} from '../../types/task';
import { apiRequest } from './client';

export function listTasks(params: TaskListParams) {
  const search = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
    status: params.status,
    sortBy: params.sortBy,
    order: params.order,
  });
  return apiRequest<TaskListResponse>(`/tasks?${search.toString()}`);
}

export function createTask(body: TaskInput) {
  return apiRequest<TaskResponse>('/tasks', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateTask(id: string, body: TaskPatch) {
  return apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteTask(id: string) {
  return apiRequest<null>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
