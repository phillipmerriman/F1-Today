/*
 * Season stats for one driver, worked out from the API's raw results. Every
 * function takes a `throughRound` cutoff, so the numbers are as they stood
 * at the weekend being viewed.
 */
import type { Constructor, Driver, QualifyingResult, RaceResult, RaceWithResults } from '../api/types';

/** How a race ended for a driver. */
export type Outcome = 'finished' | 'dnf' | 'dsq' | 'dns' | 'dnq';

/**
 * The API's `positionText` is a number for classified finishers and a letter
 * otherwise: R retired, N not classified, D disqualified, E excluded,
 * W withdrawn (did not start), F failed to qualify.
 */
export function outcomeOf(r: Pick<RaceResult, 'positionText'>): Outcome {
  const p = r.positionText;
  if (/^\d+$/.test(p)) return 'finished';
  if (p === 'D' || p === 'E') return 'dsq';
  if (p === 'W') return 'dns';
  if (p === 'F') return 'dnq';
  return 'dnf';
}

export const OUTCOME_LABELS: Record<Outcome, string> = {
  finished: '',
  dnf: 'DNF',
  dsq: 'DSQ',
  dns: 'DNS',
  dnq: 'DNQ',
};

/** One race weekend from the driver's point of view. */
export interface RoundLine {
  round: number;
  raceName: string;
  country: string;
  constructor: Constructor;
  /** Starting position; 0 means a pit-lane start. Null if unknown. */
  grid: number | null;
  /** Qualifying position, when qualifying data exists. */
  qualifying: number | null;
  /** Finishing position for classified finishers, otherwise null. */
  finish: number | null;
  outcome: Outcome;
  status: string;
  laps: number;
  /** Race points (sprint points are separate). */
  points: number;
  fastestLap: boolean;
  sprint: { finish: number | null; outcome: Outcome; points: number } | null;
}

export interface SprintStats {
  starts: number;
  wins: number;
  podiums: number;
  points: number;
}

export interface DriverSeasonStats {
  rounds: RoundLine[];
  /** Races entered, including DNS and DNQ. */
  entries: number;
  starts: number;
  wins: number;
  podiums: number;
  pointsFinishes: number;
  dnfs: number;
  dsqs: number;
  /** Did not start or did not qualify. */
  nonStarts: number;
  poles: number;
  frontRows: number;
  /** Null when the season has no fastest-lap data (before 2004). */
  fastestLaps: number | null;
  bestFinish: number | null;
  avgFinish: number | null;
  avgGrid: number | null;
  avgQualifying: number | null;
  /** Net places gained from grid to flag, over classified finishes that didn't start from the pit lane. */
  placesGained: number;
  lapsCompleted: number;
  racePoints: number;
  /** Null when there were no sprints up to the cutoff. */
  sprint: SprintStats | null;
}

/**
 * A driver's own results. With shared drives (1950s) a driver can have two
 * entries in one race; the best-placed one counts, and points are added up.
 */
function ownResult(results: RaceResult[] | undefined, driverId: string): { best: RaceResult; points: number } | null {
  const mine = (results ?? []).filter((r) => r.Driver.driverId === driverId);
  if (!mine.length) return null;
  const best = mine.reduce((a, b) => (Number(b.position) < Number(a.position) ? b : a));
  return { best, points: mine.reduce((sum, r) => sum + Number(r.points), 0) };
}

function ownQualifying(results: QualifyingResult[] | undefined, driverId: string): number | null {
  const q = (results ?? []).find((r) => r.Driver.driverId === driverId);
  return q ? Number(q.position) : null;
}

function upTo(races: RaceWithResults[] | undefined, throughRound: number): RaceWithResults[] {
  return (races ?? []).filter((r) => Number(r.round) <= throughRound);
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}

interface SeasonData {
  results?: RaceWithResults[];
  qualifying?: RaceWithResults[];
  sprints?: RaceWithResults[];
}

export function driverSeasonStats(driverId: string, data: SeasonData, throughRound: number): DriverSeasonStats {
  const quali = new Map(
    upTo(data.qualifying, throughRound).map((r) => [r.round, ownQualifying(r.QualifyingResults, driverId)]),
  );
  const sprints = new Map(
    upTo(data.sprints, throughRound).map((r) => [r.round, ownResult(r.SprintResults, driverId)] as const),
  );

  const rounds: RoundLine[] = [];
  for (const race of upTo(data.results, throughRound)) {
    const own = ownResult(race.Results, driverId);
    if (!own) continue;
    const r = own.best;
    const outcome = outcomeOf(r);
    const sprint = sprints.get(race.round);
    rounds.push({
      round: Number(race.round),
      raceName: race.raceName,
      country: race.Circuit.Location.country,
      constructor: r.Constructor,
      grid: r.grid === '' || r.grid == null ? null : Number(r.grid),
      qualifying: quali.get(race.round) ?? null,
      finish: outcome === 'finished' ? Number(r.positionText) : null,
      outcome,
      status: r.status,
      laps: Number(r.laps) || 0,
      points: own.points,
      fastestLap: r.FastestLap?.rank === '1',
      sprint: sprint
        ? {
            finish: outcomeOf(sprint.best) === 'finished' ? Number(sprint.best.positionText) : null,
            outcome: outcomeOf(sprint.best),
            points: sprint.points,
          }
        : null,
    });
  }

  const started = rounds.filter((l) => l.outcome !== 'dns' && l.outcome !== 'dnq');
  const finishes = rounds.flatMap((l) => (l.finish != null ? [l.finish] : []));
  // A pole is P1 in qualifying; for races without qualifying data, P1 on the grid.
  const startSpot = (l: RoundLine) => l.qualifying ?? (l.grid && l.grid > 0 ? l.grid : null);
  const hasFastestLapData = (data.results ?? []).some((race) => race.Results?.some((r) => r.FastestLap));

  const sprintLines = rounds.flatMap((l) => (l.sprint ? [l.sprint] : []));
  // Sprints can exist for rounds whose race result isn't in yet (a weekend in progress).
  for (const [round, s] of sprints) {
    if (s && !rounds.some((l) => String(l.round) === round)) {
      const outcome = outcomeOf(s.best);
      sprintLines.push({
        finish: outcome === 'finished' ? Number(s.best.positionText) : null,
        outcome,
        points: s.points,
      });
    }
  }

  return {
    rounds,
    entries: rounds.length,
    starts: started.length,
    wins: finishes.filter((p) => p === 1).length,
    podiums: finishes.filter((p) => p <= 3).length,
    pointsFinishes: rounds.filter((l) => l.points > 0).length,
    dnfs: rounds.filter((l) => l.outcome === 'dnf').length,
    dsqs: rounds.filter((l) => l.outcome === 'dsq').length,
    nonStarts: rounds.length - started.length,
    poles: rounds.filter((l) => startSpot(l) === 1).length,
    frontRows: rounds.filter((l) => {
      const s = startSpot(l);
      return s === 1 || s === 2;
    }).length,
    fastestLaps: hasFastestLapData ? rounds.filter((l) => l.fastestLap).length : null,
    bestFinish: finishes.length ? Math.min(...finishes) : null,
    avgFinish: average(finishes),
    avgGrid: average(started.flatMap((l) => (l.grid && l.grid > 0 ? [l.grid] : []))),
    avgQualifying: average(rounds.flatMap((l) => (l.qualifying != null ? [l.qualifying] : []))),
    placesGained: rounds.reduce(
      (sum, l) => (l.finish != null && l.grid && l.grid > 0 ? sum + (l.grid - l.finish) : sum),
      0,
    ),
    lapsCompleted: rounds.reduce((sum, l) => sum + l.laps, 0),
    racePoints: rounds.reduce((sum, l) => sum + l.points, 0),
    sprint: sprintLines.length
      ? {
          starts: sprintLines.filter((s) => s.outcome !== 'dns' && s.outcome !== 'dnq').length,
          wins: sprintLines.filter((s) => s.finish === 1).length,
          podiums: sprintLines.filter((s) => s.finish != null && s.finish <= 3).length,
          points: sprintLines.reduce((sum, s) => sum + s.points, 0),
        }
      : null,
  };
}

/** The constructors a driver raced for up to the cutoff, in the order they first drove for them. */
export function constructorsOf(rounds: RoundLine[]): Constructor[] {
  const seen = new Map<string, Constructor>();
  for (const l of rounds)
    if (!seen.has(l.constructor.constructorId)) seen.set(l.constructor.constructorId, l.constructor);
  return [...seen.values()];
}

/** Head-to-head record against one teammate. */
export interface TeammateRecord {
  teammate: Driver;
  constructor: Constructor;
  /** Races both drivers started. */
  races: number;
  raceAhead: number;
  raceBehind: number;
  /** Qualifying sessions both drivers took part in. */
  qualifyings: number;
  qualiAhead: number;
  qualiBehind: number;
  /** Race and sprint points in the rounds they were teammates. */
  points: number;
  teammatePoints: number;
}

interface TeamData {
  constructor: Constructor;
  results?: RaceWithResults[];
  qualifying?: RaceWithResults[];
  sprints?: RaceWithResults[];
}

/**
 * Head-to-heads against each teammate, most frequent teammate first. In a
 * race, the driver classified higher wins; a retirement loses to a finish,
 * and the API's `position` already orders retirements by laps completed.
 */
export function teammateBattles(driverId: string, teams: TeamData[], throughRound: number): TeammateRecord[] {
  const records = new Map<string, TeammateRecord>();
  const recordFor = (teammate: Driver, constructor: Constructor) => {
    const key = `${constructor.constructorId}:${teammate.driverId}`;
    let rec = records.get(key);
    if (!rec) {
      rec = {
        teammate,
        constructor,
        races: 0,
        raceAhead: 0,
        raceBehind: 0,
        qualifyings: 0,
        qualiAhead: 0,
        qualiBehind: 0,
        points: 0,
        teammatePoints: 0,
      };
      records.set(key, rec);
    }
    return rec;
  };

  for (const team of teams) {
    for (const race of upTo(team.results, throughRound)) {
      const mine = ownResult(race.Results, driverId);
      if (!mine) continue;
      const others = new Set((race.Results ?? []).map((r) => r.Driver.driverId).filter((id) => id !== driverId));
      for (const otherId of others) {
        const theirs = ownResult(race.Results, otherId)!;
        const rec = recordFor(theirs.best.Driver, team.constructor);
        rec.points += mine.points;
        rec.teammatePoints += theirs.points;
        const bothStarted = [mine.best, theirs.best].every((r) => !['dns', 'dnq'].includes(outcomeOf(r)));
        if (!bothStarted) continue;
        rec.races++;
        if (Number(mine.best.position) < Number(theirs.best.position)) rec.raceAhead++;
        else rec.raceBehind++;
      }
    }

    for (const race of upTo(team.sprints, throughRound)) {
      const mine = ownResult(race.SprintResults, driverId);
      if (!mine) continue;
      for (const r of race.SprintResults ?? []) {
        if (r.Driver.driverId === driverId) continue;
        const rec = recordFor(r.Driver, team.constructor);
        rec.points += mine.points;
        rec.teammatePoints += Number(r.points);
      }
    }

    for (const race of upTo(team.qualifying, throughRound)) {
      const mine = ownQualifying(race.QualifyingResults, driverId);
      if (mine == null) continue;
      for (const q of race.QualifyingResults ?? []) {
        if (q.Driver.driverId === driverId) continue;
        const rec = recordFor(q.Driver, team.constructor);
        rec.qualifyings++;
        if (mine < Number(q.position)) rec.qualiAhead++;
        else rec.qualiBehind++;
      }
    }
  }

  return [...records.values()]
    .filter((r) => r.races > 0 || r.qualifyings > 0)
    .sort((a, b) => b.races + b.qualifyings - (a.races + a.qualifyings));
}
