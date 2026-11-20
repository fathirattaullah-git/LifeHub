import {
  CalendarDays,
  LayoutDashboard,
  ListChecks,
  Settings,
  StickyNote,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tools', label: 'Tools', icon: Wrench },
  { to: '/productivity/tasks', label: 'Tugas', icon: ListChecks },
  { to: '/productivity/notes', label: 'Catatan', icon: StickyNote },
  { to: '/productivity/schedule', label: 'Jadwal', icon: CalendarDays },
  { to: '/finance', label: 'Keuangan', icon: Wallet },
  { to: '/settings/profile', label: 'Pengaturan', icon: Settings },
];
