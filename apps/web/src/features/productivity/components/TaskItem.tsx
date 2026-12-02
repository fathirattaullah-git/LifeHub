import { Pencil, Trash2 } from 'lucide-react';
import { useId } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import type { Task } from '../../../types/task';
import { formatDue, getDueState } from '../lib/task-dates';
import styles from './TaskItem.module.css';

interface TaskItemProps {
  task: Task;
  isToggling: boolean;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskItem({
  task,
  isToggling,
  onToggle,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const checkboxId = useId();
  const dueState =
    task.dueAt && !task.isCompleted ? getDueState(task.dueAt) : null;

  return (
    <li
      className={`${styles.item} ${task.isCompleted ? styles.completed : ''}`}
    >
      <input
        id={checkboxId}
        type="checkbox"
        className={styles.checkbox}
        checked={task.isCompleted}
        disabled={isToggling}
        onChange={() => onToggle(task)}
      />

      <div className={styles.content}>
        <label htmlFor={checkboxId} className={styles.title}>
          {task.title}
        </label>
        {task.description && (
          <p className={styles.description}>{task.description}</p>
        )}
        {(task.dueAt || task.isCompleted) && (
          <p className={styles.meta}>
            {task.dueAt && (
              <span>
                Tenggat:{' '}
                <time dateTime={task.dueAt}>{formatDue(task.dueAt)}</time>
              </span>
            )}
            {dueState === 'overdue' && (
              <Badge variant="danger">Terlambat</Badge>
            )}
            {dueState === 'today' && <Badge variant="warning">Hari ini</Badge>}
            {task.isCompleted && <Badge variant="success">Selesai</Badge>}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Ubah tugas: ${task.title}`}
          onClick={() => onEdit(task)}
        >
          <Pencil size={16} aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Hapus tugas: ${task.title}`}
          onClick={() => onDelete(task)}
        >
          <Trash2 size={16} aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
