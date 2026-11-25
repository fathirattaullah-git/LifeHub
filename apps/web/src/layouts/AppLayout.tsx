import { LogOut, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import styles from './AppLayout.module.css';
import { navItems } from './navigation';

export function AppLayout() {
  const { user, logout } = useAuth();
  const [isNavOpen, setIsNavOpen] = useState(false);

  useEffect(() => {
    if (!isNavOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsNavOpen(false);
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isNavOpen]);

  function closeNav() {
    setIsNavOpen(false);
  }

  return (
    <div className={styles.shell}>
      <a href="#main-content" className="skip-link">
        Lewati ke konten
      </a>

      <header className={styles.topbar}>
        <button
          type="button"
          className={styles.menuButton}
          aria-label="Buka menu navigasi"
          aria-expanded={isNavOpen}
          aria-controls="app-sidebar"
          onClick={() => setIsNavOpen(true)}
        >
          <Menu size={22} aria-hidden="true" />
        </button>
        <span className={styles.topbarBrand}>LifeHub</span>
      </header>

      {isNavOpen && (
        <button
          type="button"
          className={styles.backdrop}
          aria-label="Tutup menu navigasi"
          tabIndex={-1}
          onClick={closeNav}
        />
      )}

      <aside
        id="app-sidebar"
        className={`${styles.sidebar} ${isNavOpen ? styles.sidebarOpen : ''}`}
      >
        <div className={styles.sidebarHeader}>
          <span className={styles.brand}>LifeHub</span>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="Tutup menu navigasi"
            onClick={closeNav}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navigasi utama">
          <ul className={styles.navList}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={closeNav}
                    className={({ isActive }) =>
                      `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                    }
                  >
                    <Icon size={20} aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.sidebarFooter}>
          <span className={styles.userName}>
            {user?.displayName ?? user?.email}
          </span>
          {user?.displayName && (
            <span className={styles.userEmail}>{user.email}</span>
          )}
          <button
            type="button"
            className={styles.logoutButton}
            onClick={() => {
              void logout();
            }}
          >
            <LogOut size={20} aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <main id="main-content" className={styles.main}>
        <div className={styles.content}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
