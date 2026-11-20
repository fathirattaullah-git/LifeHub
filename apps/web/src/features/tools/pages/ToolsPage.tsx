import { ArrowLeftRight, Calculator, QrCode } from 'lucide-react';
import { LinkCard } from '../../../components/ui/LinkCard';
import { PageHeader } from '../../../components/ui/PageHeader';

const tools = [
  {
    to: '/tools/calculator',
    icon: Calculator,
    title: 'Kalkulator',
    description: 'Tambah, kurang, kali, dan bagi.',
  },
  {
    to: '/tools/converter',
    icon: ArrowLeftRight,
    title: 'Konverter satuan',
    description: 'Panjang, massa, suhu, dan volume.',
  },
  {
    to: '/tools/qr-generator',
    icon: QrCode,
    title: 'QR Code generator',
    description: 'Buat QR dari teks atau URL.',
  },
];

export function ToolsPage() {
  return (
    <>
      <PageHeader
        title="Tools Center"
        description="Alat digital praktis yang bisa dipakai kapan saja."
      />
      <div className="card-grid">
        {tools.map((tool) => (
          <LinkCard key={tool.to} {...tool} />
        ))}
      </div>
    </>
  );
}
