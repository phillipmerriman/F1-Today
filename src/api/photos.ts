/*
 * Driver photos. Jolpica has none, so they come from two other free APIs
 * that allow browser requests:
 *
 * 1. OpenF1 (https://openf1.org): F1's official headshots, from 2023 on.
 * 2. Wikipedia: the photo on the driver's page, for everyone else (and as a
 *    fallback when a headshot fails to load).
 */
import type { Driver } from './types';

export const OPENF1_BASE: string = import.meta.env.VITE_OPENF1_API_BASE ?? 'https://api.openf1.org/v1';

/** OpenF1's data, and so its headshots, start with the 2023 season. */
export const FIRST_OPENF1_SEASON = 2023;

export interface DriverPhoto {
  src: string;
  /** Who the photo is from, for the credit line. */
  source: 'Formula 1' | 'Wikipedia';
  /** Where the credit links to. */
  href?: string;
  /** F1 headshots are cut-outs on a transparent background; Wikipedia photos are full pictures. */
  cutout: boolean;
}

interface OpenF1Session {
  session_key: number;
  date_start: string;
  is_cancelled?: boolean;
}

export interface OpenF1Driver {
  first_name: string | null;
  last_name: string | null;
  name_acronym: string | null;
  headshot_url: string | null;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as T;
}

/** The season's race sessions, oldest first. */
export async function fetchOpenF1Races(season: number): Promise<OpenF1Session[]> {
  const sessions = await getJson<OpenF1Session[]>(`${OPENF1_BASE}/sessions?year=${season}&session_name=Race`);
  return sessions.filter((s) => !s.is_cancelled).sort((a, b) => a.date_start.localeCompare(b.date_start));
}

/** Everyone entered in one session. */
export const fetchOpenF1Drivers = (sessionKey: number) =>
  getJson<OpenF1Driver[]>(`${OPENF1_BASE}/drivers?session_key=${sessionKey}`);

/**
 * The race session closest to (on or before) the given date, so the line-up
 * matches the weekend being viewed. Falls back to the season's first race.
 */
export function pickSession(sessions: OpenF1Session[], date: string): OpenF1Session | undefined {
  const before = sessions.filter((s) => s.date_start.slice(0, 10) <= date);
  return before[before.length - 1] ?? sessions[0];
}

/** "Pérez" → "perez", so names match across APIs whatever the accents. */
function plain(name: string | null | undefined): string {
  return (name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

export function findOpenF1Driver(drivers: OpenF1Driver[], driver: Driver): OpenF1Driver | undefined {
  const family = plain(driver.familyName);
  const lastNameMatches = (d: OpenF1Driver) => {
    const last = plain(d.last_name);
    return !!last && (family === last || family.endsWith(last) || last.endsWith(family));
  };
  return (
    drivers.find((d) => !!driver.code && d.name_acronym === driver.code && lastNameMatches(d)) ??
    drivers.find((d) => lastNameMatches(d) && plain(d.first_name) === plain(driver.givenName))
  );
}

/**
 * OpenF1 gives a small (93px) image, sometimes behind an F1 default-image
 * prefix. Ask for the 432px version, without the default, so a missing
 * photo is a 404 (and the Wikipedia fallback kicks in) rather than a
 * silhouette.
 */
export function headshotUrl(url: string): string {
  return url
    .replace('https://www.formula1.com/', 'https://media.formula1.com/')
    .replace(/\/d_driver_fallback_image\.png/, '')
    .replace(/\.transform\/\d+col\//, '.transform/4col/');
}

/** "http://en.wikipedia.org/wiki/Sergio_P%C3%A9rez" → "Sergio_P%C3%A9rez". */
export function wikipediaTitle(url: string): string | null {
  const match = /wikipedia\.org\/wiki\/([^?#]+)/.exec(url);
  return match ? match[1] : null;
}

interface WikipediaSummary {
  thumbnail?: { source: string };
  content_urls?: { desktop?: { page?: string } };
}

export async function fetchWikipediaPhoto(driver: Driver): Promise<DriverPhoto | null> {
  const title = wikipediaTitle(driver.url);
  if (!title) return null;
  const summary = await getJson<WikipediaSummary>(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`);
  if (!summary.thumbnail?.source) return null;
  return {
    src: summary.thumbnail.source,
    source: 'Wikipedia',
    href: summary.content_urls?.desktop?.page ?? driver.url,
    cutout: false,
  };
}
