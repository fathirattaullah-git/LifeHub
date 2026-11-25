import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { NotFoundPage } from '../../components/feedback/NotFoundPage';
import { PlaceholderPage } from '../../components/feedback/PlaceholderPage';
import { GuestOnly } from '../../features/auth/components/GuestOnly';
import { RequireAuth } from '../../features/auth/components/RequireAuth';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { RegisterPage } from '../../features/auth/pages/RegisterPage';
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage';
import { LandingPage } from '../../features/landing/pages/LandingPage';
import { ProfilePage } from '../../features/settings/pages/ProfilePage';
import { ToolsPage } from '../../features/tools/pages/ToolsPage';
import { AppLayout } from '../../layouts/AppLayout';
import { PublicLayout } from '../../layouts/PublicLayout';

export const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      {
        element: <GuestOnly />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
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
          { path: '/settings/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
