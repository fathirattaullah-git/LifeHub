import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { useAuth } from '../useAuth';
import styles from './LogoutDialog.module.css';

interface LogoutDialogProps {
  onClose: () => void;
}

export function LogoutDialog({ onClose }: LogoutDialogProps) {
  const { logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  function requestClose() {
    if (!isLoggingOut) onClose();
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      // Setelah sesi dihapus, RequireAuth mengalihkan ke /login dan
      // dialog ikut hilang bersama layout.
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <Modal title="Keluar dari LifeHub?" onClose={requestClose}>
      <div className={styles.content}>
        <p className={styles.text}>
          Kamu akan keluar dari akunmu dan perlu masuk lagi untuk membuka
          datamu.
        </p>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            data-autofocus=""
            disabled={isLoggingOut}
            onClick={requestClose}
          >
            Batal
          </Button>
          <Button
            isLoading={isLoggingOut}
            onClick={() => {
              void handleLogout();
            }}
          >
            Keluar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
