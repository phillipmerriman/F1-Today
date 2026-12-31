/*
 * Spoiler rules. The point of the app is to catch up without seeing results
 * you haven't watched yet, so every view knows which race it would give away.
 */
import type { Race } from '../api/types';
import { getSessions, type WeekendView } from './weekend';

export interface RoundRef {
  season: number;
  round: number;
}

/** True if `a` comes after `b`. */
export function isLater(a: RoundRef, b: RoundRef): boolean {
  return a.season !== b.season ? a.season > b.season : a.round > b.round;
}

/**
 * The latest race whose result a view shows, or null if it shows none.
 * "Going in" shows the standings and podium from the round before;
 * "Weekend results" shows this round.
 */
export function roundShown(season: number, round: number, view: WeekendView): RoundRef | null {
  if (view === 'post') return { season, round };
  return round > 1 ? { season, round: round - 1 } : null;
}

/** With the spoiler shield on, a race counts as safe once it's on or before the last race watched. */
export function isSafe(shown: RoundRef | null, watched: RoundRef | null): boolean {
  if (!shown || !watched) return true;
  return !isLater(shown, watched);
}

/** Detailed qualifying results start in 1994; before that the results tabs open on the race. */
const FIRST_QUALIFYING_SEASON = 1994;

export type ResultTab = 'sprint' | 'quali' | 'race';

/**
 * The weekend's result sessions in the order they ran, so the results open
 * on the first session (qualifying or the sprint) rather than the race.
 */
export function resultSessionsInOrder(race: Race): ResultTab[] {
  const order = getSessions(race)
    .map((s) => s.key)
    .filter((k): k is 'sprint' | 'quali' => k === 'sprint' || k === 'quali');
  const before: ResultTab[] = [];
  if (Number(race.season) >= FIRST_QUALIFYING_SEASON) {
    for (const k of order) if (!before.includes(k)) before.push(k);
    if (!before.includes('quali')) before.unshift('quali');
  }
  if (race.Sprint && !before.includes('sprint')) before.push('sprint');
  return [...before, 'race'];
}
