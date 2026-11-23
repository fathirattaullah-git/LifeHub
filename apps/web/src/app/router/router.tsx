import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { NotFoundPage } from '../../components/feedback/NotFoundPage';
import { PlaceholderPage } from '../../components/feedback/PlaceholderPage';
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage';
import { LandingPage } from '../../features/landing/pages/LandingPage';
import { ToolsPage } from '../../features/tools/pages/ToolsPage';
import { AppLayout } from '../../layouts/AppLayout';
import { PublicLayout } from '../../layouts/PublicLayout';

export const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      {
        path: '/login',
        element: (
          <PlaceholderPage
            title="Masuk"
            description="Masuk ke akun LifeHub kamu."
            sprint="Sprint 3 (Authentication)"
            backTo="/"
            backLabel="Kembali ke beranda"
          />
        ),
      },
      {
        path: '/register',
        element: (
          <PlaceholderPage
            title="Daftar"
            description="Buat akun LifeHub baru."
            sprint="Sprint 3 (Authentication)"
            backTo="/"
            backLabel="Kembali ke beranda"
          />
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <AppLayout />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/tools', element: <ToolsPage /> },
      {
        path: '/tools/calculator',
        element: (
          <PlaceholderPage
            title="Kalkulator"
            description="Hitung tambah, kurang, kali, dan bagi."
            sprint="Sprint 4 (Tools)"
            backTo="/tools"
            backLabel="Kembali ke Tools Center"
          />
        ),
      },
      {
        path: '/tools/converter',
        element: (
          <PlaceholderPage
            title="Konverter satuan"
            description="Ubah satuan panjang, massa, suhu, dan volume."
            sprint="Sprint 4 (Tools)"
            backTo="/tools"
            backLabel="Kembali ke Tools Center"
          />
        ),
      },
      {
        path: '/tools/qr-generator',
        element: (
          <PlaceholderPage
            title="QR Code generator"
            description="Buat QR Code dari teks atau URL."
            sprint="Sprint 4 (Tools)"
            backTo="/tools"
            backLabel="Kembali ke Tools Center"
          />
        ),
      },
      {
        path: '/productivity/tasks',
        element: (
          <PlaceholderPage
            title="Tugas"
            description="Kelola to-do list harianmu."
            sprint="Sprint 5 (Productivity)"
          />
        ),
      },
      {
        path: '/productivity/notes',
        element: (
          <PlaceholderPage
            title="Catatan"
            description="Simpan dan cari catatan pribadi."
            sprint="Sprint 5 (Productivity)"
          />
        ),
      },
      {
        path: '/productivity/schedule',
        element: (
          <PlaceholderPage
            title="Jadwal"
            description="Atur agenda berdasarkan tanggal."
            sprint="Sprint 5 (Productivity)"
          />
        ),
      },
      {
        path: '/finance',
        element: (
          <PlaceholderPage
            title="Keuangan"
            description="Catat pemasukan dan pengeluaran."
            sprint="Sprint 6 (Finance)"
          />
        ),
      },
      {
        path: '/settings/profile',
        element: (
          <PlaceholderPage
            title="Profil"
            description="Lihat dan ubah nama profilmu."
            sprint="Sprint 3 (Authentication)"
          />
        ),
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
