import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from './ToastProvider';
import { useToast } from './useToast';

function Trigger() {
  const { showToast } = useToast();
  return (
    <button
      type="button"
      onClick={() => showToast({ message: 'Berhasil disimpan' })}
    >
      Tampilkan
    </button>
  );
}

describe('ToastProvider', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('menampilkan toast lalu menutupnya otomatis', () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan' }));
    expect(screen.getByText('Berhasil disimpan')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByText('Berhasil disimpan')).not.toBeInTheDocument();
  });

  it('bisa ditutup manual', () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tutup notifikasi' }));

    expect(screen.queryByText('Berhasil disimpan')).not.toBeInTheDocument();
  });
});
