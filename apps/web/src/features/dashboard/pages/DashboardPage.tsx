import {
  Calculator,
  CalendarDays,
  ListChecks,
  QrCode,
  Scale,
  Settings,
  StickyNote,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { LinkCard } from '../../../components/ui/LinkCard';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import { getErrorMessage } from '../../../lib/api/error-message';
import { useAuth } from '../../auth/useAuth';
import { useFinanceSummary } from '../../finance/hooks/useFinance';
import { formatIdrDecimal } from '../../finance/lib/currency';
import { useNotes } from '../../productivity/hooks/useNotes';
import { useScheduleEvents } from '../../productivity/hooks/useSchedule';
import { useTasks } from '../../productivity/hooks/useTasks';
import {
  formatDateHeading,
  formatEventTimeRange,
  getDateKey,
  resolveTimeZone,
} from '../../productivity/lib/schedule-dates';
import { formatDue } from '../../productivity/lib/task-dates';
import { ServerStatusCard } from '../components/ServerStatusCard';
import styles from './DashboardPage.module.css';

const shortcuts = [
  {
    to: '/tools',
    icon: Wrench,
    title: 'Tools Center',
    description: 'Kalkulator, konverter satuan, dan QR Code.',
    keywords: 'tools alat kalkulator konverter qr',
  },
  {
    to: '/tools/calculator',
    icon: Calculator,
    title: 'Kalkulator',
    description: 'Hitung operasi matematika dasar dengan cepat.',
    keywords: 'kalkulator hitung tambah kurang kali bagi',
  },
  {
    to: '/tools/converter',
    icon: Scale,
    title: 'Konverter Satuan',
    description: 'Konversi panjang, massa, suhu, dan volume.',
    keywords: 'konverter satuan meter gram celcius liter',
  },
  {
    to: '/tools/qr-generator',
    icon: QrCode,
    title: 'QR Generator',
    description: 'Buat dan unduh gambar QR dari teks atau URL.',
    keywords: 'qr code generator url link png',
  },
  {
    to: '/productivity/tasks',
    icon: ListChecks,
    title: 'Tugas',
    description: 'Kelola to-do list harianmu.',
    keywords: 'tugas todo checklist produktivitas',
  },
  {
    to: '/productivity/notes',
    icon: StickyNote,
    title: 'Catatan',
    description: 'Simpan dan cari catatan pribadi.',
    keywords: 'catatan notes tulis dokumen',
  },
  {
    to: '/productivity/schedule',
    icon: CalendarDays,
    title: 'Jadwal',
    description: 'Atur agenda berdasarkan tanggal.',
    keywords: 'jadwal agenda kalender waktu',
  },
  {
    to: '/finance',
    icon: Wallet,
    title: 'Keuangan',
    description: 'Catat pemasukan dan pengeluaran.',
    keywords: 'keuangan finance uang saldo pemasukan pengeluaran',
  },
  {
    to: '/settings/profile',
    icon: Settings,
    title: 'Pengaturan Profil',
    description: 'Lihat dan ubah nama tampilan akun.',
    keywords: 'pengaturan profil akun nama',
  },
];

export function DashboardPage() {
  const { user } = useAuth();
  const name = user?.displayName ?? user?.email ?? 'Pengguna';
  const timeZone = resolveTimeZone(user?.timezone);
  const [featureQuery, setFeatureQuery] = useState('');

  const filteredShortcuts = useMemo(() => {
    const keyword = featureQuery.trim().toLowerCase();
    if (!keyword) return shortcuts.slice(0, 5);
    return shortcuts.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword) ||
        item.keywords.includes(keyword),
    );
  }, [featureQuery]);

  const tasksQuery = useTasks({
    page: 1,
    limit: 3,
    status: 'active',
    sortBy: 'dueAt',
    order: 'asc',
  });
  const notesQuery = useNotes({ page: 1, limit: 3 });
  const [nowIso] = useState(() => new Date().toISOString());
  const scheduleQuery = useScheduleEvents({ page: 1, limit: 3, from: nowIso });
  const financeQuery = useFinanceSummary({ type: 'all' });

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Halo, ${name}. Akses cepat ke semua modul LifeHub.`}
      />

      <section aria-labelledby="akses-cepat">
        <h2 id="akses-cepat" className="section-title">
          Akses cepat
        </h2>
        <div className={styles.searchRow}>
          <Input
            label="Cari fitur"
            type="search"
            placeholder="Cari kalkulator, tugas, catatan, keuangan..."
            value={featureQuery}
            onChange={(event) => setFeatureQuery(event.target.value)}
          />
        </div>
        {filteredShortcuts.length === 0 ? (
          <Card>
            <p className={styles.emptyShortcuts}>
              Tidak ada fitur yang cocok dengan &ldquo;{featureQuery}&rdquo;.
            </p>
          </Card>
        ) : (
          <div className="card-grid">
            {filteredShortcuts.map((item) => (
              <LinkCard
                key={item.to}
                to={item.to}
                icon={item.icon}
                title={item.title}
                description={item.description}
              />
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="ringkasan-aktivitas">
        <h2 id="ringkasan-aktivitas" className="section-title">
          Ringkasan dan aktivitas terbaru
        </h2>
        <div className={styles.summaryGrid}>
          <Card>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Tugas aktif</h3>
              <Link to="/productivity/tasks" className={styles.cardLink}>
                Lihat semua
              </Link>
            </div>
            {tasksQuery.isPending && (
              <div className={styles.skeletonGroup} role="status">
                <span className="visually-hidden">
                  Memuat ringkasan tugas...
                </span>
                <Skeleton height={16} />
                <Skeleton width="80%" height={16} />
              </div>
            )}
            {tasksQuery.isError && (
              <div className={styles.errorBox}>
                <InlineAlert variant="error">
                  {getErrorMessage(tasksQuery.error)}
                </InlineAlert>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    void tasksQuery.refetch();
                  }}
                >
                  Coba lagi
                </Button>
              </div>
            )}
            {tasksQuery.data && tasksQuery.data.data.length === 0 && (
              <p className={styles.mutedText}>
                Tidak ada tugas aktif saat ini.
              </p>
            )}
            {tasksQuery.data && tasksQuery.data.data.length > 0 && (
              <ul className={styles.list}>
                {tasksQuery.data.data.map((task) => (
                  <li key={task.id} className={styles.listItem}>
                    <span className={styles.itemTitle}>{task.title}</span>
                    {task.dueAt && (
                      <span className={styles.itemMeta}>
                        {formatDue(task.dueAt)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Ringkasan keuangan</h3>
              <Link to="/finance" className={styles.cardLink}>
                Kelola
              </Link>
            </div>
            {financeQuery.isPending && (
              <div className={styles.skeletonGroup} role="status">
                <span className="visually-hidden">
                  Memuat ringkasan keuangan...
                </span>
                <Skeleton width="60%" height={24} />
                <Skeleton height={16} />
              </div>
            )}
            {financeQuery.isError && (
              <div className={styles.errorBox}>
                <InlineAlert variant="error">
                  {getErrorMessage(financeQuery.error)}
                </InlineAlert>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    void financeQuery.refetch();
                  }}
                >
                  Coba lagi
                </Button>
              </div>
            )}
            {financeQuery.data && (
              <>
                <p className={styles.balanceValue}>
                  {formatIdrDecimal(financeQuery.data.data.balance)}
                </p>
                <div className={styles.financeStats}>
                  <div className={styles.statRow}>
                    <span className={styles.mutedText}>Pemasukan</span>
                    <span className={styles.incomeText}>
                      {formatIdrDecimal(financeQuery.data.data.totalIncome)}
                    </span>
                  </div>
                  <div className={styles.statRow}>
                    <span className={styles.mutedText}>Pengeluaran</span>
                    <span className={styles.expenseText}>
                      {formatIdrDecimal(financeQuery.data.data.totalExpense)}
                    </span>
                  </div>
                </div>
              </>
            )}
          </Card>

          <Card>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Agenda mendatang</h3>
              <Link to="/productivity/schedule" className={styles.cardLink}>
                Lihat jadwal
              </Link>
            </div>
            {scheduleQuery.isPending && (
              <div className={styles.skeletonGroup} role="status">
                <span className="visually-hidden">
                  Memuat agenda mendatang...
                </span>
                <Skeleton height={16} />
                <Skeleton width="75%" height={16} />
              </div>
            )}
            {scheduleQuery.isError && (
              <div className={styles.errorBox}>
                <InlineAlert variant="error">
                  {getErrorMessage(scheduleQuery.error)}
                </InlineAlert>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    void scheduleQuery.refetch();
                  }}
                >
                  Coba lagi
                </Button>
              </div>
            )}
            {scheduleQuery.data && scheduleQuery.data.data.length === 0 && (
              <p className={styles.mutedText}>Belum ada agenda mendatang.</p>
            )}
            {scheduleQuery.data && scheduleQuery.data.data.length > 0 && (
              <ul className={styles.list}>
                {scheduleQuery.data.data.map((event) => (
                  <li key={event.id} className={styles.listItem}>
                    <span className={styles.itemTitle}>{event.title}</span>
                    <span className={styles.itemMeta}>
                      {formatDateHeading(
                        getDateKey(event.startAt, timeZone),
                        timeZone,
                      )}{' '}
                      ·{' '}
                      {formatEventTimeRange(
                        event.startAt,
                        event.endAt,
                        timeZone,
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Catatan terbaru</h3>
              <Link to="/productivity/notes" className={styles.cardLink}>
                Buka catatan
              </Link>
            </div>
            {notesQuery.isPending && (
              <div className={styles.skeletonGroup} role="status">
                <span className="visually-hidden">
                  Memuat catatan terbaru...
                </span>
                <Skeleton height={16} />
                <Skeleton width="75%" height={16} />
              </div>
            )}
            {notesQuery.isError && (
              <div className={styles.errorBox}>
                <InlineAlert variant="error">
                  {getErrorMessage(notesQuery.error)}
                </InlineAlert>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    void notesQuery.refetch();
                  }}
                >
                  Coba lagi
                </Button>
              </div>
            )}
            {notesQuery.data && notesQuery.data.data.length === 0 && (
              <p className={styles.mutedText}>Belum ada catatan tersimpan.</p>
            )}
            {notesQuery.data && notesQuery.data.data.length > 0 && (
              <ul className={styles.list}>
                {notesQuery.data.data.map((note) => (
                  <li key={note.id} className={styles.listItem}>
                    <span className={styles.itemTitle}>{note.title}</span>
                    <span className={styles.itemMeta}>
                      {formatDue(note.updatedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </section>

      <section className="section">
        <ServerStatusCard />
      </section>
    </>
  );
}
