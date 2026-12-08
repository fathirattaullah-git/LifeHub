import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createNote,
  deleteNote,
  listNotes,
  updateNote,
} from '../../../lib/api/notes';
import type { NoteInput, NoteListParams, NotePatch } from '../../../types/note';

const NOTES_KEY = ['notes'] as const;

export function useNotes(params: NoteListParams) {
  return useQuery({
    queryKey: [...NOTES_KEY, 'list', params],
    queryFn: () => listNotes(params),
    placeholderData: keepPreviousData,
  });
}

function useRefreshNotes() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: NOTES_KEY });
}

export function useCreateNote() {
  const refresh = useRefreshNotes();
  return useMutation({
    mutationFn: (body: NoteInput) => createNote(body),
    onSettled: refresh,
  });
}

export function useUpdateNote() {
  const refresh = useRefreshNotes();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: NotePatch }) =>
      updateNote(id, body),
    onSettled: refresh,
  });
}

export function useDeleteNote() {
  const refresh = useRefreshNotes();
  return useMutation({
    mutationFn: (id: string) => deleteNote(id),
    onSettled: refresh,
  });
}
