import dayjs from 'dayjs';
import type { Driver } from '../api/types';

/** "19 – 21 APR 2024", or "30 MAY – 1 JUN 2025" when the weekend spans two months. */
export function formatDateRange(start: string, end: string): string {
  const s = dayjs(start);
  const e = dayjs(end);
  if (s.isSame(e, 'month')) return `${s.format('D')} – ${e.format('D MMM YYYY')}`.toUpperCase();
  if (s.isSame(e, 'year')) return `${s.format('D MMM')} – ${e.format('D MMM YYYY')}`.toUpperCase();
  return `${s.format('D MMM YYYY')} – ${e.format('D MMM YYYY')}`.toUpperCase();
}

export function formatDate(date: string): string {
  return dayjs(date).format('D MMM YYYY');
}

export function formatShortDate(date: string): string {
  return dayjs(date).format('D MMM');
}

/** A session's day and start time in the viewer's own time zone. */
export function formatSessionTime(date: string, time?: string): { day: string; time: string | null } {
  if (!time) return { day: dayjs(date).format('ddd D MMM'), time: null };
  const t = dayjs(`${date}T${time}`);
  return { day: t.format('ddd D MMM'), time: t.format('HH:mm') };
}

export function driverFullName(driver: Driver): string {
  return `${driver.givenName} ${driver.familyName}`;
}

/** An average to one decimal place, or a dash when there's nothing to average. */
export function formatAverage(n: number | null): string {
  return n == null ? '–' : n.toFixed(1);
}

/** 25 → "25", 12.5 → "12.5" */
export function formatPoints(points: string | number): string {
  const n = Number(points);
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

const COUNTRY_CODES: Record<string, string> = {
  Argentina: 'AR',
  Australia: 'AU',
  Austria: 'AT',
  Azerbaijan: 'AZ',
  Bahrain: 'BH',
  Belgium: 'BE',
  Brazil: 'BR',
  Canada: 'CA',
  China: 'CN',
  France: 'FR',
  Germany: 'DE',
  Hungary: 'HU',
  India: 'IN',
  Italy: 'IT',
  Japan: 'JP',
  Korea: 'KR',
  Malaysia: 'MY',
  Mexico: 'MX',
  Monaco: 'MC',
  Morocco: 'MA',
  Netherlands: 'NL',
  Portugal: 'PT',
  Qatar: 'QA',
  Russia: 'RU',
  'Saudi Arabia': 'SA',
  Singapore: 'SG',
  'South Africa': 'ZA',
  Spain: 'ES',
  Sweden: 'SE',
  Switzerland: 'CH',
  Turkey: 'TR',
  UAE: 'AE',
  UK: 'GB',
  USA: 'US',
  'United States': 'US',
  Vietnam: 'VN',
};

/** The flag emoji for a country name as the API spells it, or an empty string if it is not known. */
export function countryFlag(country: string): string {
  const code = COUNTRY_CODES[country];
  if (!code) return '';
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
