import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import styles from './LinkCard.module.css';

interface LinkCardProps {
  to: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

export function LinkCard({
  to,
  icon: Icon,
  title,
  description,
}: LinkCardProps) {
  return (
    <Link to={to} className={styles.linkCard}>
      <span className={styles.iconWrap}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <span className={styles.title}>{title}</span>
      <span className={styles.description}>{description}</span>
    </Link>
  );
}
