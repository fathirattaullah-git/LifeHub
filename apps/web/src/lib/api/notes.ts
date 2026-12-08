import type {
  NoteInput,
  NoteListParams,
  NoteListResponse,
  NotePatch,
  NoteResponse,
} from '../../types/note';
import { apiRequest } from './client';

export function listNotes(params: NoteListParams) {
  const search = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
  const keyword = params.search?.trim();
  if (keyword) {
    search.set('search', keyword);
  }
  return apiRequest<NoteListResponse>(`/notes?${search.toString()}`);
}

export function createNote(body: NoteInput) {
  return apiRequest<NoteResponse>('/notes', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateNote(id: string, body: NotePatch) {
  return apiRequest<NoteResponse>(`/notes/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteNote(id: string) {
  return apiRequest<null>(`/notes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
