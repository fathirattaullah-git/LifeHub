import { Skeleton } from '../ui/Skeleton';
import styles from './PageLoading.module.css';

export function PageLoading({ label = 'Memuat sesi...' }: { label?: string }) {
  return (
    <div role="status" className={styles.wrapper}>
      <span className="visually-hidden">{label}</span>
      <Skeleton width="40%" height={28} />
      <Skeleton height={16} />
      <Skeleton width="70%" height={16} />
    </div>
  );
}
