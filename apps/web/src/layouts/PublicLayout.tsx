import { useAuth } from '../features/auth/useAuth';
import { Link, Outlet } from 'react-router-dom';
import { ButtonLink } from '../components/ui/ButtonLink';
import styles from './PublicLayout.module.css';

export function PublicLayout() {
  const { status } = useAuth();

  return (
    <div className={styles.wrapper}>
      <a href="#main-content" className="skip-link">
        Lewati ke konten
      </a>

      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          LifeHub
        </Link>
        <nav aria-label="Akun" className={styles.actions}>
          {status === 'authenticated' && (
            <ButtonLink to="/dashboard">Dashboard</ButtonLink>
          )}
          {status === 'unauthenticated' && (
            <>
              <ButtonLink to="/login" variant="ghost">
                Masuk
              </ButtonLink>
              <ButtonLink to="/register">Daftar</ButtonLink>
            </>
          )}
        </nav>
      </header>

      <main id="main-content" className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} LifeHub
      </footer>
    </div>
  );
}
