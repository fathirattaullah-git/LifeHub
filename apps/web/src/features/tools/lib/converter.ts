export type CategoryId = 'length' | 'mass' | 'temperature' | 'volume';

export interface UnitDef {
  id: string;
  name: string;
  symbol: string;
}

export interface CategoryDef {
  id: CategoryId;
  label: string;
  units: UnitDef[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'length',
    label: 'Panjang',
    units: [
      { id: 'mm', name: 'Milimeter', symbol: 'mm' },
      { id: 'cm', name: 'Sentimeter', symbol: 'cm' },
      { id: 'm', name: 'Meter', symbol: 'm' },
      { id: 'km', name: 'Kilometer', symbol: 'km' },
    ],
  },
  {
    id: 'mass',
    label: 'Massa',
    units: [
      { id: 'mg', name: 'Miligram', symbol: 'mg' },
      { id: 'g', name: 'Gram', symbol: 'g' },
      { id: 'kg', name: 'Kilogram', symbol: 'kg' },
    ],
  },
  {
    id: 'temperature',
    label: 'Suhu',
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C' },
      { id: 'f', name: 'Fahrenheit', symbol: '°F' },
      { id: 'k', name: 'Kelvin', symbol: 'K' },
    ],
  },
  {
    id: 'volume',
    label: 'Volume',
    units: [
      { id: 'ml', name: 'Mililiter', symbol: 'mL' },
      { id: 'l', name: 'Liter', symbol: 'L' },
    ],
  },
];

export const DEFAULT_UNITS: Record<CategoryId, { from: string; to: string }> = {
  length: { from: 'm', to: 'cm' },
  mass: { from: 'kg', to: 'g' },
  temperature: { from: 'c', to: 'f' },
  volume: { from: 'l', to: 'ml' },
};

export function getCategory(id: CategoryId): CategoryDef {
  const category = CATEGORIES.find((item) => item.id === id);
  if (!category) {
    throw new Error(`Kategori tidak dikenal: ${id}`);
  }
  return category;
}

// Faktor terhadap satuan dasar terkecil (mm, mg, mL). Semuanya bilangan
// bulat sehingga perkalian dan pembagiannya tidak menambah galat.
const LINEAR_FACTORS: Record<
  'length' | 'mass' | 'volume',
  Record<string, number>
> = {
  length: { mm: 1, cm: 10, m: 1_000, km: 1_000_000 },
  mass: { mg: 1, g: 1_000, kg: 1_000_000 },
  volume: { ml: 1, l: 1_000 },
};

const ABSOLUTE_ZERO_CELSIUS = -273.15;
const UNKNOWN_UNIT = 'Satuan tidak dikenal.';

export type ConvertResult =
  { ok: true; value: number } | { ok: false; error: string };

function finish(raw: number): ConvertResult {
  if (!Number.isFinite(raw)) {
    return { ok: false, error: 'Hasil terlalu besar.' };
  }
  return { ok: true, value: Number(raw.toPrecision(12)) };
}

function toCelsius(value: number, unit: string): number | null {
  switch (unit) {
    case 'c':
      return value;
    case 'f':
      return ((value - 32) * 5) / 9;
    case 'k':
      return value - 273.15;
    default:
      return null;
  }
}

function fromCelsius(celsius: number, unit: string): number | null {
  switch (unit) {
    case 'c':
      return celsius;
    case 'f':
      return (celsius * 9) / 5 + 32;
    case 'k':
      return celsius + 273.15;
    default:
      return null;
  }
}

function convertTemperature(
  value: number,
  from: string,
  to: string,
): ConvertResult {
  const celsius = toCelsius(value, from);
  if (celsius === null) {
    return { ok: false, error: UNKNOWN_UNIT };
  }
  if (celsius < ABSOLUTE_ZERO_CELSIUS - 1e-9) {
    return { ok: false, error: 'Suhu tidak boleh di bawah nol mutlak.' };
  }

  const result = fromCelsius(celsius, to);
  if (result === null) {
    return { ok: false, error: UNKNOWN_UNIT };
  }
  return finish(result);
}

export function convertValue(
  category: CategoryId,
  value: number,
  from: string,
  to: string,
): ConvertResult {
  if (category === 'temperature') {
    return convertTemperature(value, from, to);
  }

  const factors = LINEAR_FACTORS[category];
  const fromFactor = factors[from];
  const toFactor = factors[to];
  if (fromFactor === undefined || toFactor === undefined) {
    return { ok: false, error: UNKNOWN_UNIT };
  }
  return finish((value * fromFactor) / toFactor);
}

export type ParsedNumber =
  { status: 'empty' } | { status: 'invalid' } | { status: 'ok'; value: number };

// Satu pemisah desimal (titik atau koma). Pemisah ribuan sengaja ditolak
// karena "1.000" ambigu antara 1 dan seribu.
const NUMBER_PATTERN = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;

export function parseNumberInput(input: string): ParsedNumber {
  const trimmed = input.trim();
  if (trimmed === '') {
    return { status: 'empty' };
  }
  if (!NUMBER_PATTERN.test(trimmed)) {
    return { status: 'invalid' };
  }
  const value = Number(trimmed.replace(',', '.'));
  return Number.isFinite(value)
    ? { status: 'ok', value }
    : { status: 'invalid' };
}

const formatter = new Intl.NumberFormat('id-ID', {
  maximumSignificantDigits: 12,
  useGrouping: false,
});

export function formatNumber(value: number): string {
  return formatter.format(Object.is(value, -0) ? 0 : value);
}

export type ConversionOutcome =
  | { status: 'empty' }
  | { status: 'invalid'; message: string }
  | { status: 'ok'; value: number; inputText: string; text: string };

export function convertInput(
  category: CategoryId,
  rawValue: string,
  from: string,
  to: string,
): ConversionOutcome {
  const parsed = parseNumberInput(rawValue);
  if (parsed.status === 'empty') {
    return { status: 'empty' };
  }
  if (parsed.status === 'invalid') {
    return {
      status: 'invalid',
      message: 'Masukkan angka yang valid, misalnya 12,5.',
    };
  }

  const result = convertValue(category, parsed.value, from, to);
  if (!result.ok) {
    return { status: 'invalid', message: result.error };
  }
  return {
    status: 'ok',
    value: result.value,
    inputText: formatNumber(parsed.value),
    text: formatNumber(result.value),
  };
}
