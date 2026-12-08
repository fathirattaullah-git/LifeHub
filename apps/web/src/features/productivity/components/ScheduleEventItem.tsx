import { Clock, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { ScheduleEvent } from '../../../types/schedule';
import { formatEventTimeRange } from '../lib/schedule-dates';
import styles from './ScheduleEventItem.module.css';

interface ScheduleEventItemProps {
  event: ScheduleEvent;
  timeZone: string;
  onEdit: (event: ScheduleEvent) => void;
  onDelete: (event: ScheduleEvent) => void;
}

export function ScheduleEventItem({
  event,
  timeZone,
  onEdit,
  onDelete,
}: ScheduleEventItemProps) {
  const timeRange = formatEventTimeRange(event.startAt, event.endAt, timeZone);

  return (
    <li className={styles.item}>
      <div className={styles.time}>
        <Clock size={15} aria-hidden="true" />
        <time dateTime={event.startAt}>{timeRange}</time>
      </div>

      <div className={styles.content}>
        <h3 className={styles.title}>{event.title}</h3>
        {event.description && (
          <p className={styles.description}>{event.description}</p>
        )}
      </div>

      <div className={styles.actions}>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Ubah agenda: ${event.title}`}
          onClick={() => onEdit(event)}
        >
          <Pencil size={16} aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Hapus agenda: ${event.title}`}
          onClick={() => onDelete(event)}
        >
          <Trash2 size={16} aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
