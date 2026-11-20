import { Clock } from 'lucide-react';
import { ButtonLink } from '../ui/ButtonLink';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { PageHeader } from '../ui/PageHeader';

interface PlaceholderPageProps {
  title: string;
  description: string;
  sprint: string;
  backTo?: string;
  backLabel?: string;
}

export function PlaceholderPage({
  title,
  description,
  sprint,
  backTo = '/dashboard',
  backLabel = 'Kembali ke dashboard',
}: PlaceholderPageProps) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <EmptyState
          icon={Clock}
          title="Halaman ini belum tersedia"
          description={`Fitur ini dijadwalkan pada ${sprint}.`}
          action={
            <ButtonLink to={backTo} variant="secondary">
              {backLabel}
            </ButtonLink>
          }
        />
      </Card>
    </>
  );
}
