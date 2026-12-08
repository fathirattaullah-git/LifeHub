import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { Note } from '../../../types/note';
import { formatDue } from '../lib/task-dates';
import styles from './NoteCard.module.css';

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
}

export function NoteCard({ note, onEdit, onDelete }: NoteCardProps) {
  return (
    <li className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>{note.title}</h2>
        <div className={styles.actions}>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Ubah catatan: ${note.title}`}
            onClick={() => onEdit(note)}
          >
            <Pencil size={16} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Hapus catatan: ${note.title}`}
            onClick={() => onDelete(note)}
          >
            <Trash2 size={16} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {note.content ? (
        <p className={styles.content}>{note.content}</p>
      ) : (
        <p className={styles.emptyContent}>Tidak ada isi catatan.</p>
      )}

      <p className={styles.meta}>
        Diperbarui:{' '}
        <time dateTime={note.updatedAt}>{formatDue(note.updatedAt)}</time>
      </p>
    </li>
  );
}
