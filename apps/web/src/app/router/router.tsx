import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { NotFoundPage } from '../../components/feedback/NotFoundPage';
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
import { CalculatorPage } from '../../features/tools/pages/CalculatorPage';
import { ConverterPage } from '../../features/tools/pages/ConverterPage';
import { QrGeneratorPage } from '../../features/tools/pages/QrGeneratorPage';
import { TasksPage } from '../../features/productivity/pages/TasksPage';
import { NotesPage } from '../../features/productivity/pages/NotesPage';
import { SchedulePage } from '../../features/productivity/pages/SchedulePage';
import { FinancePage } from '../../features/finance/pages/FinancePage';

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
          { path: '/tools/calculator', element: <CalculatorPage /> },
          { path: '/tools/converter', element: <ConverterPage /> },
          { path: '/tools/qr-generator', element: <QrGeneratorPage /> },
          { path: '/productivity/tasks', element: <TasksPage /> },
          { path: '/productivity/notes', element: <NotesPage /> },
          { path: '/productivity/schedule', element: <SchedulePage /> },
          { path: '/finance', element: <FinancePage /> },
          { path: '/settings/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
