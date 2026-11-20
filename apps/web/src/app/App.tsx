import { useQuery } from '@tanstack/react-query';
import { getHealth } from '../lib/api/health';

export default function App() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
  });

  return (
    <main
      style={{ maxWidth: 480, margin: '64px auto', padding: 'var(--space-6)' }}
    >
      <h1>LifeHub</h1>
      <p>Cek koneksi frontend dan backend</p>

      {isPending && <p>Memeriksa server...</p>}

      {isError && (
        <>
          <p role="alert">Gagal terhubung: {error.message}</p>
          <button onClick={() => refetch()}>Coba lagi</button>
        </>
      )}

      {data && <p>Status server: {data.data.status}</p>}
    </main>
  );
}