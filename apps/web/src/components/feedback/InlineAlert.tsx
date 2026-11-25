import type { ReactNode } from 'react';
import styles from './InlineAlert.module.css';

type AlertVariant = 'error' | 'success' | 'warning';

const ROLES = {
  error: 'alert',
  success: 'status',
  warning: 'note',
} as const;

interface InlineAlertProps {
  variant: AlertVariant;
  children: ReactNode;
}

export function InlineAlert({ variant, children }: InlineAlertProps) {
  return (
    <div role={ROLES[variant]} className={`${styles.alert} ${styles[variant]}`}>
      {children}
    </div>
  );
}
