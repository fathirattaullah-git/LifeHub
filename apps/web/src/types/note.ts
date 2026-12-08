import type { PageMeta } from './pagination';

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteListResponse {
  data: Note[];
  meta: PageMeta;
}

export interface NoteResponse {
  data: Note;
}

export interface NoteListParams {
  page: number;
  limit: number;
  search?: string;
}

export interface NoteInput {
  title: string;
  content: string;
}

export type NotePatch = Partial<NoteInput>;
