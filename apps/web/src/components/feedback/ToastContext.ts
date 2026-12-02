import { createContext } from 'react';

export type ToastVariant = 'success' | 'error';

export interface ToastOptions {
  message: string;
  variant?: ToastVariant;
}

export interface ToastContextValue {
  showToast: (options: ToastOptions) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);
