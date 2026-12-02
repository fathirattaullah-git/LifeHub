const dueFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDue(iso: string): string {
  return dueFormatter.format(new Date(iso));
}

export type DueState = 'overdue' | 'today' | 'upcoming';

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getDueState(dueAt: string, now: Date = new Date()): DueState {
  const due = new Date(dueAt);
  if (due.getTime() < now.getTime()) {
    return 'overdue';
  }
  return isSameLocalDay(due, now) ? 'today' : 'upcoming';
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** ISO (UTC) menjadi nilai untuk <input type="datetime-local"> (waktu setempat). */
export function toDateTimeLocalValue(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Nilai <input type="datetime-local"> (waktu setempat) menjadi ISO (UTC). */
export function fromDateTimeLocalValue(value: string): string | null {
  if (value.trim() === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
