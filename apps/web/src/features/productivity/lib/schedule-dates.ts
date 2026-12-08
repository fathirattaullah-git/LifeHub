const DEFAULT_TIME_ZONE = 'Asia/Jakarta';

export function resolveTimeZone(timeZone?: string | null): string {
  if (!timeZone) return DEFAULT_TIME_ZONE;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return timeZone;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

function getZoneParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? '0');

  return {
    year: pick('year'),
    month: pick('month'),
    day: pick('day'),
    hour: pick('hour') === 24 ? 0 : pick('hour'),
    minute: pick('minute'),
    second: pick('second'),
  };
}

function zonedPartsToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  ms: number,
  timeZone: string,
): Date {
  const targetUtc = Date.UTC(year, month - 1, day, hour, minute, second, 0);
  let utcMs = targetUtc;
  for (let i = 0; i < 2; i++) {
    const p = getZoneParts(new Date(utcMs), timeZone);
    const rendered = Date.UTC(
      p.year,
      p.month - 1,
      p.day,
      p.hour,
      p.minute,
      p.second,
      0,
    );
    utcMs += targetUtc - rendered;
  }
  return new Date(utcMs + ms);
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function getDateKey(iso: string, timeZone?: string | null): string {
  const tz = resolveTimeZone(timeZone);
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const p = getZoneParts(date, tz);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function getTodayDateKey(
  timeZone?: string | null,
  now: Date = new Date(),
): string {
  return getDateKey(now.toISOString(), timeZone);
}

export function formatDateHeading(
  dateKey: string,
  timeZone?: string | null,
): string {
  const tz = resolveTimeZone(timeZone);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return dateKey;
  const noonUtc = zonedPartsToUtc(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    12,
    0,
    0,
    0,
    tz,
  );
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: tz,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(noonUtc);
}

export function formatEventTimeRange(
  startAt: string,
  endAt: string | null,
  timeZone?: string | null,
): string {
  const tz = resolveTimeZone(timeZone);
  const timeFmt = new Intl.DateTimeFormat('id-ID', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const start = new Date(startAt);
  if (!endAt) {
    return timeFmt.format(start);
  }
  const end = new Date(endAt);
  const sameDay = getDateKey(startAt, tz) === getDateKey(endAt, tz);
  if (sameDay) {
    return `${timeFmt.format(start)} – ${timeFmt.format(end)}`;
  }
  const dateTimeFmt = new Intl.DateTimeFormat('id-ID', {
    timeZone: tz,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  return `${timeFmt.format(start)} – ${dateTimeFmt.format(end)}`;
}

export function toDateTimeLocalInZone(
  iso: string | null,
  timeZone?: string | null,
): string {
  if (!iso) return '';
  const tz = resolveTimeZone(timeZone);
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const p = getZoneParts(date, tz);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

export function fromDateTimeLocalInZone(
  value: string,
  timeZone?: string | null,
): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const tz = resolveTimeZone(timeZone);
  const date = zonedPartsToUtc(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    0,
    0,
    tz,
  );
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function getDayRangeUtc(
  dateKey: string,
  timeZone?: string | null,
): { from: string; to: string } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return null;
  const tz = resolveTimeZone(timeZone);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const from = zonedPartsToUtc(year, month, day, 0, 0, 0, 0, tz);
  const to = zonedPartsToUtc(year, month, day, 23, 59, 59, 999, tz);
  return { from: from.toISOString(), to: to.toISOString() };
}
