import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Pagination } from '../../../components/ui/Pagination';
import { Skeleton } from '../../../components/ui/Skeleton';
import { getErrorMessage } from '../../../lib/api/error-message';
import type { Note } from '../../../types/note';
import { DeleteNoteDialog } from '../components/DeleteNoteDialog';
import { NoteCard } from '../components/NoteCard';
import { NoteFormDialog } from '../components/NoteFormDialog';
import { useNotes } from '../hooks/useNotes';
import styles from './NotesPage.module.css';

const PAGE_SIZE = 12;

type DialogState =
  | { type: 'none' }
  | { type: 'create' }
  | { type: 'edit'; note: Note }
  | { type: 'delete'; note: Note };

function NoteListSkeleton() {
  return (
    <div role="status" className={styles.grid}>
      <span className="visually-hidden">Memuat catatan...</span>
      {[0, 1, 2].map((index) => (
        <Card key={index}>
          <div className={styles.skeletonCard}>
            <Skeleton width="60%" height={20} />
            <Skeleton height={14} />
            <Skeleton width="80%" height={14} />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function NotesPage() {
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<DialogState>({ type: 'none' });

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === searchQuery) return;
    const timer = window.setTimeout(() => {
      setSearchQuery(trimmed);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, searchQuery]);

  const query = useNotes({ page, limit: PAGE_SIZE, search: searchQuery });
  const notes = query.data?.data ?? [];
  const meta = query.data?.meta;

  function closeDialog() {
    setDialog({ type: 'none' });
  }

  function handleResetSearch() {
    setSearchInput('');
    setSearchQuery('');
    setPage(1);
  }

  function handleDeleted() {
    closeDialog();
    if (notes.length === 1 && page > 1) {
      setPage(page - 1);
    }
  }

  return (
    <>
      <PageHeader
        title="Catatan"
        description="Simpan dan cari catatan pribadi."
        actions={
          <Button onClick={() => setDialog({ type: 'create' })}>
            <Plus size={18} aria-hidden="true" />
            Tambah catatan
          </Button>
        }
      />

      <form
        className={styles.toolbar}
        onSubmit={(event) => {
          event.preventDefault();
          setSearchQuery(searchInput.trim());
          setPage(1);
        }}
      >
        <div className={styles.searchField}>
          <Input
            label="Cari catatan"
            type="search"
            placeholder="Cari judul atau isi catatan..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        {searchInput !== '' && (
          <Button variant="secondary" onClick={handleResetSearch}>
            Bersihkan
          </Button>
        )}
      </form>

      {query.isPending && <NoteListSkeleton />}

      {query.isError && (
        <div className={styles.stateBox}>
          <InlineAlert variant="error">
            {getErrorMessage(query.error)}
          </InlineAlert>
          <Button
            variant="secondary"
            isLoading={query.isFetching}
            onClick={() => {
              void query.refetch();
            }}
          >
            Coba lagi
          </Button>
        </div>
      )}

      {query.data && notes.length === 0 && (
        <Card>
          <EmptyState
            title={
              searchQuery ? 'Catatan tidak ditemukan' : 'Belum ada catatan'
            }
            description={
              searchQuery
                ? `Tidak ada catatan yang cocok dengan "${searchQuery}".`
                : 'Buat catatan pertamamu untuk menyimpan ide dan informasi penting.'
            }
            action={
              searchQuery ? (
                <Button variant="secondary" onClick={handleResetSearch}>
                  Reset pencarian
                </Button>
              ) : (
                <Button onClick={() => setDialog({ type: 'create' })}>
                  Tambah catatan
                </Button>
              )
            }
          />
        </Card>
      )}

      {notes.length > 0 && (
        <>
          <ul className={styles.grid} aria-busy={query.isFetching}>
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onEdit={(item) => setDialog({ type: 'edit', note: item })}
                onDelete={(item) => setDialog({ type: 'delete', note: item })}
              />
            ))}
          </ul>

          {meta && (
            <div className={styles.footer}>
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                disabled={query.isFetching}
                onChange={setPage}
              />
              <span className={styles.total}>{meta.total} catatan</span>
            </div>
          )}
        </>
      )}

      {dialog.type === 'create' && (
        <NoteFormDialog note={null} onClose={closeDialog} />
      )}
      {dialog.type === 'edit' && (
        <NoteFormDialog
          key={dialog.note.id}
          note={dialog.note}
          onClose={closeDialog}
        />
      )}
      {dialog.type === 'delete' && (
        <DeleteNoteDialog
          note={dialog.note}
          onClose={closeDialog}
          onDeleted={handleDeleted}
        />
      )}
    </>
  );
}
