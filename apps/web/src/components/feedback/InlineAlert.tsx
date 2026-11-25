import type { ReactNode } from 'react';
import styles from './InlineAlert.module.css';

interface InlineAlertProps {
  variant: 'error' | 'success';
  children: ReactNode;
}

export function InlineAlert({ variant, children }: InlineAlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`${styles.alert} ${styles[variant]}`}
    >
      {children}
    </div>
  );
}
