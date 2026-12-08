import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Pagination } from '../../../components/ui/Pagination';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { Skeleton } from '../../../components/ui/Skeleton';
import { getErrorMessage } from '../../../lib/api/error-message';
import type { ScheduleEvent } from '../../../types/schedule';
import { useAuth } from '../../auth/useAuth';
import { DeleteScheduleDialog } from '../components/DeleteScheduleDialog';
import { ScheduleEventItem } from '../components/ScheduleEventItem';
import { ScheduleFormDialog } from '../components/ScheduleFormDialog';
import { useScheduleEvents } from '../hooks/useSchedule';
import {
  formatDateHeading,
  getDateKey,
  getDayRangeUtc,
  getTodayDateKey,
  resolveTimeZone,
} from '../lib/schedule-dates';
import styles from './SchedulePage.module.css';

const PAGE_SIZE = 20;

type FilterMode = 'all' | 'date';

const MODE_OPTIONS: { value: FilterMode; label: string }[] = [
  { value: 'all', label: 'Semua agenda' },
  { value: 'date', label: 'Berdasarkan tanggal' },
];

type DialogState =
  | { type: 'none' }
  | { type: 'create' }
  | { type: 'edit'; event: ScheduleEvent }
  | { type: 'delete'; event: ScheduleEvent };

function ScheduleListSkeleton() {
  return (
    <div role="status" className={styles.skeletonList}>
      <span className="visually-hidden">Memuat agenda...</span>
      {[0, 1, 2].map((index) => (
        <Card key={index}>
          <div className={styles.skeletonCard}>
            <Skeleton width="45%" height={20} />
            <Skeleton height={14} />
          </div>
        </Card>
      ))}
    </div>
  );
}

function groupByDate(events: ScheduleEvent[], timeZone: string) {
  const map = new Map<string, ScheduleEvent[]>();
  for (const event of events) {
    const key = getDateKey(event.startAt, timeZone) || 'unknown';
    const existing = map.get(key);
    if (existing) {
      existing.push(event);
    } else {
      map.set(key, [event]);
    }
  }
  return Array.from(map.entries()).map(([dateKey, items]) => ({
    dateKey,
    heading: formatDateHeading(dateKey, timeZone),
    items,
  }));
}

export function SchedulePage() {
  const { user } = useAuth();
  const timeZone = resolveTimeZone(user?.timezone);
  const todayKey = useMemo(() => getTodayDateKey(timeZone), [timeZone]);

  const [mode, setMode] = useState<FilterMode>('all');
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<DialogState>({ type: 'none' });

  const dayRange = useMemo(
    () => (mode === 'date' ? getDayRangeUtc(selectedDate, timeZone) : null),
    [mode, selectedDate, timeZone],
  );

  const query = useScheduleEvents({
    page,
    limit: PAGE_SIZE,
    from: dayRange?.from,
    to: dayRange?.to,
  });

  const events = useMemo(() => query.data?.data ?? [], [query.data]);
  const meta = query.data?.meta;
  const groups = useMemo(
    () => groupByDate(events, timeZone),
    [events, timeZone],
  );

  function closeDialog() {
    setDialog({ type: 'none' });
  }

  function handleModeChange(next: FilterMode) {
    setMode(next);
    setPage(1);
  }

  function handleDeleted() {
    closeDialog();
    if (events.length === 1 && page > 1) {
      setPage(page - 1);
    }
  }

  return (
    <>
      <PageHeader
        title="Jadwal"
        description="Atur agenda berdasarkan tanggal."
        actions={
          <Button onClick={() => setDialog({ type: 'create' })}>
            <Plus size={18} aria-hidden="true" />
            Tambah agenda
          </Button>
        }
      />

      <div className={styles.toolbar}>
        <div className={styles.dateFilter}>
          <SegmentedControl
            legend="Tampilan agenda"
            options={MODE_OPTIONS}
            value={mode}
            onChange={handleModeChange}
          />
          {mode === 'date' && (
            <>
              <Input
                label="Tanggal"
                type="date"
                value={selectedDate}
                onChange={(event) => {
                  setSelectedDate(event.target.value);
                  setPage(1);
                }}
              />
              <Button
                variant="secondary"
                onClick={() => {
                  setSelectedDate(todayKey);
                  setPage(1);
                }}
              >
                Hari ini
              </Button>
            </>
          )}
        </div>
        <span className={styles.timezoneNote}>Zona waktu: {timeZone}</span>
      </div>

      {query.isPending && <ScheduleListSkeleton />}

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

      {query.data && events.length === 0 && (
        <Card>
          <EmptyState
            title={
              mode === 'date'
                ? 'Tidak ada agenda pada tanggal ini'
                : 'Belum ada agenda'
            }
            description={
              mode === 'date'
                ? 'Tambahkan agenda baru atau lihat semua agenda yang tersimpan.'
                : 'Tambahkan agenda pertamamu untuk mengatur jadwal kegiatanmu.'
            }
            action={
              mode === 'date' ? (
                <Button
                  variant="secondary"
                  onClick={() => handleModeChange('all')}
                >
                  Tampilkan semua
                </Button>
              ) : (
                <Button onClick={() => setDialog({ type: 'create' })}>
                  Tambah agenda
                </Button>
              )
            }
          />
        </Card>
      )}

      {events.length > 0 && (
        <>
          <div className={styles.groups} aria-busy={query.isFetching}>
            {groups.map((group) => (
              <section key={group.dateKey}>
                <h2 className={styles.groupHeading}>{group.heading}</h2>
                <ul className={styles.list}>
                  {group.items.map((event) => (
                    <ScheduleEventItem
                      key={event.id}
                      event={event}
                      timeZone={timeZone}
                      onEdit={(item) =>
                        setDialog({ type: 'edit', event: item })
                      }
                      onDelete={(item) =>
                        setDialog({ type: 'delete', event: item })
                      }
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {meta && (
            <div className={styles.footer}>
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                disabled={query.isFetching}
                onChange={setPage}
              />
              <span className={styles.total}>{meta.total} agenda</span>
            </div>
          )}
        </>
      )}

      {dialog.type === 'create' && (
        <ScheduleFormDialog
          event={null}
          timeZone={timeZone}
          defaultDateKey={mode === 'date' ? selectedDate : todayKey}
          onClose={closeDialog}
        />
      )}
      {dialog.type === 'edit' && (
        <ScheduleFormDialog
          key={dialog.event.id}
          event={dialog.event}
          timeZone={timeZone}
          onClose={closeDialog}
        />
      )}
      {dialog.type === 'delete' && (
        <DeleteScheduleDialog
          event={dialog.event}
          onClose={closeDialog}
          onDeleted={handleDeleted}
        />
      )}
    </>
  );
}
