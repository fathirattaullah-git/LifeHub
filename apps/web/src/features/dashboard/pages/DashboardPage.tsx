import {
  CalendarDays,
  ListChecks,
  StickyNote,
  Wallet,
  Wrench,
} from 'lucide-react';
import { LinkCard } from '../../../components/ui/LinkCard';
import { PageHeader } from '../../../components/ui/PageHeader';
import { useAuth } from '../../auth/useAuth';
import { ServerStatusCard } from '../components/ServerStatusCard';

const shortcuts = [
  {
    to: '/tools',
    icon: Wrench,
    title: 'Tools Center',
    description: 'Kalkulator, konverter satuan, dan QR Code.',
  },
  {
    to: '/productivity/tasks',
    icon: ListChecks,
    title: 'Tugas',
    description: 'Kelola to-do list harianmu.',
  },
  {
    to: '/productivity/notes',
    icon: StickyNote,
    title: 'Catatan',
    description: 'Simpan catatan pribadi.',
  },
  {
    to: '/productivity/schedule',
    icon: CalendarDays,
    title: 'Jadwal',
    description: 'Atur agenda berdasarkan tanggal.',
  },
  {
    to: '/finance',
    icon: Wallet,
    title: 'Keuangan',
    description: 'Catat pemasukan dan pengeluaran.',
  },
];

export function DashboardPage() {
  const { user } = useAuth();
  const name = user?.displayName ?? user?.email ?? 'Pengguna';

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
        <div className="card-grid">
          {shortcuts.map((item) => (
            <LinkCard key={item.to} {...item} />
          ))}
        </div>
      </section>

      <section className="section">
        <ServerStatusCard />
      </section>
    </>
  );
}
