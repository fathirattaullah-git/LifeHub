export const FINANCE_CATEGORIES = [
  { value: 'gaji', label: 'Gaji' },
  { value: 'hadiah', label: 'Hadiah' },
  { value: 'usaha', label: 'Usaha' },
  { value: 'makanan', label: 'Makanan' },
  { value: 'transportasi', label: 'Transportasi' },
  { value: 'pendidikan', label: 'Pendidikan' },
  { value: 'tagihan', label: 'Tagihan' },
  { value: 'belanja', label: 'Belanja' },
  { value: 'lainnya', label: 'Lainnya' },
] as const;

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  FINANCE_CATEGORIES.map((item) => [item.value, item.label]),
);

export function getCategoryLabel(category: string): string {
  const normalized = category.trim().toLowerCase();
  return CATEGORY_LABELS[normalized] ?? category;
}

const intFormatter = new Intl.NumberFormat('id-ID');

/**
 * Memformat string desimal (mis. "150000.50", "-25000.00") ke format Rupiah
 * tanpa aritmetika floating-point.
 */
export function formatIdrDecimal(value: string): string {
  const trimmed = value.trim();
  const match = /^(-)?(\d+)(?:\.(\d+))?$/.exec(trimmed);
  if (!match) return `Rp ${value}`;

  const isNegative = Boolean(match[1]);
  const wholeBigInt = BigInt(match[2]);
  const fracRaw = (match[3] ?? '').padEnd(2, '0').slice(0, 2);
  const hasNonZeroFraction = fracRaw !== '00';
  const isZero = wholeBigInt === 0n && !hasNonZeroFraction;

  const formattedWhole = intFormatter.format(wholeBigInt);
  const base = hasNonZeroFraction
    ? `Rp ${formattedWhole},${fracRaw}`
    : `Rp ${formattedWhole}`;

  return isNegative && !isZero ? `-${base}` : base;
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function formatTransactionDate(dateYmd: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateYmd);
  if (!match) return dateYmd;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12),
  );
  return dateFormatter.format(date);
}

export function getTodayYmd(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
