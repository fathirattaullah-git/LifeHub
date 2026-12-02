export interface Task {
  id: string;
  title: string;
  description: string | null;
  dueAt: string | null;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TaskListResponse {
  data: Task[];
  meta: PageMeta;
}

export interface TaskResponse {
  data: Task;
}

export type TaskStatusFilter = 'all' | 'active' | 'completed';
export type TaskSortField = 'createdAt' | 'dueAt';
export type SortOrder = 'asc' | 'desc';

export interface TaskListParams {
  page: number;
  limit: number;
  status: TaskStatusFilter;
  sortBy: TaskSortField;
  order: SortOrder;
}

export interface TaskInput {
  title: string;
  description: string | null;
  dueAt: string | null;
}

export interface TaskPatch extends Partial<TaskInput> {
  isCompleted?: boolean;
}
