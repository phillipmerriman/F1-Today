import dayjs from 'dayjs';
import type { Race, SessionTime } from '../api/types';

export type WeekendView = 'pre' | 'post';

export interface WeekendSession {
  key: string;
  label: string;
  date: string;
  time?: string;
}

/** A race weekend's sessions in the order they run. */
export function getSessions(race: Race): WeekendSession[] {
  const entries: [string, string, SessionTime | undefined][] = [
    ['fp1', 'Practice 1', race.FirstPractice],
    ['fp2', 'Practice 2', race.SecondPractice],
    ['fp3', 'Practice 3', race.ThirdPractice],
    ['sq', 'Sprint Qualifying', race.SprintQualifying],
    ['ss', 'Sprint Shootout', race.SprintShootout],
    ['sprint', 'Sprint', race.Sprint],
    ['quali', 'Qualifying', race.Qualifying],
    ['race', 'Race', { date: race.date, time: race.time }],
  ];
  return entries
    .filter((e): e is [string, string, SessionTime] => !!e[2]?.date)
    .map(([key, label, s]) => ({ key, label, date: s.date, time: s.time }))
    .sort((a, b) => sessionInstant(a).localeCompare(sessionInstant(b)));
}

function sessionInstant(s: { date: string; time?: string }): string {
  return `${s.date}T${s.time ?? '12:00:00Z'}`;
}

export function isSprintWeekend(race: Race): boolean {
  return !!race.Sprint;
}

/**
 * The first day of the weekend (YYYY-MM-DD). Older races only list the race
 * date, so the weekend is assumed to start two days before it.
 */
export function weekendStartDate(race: Race): string {
  const dates = getSessions(race).map((s) => s.date);
  if (dates.length > 1) return dates.sort()[0];
  return dayjs(race.date).subtract(2, 'day').format('YYYY-MM-DD');
}

/** True once the race has (almost certainly) finished: three hours after the scheduled start. */
export function hasRaceFinished(race: Race, now: Date = new Date()): boolean {
  const start = dayjs(sessionInstant(race));
  return start.add(3, 'hour').isBefore(now);
}

export type DateResolutionKind = 'during-weekend' | 'between-weekends' | 'before-season' | 'after-season';

export interface DateResolution {
  round: number;
  view: WeekendView;
  kind: DateResolutionKind;
}

/**
 * Works out which weekend a date belongs to, and which view fits it best.
 *
 * - Inside a weekend: that weekend. "Pre" until race day, "post" from race day on.
 * - Between weekends: the next weekend, "pre". That shows the standings as they
 *   were on that date.
 * - After the last race: the final weekend, "post".
 *
 * `date` must be YYYY-MM-DD. ISO dates compare correctly as strings, which
 * avoids time-zone problems.
 */
export function resolveDate(date: string, races: Race[]): DateResolution | null {
  if (!races.length) return null;
  const sorted = [...races].sort((a, b) => Number(a.round) - Number(b.round));

  for (const race of sorted) {
    if (date >= weekendStartDate(race) && date <= race.date) {
      return { round: Number(race.round), view: date >= race.date ? 'post' : 'pre', kind: 'during-weekend' };
    }
  }

  const nextIndex = sorted.findIndex((race) => weekendStartDate(race) > date);
  if (nextIndex === 0) return { round: Number(sorted[0].round), view: 'pre', kind: 'before-season' };
  if (nextIndex > 0) return { round: Number(sorted[nextIndex].round), view: 'pre', kind: 'between-weekends' };

  const last = sorted[sorted.length - 1];
  return { round: Number(last.round), view: 'post', kind: 'after-season' };
}

/** The current calendar year, read once when the app loads. */
export const CURRENT_YEAR = new Date().getFullYear();

export function todayISO(): string {
  return dayjs().format('YYYY-MM-DD');
}
