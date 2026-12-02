import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
} from '../../../lib/api/tasks';
import type { TaskInput, TaskListParams, TaskPatch } from '../../../types/task';

const TASKS_KEY = ['tasks'] as const;

export function useTasks(params: TaskListParams) {
  return useQuery({
    queryKey: [...TASKS_KEY, 'list', params],
    queryFn: () => listTasks(params),
    placeholderData: keepPreviousData,
  });
}

// Setelah mutasi (berhasil maupun gagal), daftar diambil ulang dari server
// supaya tampilan selalu sama dengan data sebenarnya.
function useRefreshTasks() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: TASKS_KEY });
}

export function useCreateTask() {
  const refresh = useRefreshTasks();
  return useMutation({
    mutationFn: (body: TaskInput) => createTask(body),
    onSettled: refresh,
  });
}

export function useUpdateTask() {
  const refresh = useRefreshTasks();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: TaskPatch }) =>
      updateTask(id, body),
    onSettled: refresh,
  });
}

export function useDeleteTask() {
  const refresh = useRefreshTasks();
  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSettled: refresh,
  });
}
