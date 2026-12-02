import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from './Modal';

function renderModal(onClose = vi.fn()) {
  render(
    <Modal title="Judul dialog" onClose={onClose}>
      <p>Isi dialog</p>
    </Modal>,
  );
  return onClose;
}

describe('Modal', () => {
  it('menampilkan judul sebagai nama dialog beserta isinya', () => {
    renderModal();

    expect(
      screen.getByRole('dialog', { name: 'Judul dialog' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Isi dialog')).toBeInTheDocument();
  });

  it('menutup lewat tombol tutup', async () => {
    const onClose = renderModal();

    await userEvent.click(screen.getByRole('button', { name: 'Tutup' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('menutup saat Esc dan mencegah penutupan bawaan browser', () => {
    const onClose = renderModal();
    const event = new Event('cancel', { cancelable: true });

    const notPrevented = fireEvent(screen.getByRole('dialog'), event);

    expect(notPrevented).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('menutup saat klik di area gelap, tetapi tidak saat klik di isi dialog', async () => {
    const onClose = renderModal();

    await userEvent.click(screen.getByText('Isi dialog'));
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
