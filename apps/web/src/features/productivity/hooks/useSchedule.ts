import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createScheduleEvent,
  deleteScheduleEvent,
  listScheduleEvents,
  updateScheduleEvent,
} from '../../../lib/api/schedule';
import type {
  ScheduleEventInput,
  ScheduleEventPatch,
  ScheduleListParams,
} from '../../../types/schedule';

const SCHEDULE_KEY = ['schedule'] as const;

export function useScheduleEvents(params: ScheduleListParams) {
  return useQuery({
    queryKey: [...SCHEDULE_KEY, 'list', params],
    queryFn: () => listScheduleEvents(params),
    placeholderData: keepPreviousData,
  });
}

function useRefreshSchedule() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: SCHEDULE_KEY });
}

export function useCreateScheduleEvent() {
  const refresh = useRefreshSchedule();
  return useMutation({
    mutationFn: (body: ScheduleEventInput) => createScheduleEvent(body),
    onSettled: refresh,
  });
}

export function useUpdateScheduleEvent() {
  const refresh = useRefreshSchedule();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ScheduleEventPatch }) =>
      updateScheduleEvent(id, body),
    onSettled: refresh,
  });
}

export function useDeleteScheduleEvent() {
  const refresh = useRefreshSchedule();
  return useMutation({
    mutationFn: (id: string) => deleteScheduleEvent(id),
    onSettled: refresh,
  });
}
