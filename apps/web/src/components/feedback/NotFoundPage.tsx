import { ButtonLink } from '../ui/ButtonLink';
import { PageHeader } from '../ui/PageHeader';

export function NotFoundPage() {
  return (
    <>
      <PageHeader
        title="Halaman tidak ditemukan"
        description="Alamat yang kamu buka tidak ada atau sudah dipindahkan."
      />
      <ButtonLink to="/">Kembali ke beranda</ButtonLink>
    </>
  );
}
