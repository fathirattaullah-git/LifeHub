import { useQuery } from '@tanstack/react-query';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Skeleton } from '../../../components/ui/Skeleton';
import { getHealth } from '../../../lib/api/health';

export function ServerStatusCard() {
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
  });

  return (
    <Card>
      <h2 className="section-title">Status server</h2>

      {isPending && (
        <div role="status">
          <span className="visually-hidden">Memeriksa server...</span>
          <Skeleton width="60%" height={20} />
        </div>
      )}

      {isError && (
        <>
          <p role="alert">Tidak dapat terhubung ke server.</p>
          <Button
            variant="secondary"
            size="sm"
            isLoading={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            Coba lagi
          </Button>
        </>
      )}

      {data && <p>Server berjalan normal (status: {data.data.status}).</p>}
    </Card>
  );
}
