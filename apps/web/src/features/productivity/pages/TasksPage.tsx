import { Plus } from 'lucide-react';
import { useState } from 'react';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { useToast } from '../../../components/feedback/useToast';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Pagination } from '../../../components/ui/Pagination';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { Select } from '../../../components/ui/Select';
import { Skeleton } from '../../../components/ui/Skeleton';
import { getErrorMessage } from '../../../lib/api/error-message';
import type {
  SortOrder,
  Task,
  TaskSortField,
  TaskStatusFilter,
} from '../../../types/task';
import { DeleteTaskDialog } from '../components/DeleteTaskDialog';
import { TaskFormDialog } from '../components/TaskFormDialog';
import { TaskItem } from '../components/TaskItem';
import { useTasks, useUpdateTask } from '../hooks/useTasks';
import styles from './TasksPage.module.css';

const PAGE_SIZE = 10;

type SortKey = 'createdAt:desc' | 'createdAt:asc' | 'dueAt:asc' | 'dueAt:desc';

const SORTS: Record<
  SortKey,
  { label: string; sortBy: TaskSortField; order: SortOrder }
> = {
  'createdAt:desc': {
    label: 'Terbaru dibuat',
    sortBy: 'createdAt',
    order: 'desc',
  },
  'createdAt:asc': {
    label: 'Terlama dibuat',
    sortBy: 'createdAt',
    order: 'asc',
  },
  'dueAt:asc': { label: 'Tenggat terdekat', sortBy: 'dueAt', order: 'asc' },
  'dueAt:desc': { label: 'Tenggat terjauh', sortBy: 'dueAt', order: 'desc' },
};

const SORT_OPTIONS = (Object.keys(SORTS) as SortKey[]).map((key) => ({
  value: key,
  label: SORTS[key].label,
}));

const FILTER_OPTIONS: { value: TaskStatusFilter; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'active', label: 'Aktif' },
  { value: 'completed', label: 'Selesai' },
];

const EMPTY_TEXT: Record<
  TaskStatusFilter,
  { title: string; description: string }
> = {
  all: {
    title: 'Belum ada tugas',
    description: 'Tambahkan tugas pertamamu untuk mulai mengatur harimu.',
  },
  active: {
    title: 'Tidak ada tugas aktif',
    description: 'Semua tugas sudah selesai, atau kamu belum menambah tugas.',
  },
  completed: {
    title: 'Belum ada tugas selesai',
    description: 'Tugas yang sudah kamu centang akan muncul di sini.',
  },
};

type DialogState =
  | { type: 'none' }
  | { type: 'create' }
  | { type: 'edit'; task: Task }
  | { type: 'delete'; task: Task };

function isSortKey(value: string): value is SortKey {
  return Object.prototype.hasOwnProperty.call(SORTS, value);
}

function TaskListSkeleton() {
  return (
    <div role="status" className={styles.skeletonList}>
      <span className="visually-hidden">Memuat tugas...</span>
      {[0, 1, 2].map((index) => (
        <Card key={index}>
          <div className={styles.skeletonCard}>
            <Skeleton width="50%" height={20} />
            <Skeleton height={14} />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function TasksPage() {
  const { showToast } = useToast();
  const toggleMutation = useUpdateTask();
  const [status, setStatus] = useState<TaskStatusFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('createdAt:desc');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<DialogState>({ type: 'none' });

  const { sortBy, order } = SORTS[sortKey];
  const query = useTasks({ page, limit: PAGE_SIZE, status, sortBy, order });
  const tasks = query.data?.data ?? [];
  const meta = query.data?.meta;

  function handleStatusChange(next: TaskStatusFilter) {
    setStatus(next);
    setPage(1);
  }

  function closeDialog() {
    setDialog({ type: 'none' });
  }

  async function handleToggle(task: Task) {
    try {
      await toggleMutation.mutateAsync({
        id: task.id,
        body: { isCompleted: !task.isCompleted },
      });
      showToast({
        message: task.isCompleted
          ? 'Tugas ditandai belum selesai'
          : 'Tugas ditandai selesai',
      });
    } catch (error) {
      showToast({ message: getErrorMessage(error), variant: 'error' });
    }
  }

  function handleDeleted() {
    closeDialog();
    // Menghapus satu-satunya tugas di halaman terakhir: mundur satu halaman.
    if (tasks.length === 1 && page > 1) {
      setPage(page - 1);
    }
  }

  const emptyText = EMPTY_TEXT[status];

  return (
    <>
      <PageHeader
        title="Tugas"
        description="Kelola to-do list harianmu."
        actions={
          <Button onClick={() => setDialog({ type: 'create' })}>
            <Plus size={18} aria-hidden="true" />
            Tambah tugas
          </Button>
        }
      />

      <div className={styles.toolbar}>
        <SegmentedControl
          legend="Tampilkan"
          options={FILTER_OPTIONS}
          value={status}
          onChange={handleStatusChange}
        />
        <div className={styles.sort}>
          <Select
            label="Urutkan"
            options={SORT_OPTIONS}
            value={sortKey}
            onChange={(event) => {
              if (isSortKey(event.target.value)) {
                setSortKey(event.target.value);
                setPage(1);
              }
            }}
          />
        </div>
      </div>

      {query.isPending && <TaskListSkeleton />}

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

      {query.data && tasks.length === 0 && (
        <Card>
          <EmptyState
            title={emptyText.title}
            description={emptyText.description}
            action={
              status === 'all' ? (
                <Button onClick={() => setDialog({ type: 'create' })}>
                  Tambah tugas
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => handleStatusChange('all')}
                >
                  Tampilkan semua
                </Button>
              )
            }
          />
        </Card>
      )}

      {tasks.length > 0 && (
        <>
          <ul className={styles.list} aria-busy={query.isFetching}>
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                isToggling={
                  toggleMutation.isPending &&
                  toggleMutation.variables.id === task.id
                }
                onToggle={(item) => {
                  void handleToggle(item);
                }}
                onEdit={(item) => setDialog({ type: 'edit', task: item })}
                onDelete={(item) => setDialog({ type: 'delete', task: item })}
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
              <span className={styles.total}>{meta.total} tugas</span>
            </div>
          )}
        </>
      )}

      {dialog.type === 'create' && (
        <TaskFormDialog task={null} onClose={closeDialog} />
      )}
      {dialog.type === 'edit' && (
        <TaskFormDialog
          key={dialog.task.id}
          task={dialog.task}
          onClose={closeDialog}
        />
      )}
      {dialog.type === 'delete' && (
        <DeleteTaskDialog
          task={dialog.task}
          onClose={closeDialog}
          onDeleted={handleDeleted}
        />
      )}
    </>
  );
}
