import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getHealth } from '../../../lib/api/health';
import { ServerStatusCard } from './ServerStatusCard';

vi.mock('../../../lib/api/health', () => ({ getHealth: vi.fn() }));

function renderCard() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <ServerStatusCard />
    </QueryClientProvider>,
  );
}

describe('ServerStatusCard', () => {
  it('menampilkan status saat server sehat', async () => {
    vi.mocked(getHealth).mockResolvedValue({ data: { status: 'ok' } });
    renderCard();

    expect(
      await screen.findByText(/server berjalan normal/i),
    ).toBeInTheDocument();
  });

  it('menampilkan error dan tombol coba lagi saat gagal', async () => {
    vi.mocked(getHealth).mockRejectedValue(new Error('gagal'));
    renderCard();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /tidak dapat terhubung/i,
    );
    expect(
      screen.getByRole('button', { name: /coba lagi/i }),
    ).toBeInTheDocument();
  });
});
