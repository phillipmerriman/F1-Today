import type { ConstructorStanding, DriverStanding, MRResponse, Race, RaceWithResults } from './types';

/**
 * Jolpica is the community-run successor to the Ergast F1 API. It is free,
 * needs no key and allows browser (CORS) requests. You can point the app at
 * another Ergast-compatible server with VITE_F1_API_BASE.
 */
export const API_BASE: string = import.meta.env.VITE_F1_API_BASE ?? 'https://api.jolpi.ca/ergast/f1';

/*
 * Jolpica allows bursts of about 4 requests per second (and around 500 an
 * hour). A results page makes up to 7 requests at once, so requests are
 * spaced out here instead of risking HTTP 429 errors.
 */
const MAX_PER_WINDOW = 4;
const WINDOW_MS = 1100;
const recentStarts: number[] = [];

async function waitForSlot(): Promise<void> {
  for (;;) {
    const now = Date.now();
    while (recentStarts.length && now - recentStarts[0] > WINDOW_MS) recentStarts.shift();
    if (recentStarts.length < MAX_PER_WINDOW) {
      recentStarts.push(now);
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, WINDOW_MS - (now - recentStarts[0]) + 10));
  }
}

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const PAGE_SIZE = 100;

async function get(path: string, offset = 0): Promise<MRResponse> {
  await waitForSlot();
  const res = await fetch(`${API_BASE}/${path}.json?limit=${PAGE_SIZE}${offset ? `&offset=${offset}` : ''}`);
  if (!res.ok) {
    throw new ApiError(
      res.status,
      res.status === 429 ? 'The stats server is busy. Try again in a few seconds.' : `Request failed (${res.status})`,
    );
  }
  return (await res.json()) as MRResponse;
}

export async function fetchSchedule(season: number): Promise<Race[]> {
  const data = await get(`${season}`);
  return data.MRData.RaceTable?.Races ?? [];
}

async function fetchRace(season: number, round: number, resource: string): Promise<RaceWithResults | null> {
  const data = await get(`${season}/${round}/${resource}`);
  return data.MRData.RaceTable?.Races[0] ?? null;
}

/**
 * Every race for a results-type request, following pages. The API pages by
 * result row, so a race can be split across two pages; those are merged.
 */
async function getAllRaces(path: string): Promise<RaceWithResults[]> {
  const byRound = new Map<string, RaceWithResults>();
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const data = await get(path, offset);
    for (const race of data.MRData.RaceTable?.Races ?? []) {
      const seen = byRound.get(race.round);
      if (!seen) {
        byRound.set(race.round, race);
        continue;
      }
      seen.Results = [...(seen.Results ?? []), ...(race.Results ?? [])];
      seen.SprintResults = [...(seen.SprintResults ?? []), ...(race.SprintResults ?? [])];
      seen.QualifyingResults = [...(seen.QualifyingResults ?? []), ...(race.QualifyingResults ?? [])];
    }
    // Stop at the last page, and at a safety cap.
    if (offset + PAGE_SIZE >= Number(data.MRData.total) || offset >= 1000) break;
  }
  return [...byRound.values()].sort((a, b) => Number(a.round) - Number(b.round));
}

export type SeasonResource = 'results' | 'qualifying' | 'sprint';

/** One driver's results for a whole season, e.g. /2024/drivers/hamilton/results. */
export const fetchDriverSeason = (season: number, driverId: string, resource: SeasonResource) =>
  getAllRaces(`${season}/drivers/${encodeURIComponent(driverId)}/${resource}`);

/** Both (or all) of a team's drivers' results for a season, for teammate comparisons. */
export const fetchTeamSeason = (season: number, constructorId: string, resource: SeasonResource) =>
  getAllRaces(`${season}/constructors/${encodeURIComponent(constructorId)}/${resource}`);

export const fetchRaceResults = (season: number, round: number) => fetchRace(season, round, 'results');
export const fetchQualifying = (season: number, round: number) => fetchRace(season, round, 'qualifying');
export const fetchSprint = (season: number, round: number) => fetchRace(season, round, 'sprint');

/** Driver standings after `round`. Returns an empty list for round 0 (before the season starts). */
export async function fetchDriverStandings(season: number, round: number): Promise<DriverStanding[]> {
  if (round < 1) return [];
  const data = await get(`${season}/${round}/driverstandings`);
  return data.MRData.StandingsTable?.StandingsLists[0]?.DriverStandings ?? [];
}

/** Constructor standings after `round`. Before 1958 there was no constructors' championship, so the list is empty. */
export async function fetchConstructorStandings(season: number, round: number): Promise<ConstructorStanding[]> {
  if (round < 1) return [];
  const data = await get(`${season}/${round}/constructorstandings`);
  return data.MRData.StandingsTable?.StandingsLists[0]?.ConstructorStandings ?? [];
}
