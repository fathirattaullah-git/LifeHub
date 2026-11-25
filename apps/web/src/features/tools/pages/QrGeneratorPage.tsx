import { Download, QrCode } from 'lucide-react';
import { useEffect, useState } from 'react';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { ButtonAnchor } from '../../../components/ui/ButtonAnchor';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { PageHeader } from '../../../components/ui/PageHeader';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { Skeleton } from '../../../components/ui/Skeleton';
import { Textarea } from '../../../components/ui/Textarea';
import { MAX_TEXT_LENGTH, buildQrContent, type QrMode } from '../lib/qr';
import { generateQrDataUrl } from '../lib/qr-image';
import styles from './QrGeneratorPage.module.css';

const MODE_OPTIONS: { value: QrMode; label: string }[] = [
  { value: 'text', label: 'Teks' },
  { value: 'url', label: 'URL' },
];

function shorten(value: string): string {
  return value.length > 60 ? `${value.slice(0, 60)}…` : value;
}

export function QrGeneratorPage() {
  const [mode, setMode] = useState<QrMode>('text');
  const [textValue, setTextValue] = useState('');
  const [urlValue, setUrlValue] = useState('');
  const [rendered, setRendered] = useState<{
    content: string;
    url: string;
  } | null>(null);
  const [failedContent, setFailedContent] = useState<string | null>(null);

  const result = buildQrContent(mode, mode === 'text' ? textValue : urlValue);
  const content = result.status === 'ok' ? result.content : null;
  const errorMessage = result.status === 'invalid' ? result.message : undefined;

  useEffect(() => {
    if (content === null) return;

    let isActive = true;
    generateQrDataUrl(content)
      .then((url) => {
        if (isActive) setRendered({ content, url });
      })
      .catch(() => {
        if (isActive) setFailedContent(content);
      });

    return () => {
      isActive = false;
    };
  }, [content]);

  const preview =
    rendered !== null && rendered.content === content ? rendered.url : null;
  const hasFailed = content !== null && failedContent === content;

  return (
    <>
      <PageHeader
        title="QR Code generator"
        description="Buat QR Code dari teks atau URL, lalu unduh sebagai PNG."
      />

      <div className={styles.notice}>
        <InlineAlert variant="warning">
          <strong>Perhatian:</strong> jangan memasukkan informasi rahasia
          seperti password atau PIN. Siapa pun yang memindai QR Code dapat
          membaca isinya. QR Code dibuat di browser kamu dan isinya tidak
          dikirim ke server.
        </InlineAlert>
      </div>

      <div className={styles.layout}>
        <Card>
          <div className={styles.form}>
            <SegmentedControl
              legend="Jenis isi"
              options={MODE_OPTIONS}
              value={mode}
              onChange={setMode}
            />

            {mode === 'text' ? (
              <Textarea
                label="Isi teks"
                rows={6}
                value={textValue}
                onChange={(event) => setTextValue(event.target.value)}
                hint={`${textValue.length} / ${MAX_TEXT_LENGTH} karakter`}
                error={errorMessage}
              />
            ) : (
              <Input
                label="Alamat URL"
                inputMode="url"
                autoComplete="off"
                placeholder="contoh.com"
                value={urlValue}
                onChange={(event) => setUrlValue(event.target.value)}
                hint="Hanya alamat http atau https. Tanpa awalan, https:// ditambahkan otomatis."
                error={errorMessage}
              />
            )}
          </div>
        </Card>

        <Card>
          <div aria-live="polite" className={styles.preview}>
            {content === null && (
              <EmptyState
                icon={QrCode}
                title="Belum ada QR Code"
                description="Isi teks atau URL di formulir untuk melihat QR Code di sini."
              />
            )}

            {content !== null && hasFailed && (
              <InlineAlert variant="error">
                QR Code tidak dapat dibuat. Coba persingkat isinya.
              </InlineAlert>
            )}

            {content !== null && !hasFailed && preview === null && (
              <div role="status">
                <span className="visually-hidden">Membuat QR Code...</span>
                <Skeleton width={280} height={280} />
              </div>
            )}

            {content !== null && preview !== null && (
              <>
                <img
                  className={styles.qr}
                  src={preview}
                  alt={`QR Code untuk "${shorten(content)}"`}
                  width={280}
                  height={280}
                />
                <p className={styles.content}>Isi QR Code: {content}</p>
                <ButtonAnchor href={preview} download="qr-code.png">
                  <Download size={18} aria-hidden="true" />
                  Unduh PNG
                </ButtonAnchor>
              </>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
