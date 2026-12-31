/*
 * Season stats for one team (constructor), worked out from the API's raw
 * results for all of its cars. Like driverStats, everything stops at a
 * `throughRound` cutoff so the numbers are as they stood at that weekend.
 */
import type { Driver, RaceResult, RaceWithResults } from '../api/types';
import { outcomeOf, type Outcome } from './driverStats';

/** One car's race. */
export interface CarResult {
  driver: Driver;
  /** Starting position; 0 means a pit-lane start. Null if unknown. */
  grid: number | null;
  /** Finishing position for classified finishers, otherwise null. */
  finish: number | null;
  /** The API's overall order, which also ranks retirements; used for sorting. */
  order: number;
  outcome: Outcome;
  status: string;
  laps: number;
  points: number;
  fastestLap: boolean;
}

/** One race weekend from the team's point of view. */
export interface TeamRoundLine {
  round: number;
  raceName: string;
  country: string;
  /** The team's cars, best-placed first. */
  cars: CarResult[];
  racePoints: number;
  sprintPoints: number;
}

/** One driver's contribution to the team's season. */
export interface TeamDriverLine {
  driver: Driver;
  races: number;
  /** Race and sprint points scored for this team. */
  points: number;
  wins: number;
  podiums: number;
  bestFinish: number | null;
  dnfs: number;
}

export interface TeamSeasonStats {
  rounds: TeamRoundLine[];
  races: number;
  /** Cars started, across all rounds. */
  starts: number;
  wins: number;
  /** Podium finishes, counting each car. */
  podiums: number;
  /** Races where the team finished first and second. */
  oneTwos: number;
  poles: number;
  /** Qualifying sessions where the team took the whole front row. */
  frontRowLockouts: number;
  /** Races where at least one car scored. */
  pointsRaces: number;
  /** Races where two or more cars scored. */
  doublePoints: number;
  /** Retirements, counting each car. */
  dnfs: number;
  dsqs: number;
  /** Null when the season has no fastest-lap data (before 2004). */
  fastestLaps: number | null;
  bestFinish: number | null;
  avgFinish: number | null;
  racePoints: number;
  /** Null when there were no sprints up to the cutoff. */
  sprint: { wins: number; podiums: number; points: number } | null;
  drivers: TeamDriverLine[];
}

function carOf(r: RaceResult): CarResult {
  const outcome = outcomeOf(r);
  return {
    driver: r.Driver,
    grid: r.grid === '' || r.grid == null ? null : Number(r.grid),
    finish: outcome === 'finished' ? Number(r.positionText) : null,
    order: Number(r.position),
    outcome,
    status: r.status,
    laps: Number(r.laps) || 0,
    points: Number(r.points),
    fastestLap: r.FastestLap?.rank === '1',
  };
}

function upTo(races: RaceWithResults[] | undefined, throughRound: number): RaceWithResults[] {
  return (races ?? []).filter((r) => Number(r.round) <= throughRound);
}

interface TeamSeasonData {
  results?: RaceWithResults[];
  qualifying?: RaceWithResults[];
  sprints?: RaceWithResults[];
}

export function teamSeasonStats(data: TeamSeasonData, throughRound: number): TeamSeasonStats {
  const sprintRaces = upTo(data.sprints, throughRound);
  const sprintPointsByRound = new Map(
    sprintRaces.map((r) => [Number(r.round), (r.SprintResults ?? []).reduce((sum, s) => sum + Number(s.points), 0)]),
  );

  const rounds: TeamRoundLine[] = upTo(data.results, throughRound)
    .filter((race) => race.Results?.length)
    .map((race) => {
      const cars = race.Results!.map(carOf).sort((a, b) => a.order - b.order);
      return {
        round: Number(race.round),
        raceName: race.raceName,
        country: race.Circuit.Location.country,
        cars,
        racePoints: cars.reduce((sum, c) => sum + c.points, 0),
        sprintPoints: sprintPointsByRound.get(Number(race.round)) ?? 0,
      };
    });

  const cars = rounds.flatMap((l) => l.cars);
  const started = cars.filter((c) => c.outcome !== 'dns' && c.outcome !== 'dnq');
  const finishes = cars.flatMap((c) => (c.finish != null ? [c.finish] : []));

  // Poles and front rows come from qualifying; without qualifying data, from the grid.
  const quali = new Map(
    upTo(data.qualifying, throughRound).map((r) => [
      Number(r.round),
      (r.QualifyingResults ?? []).map((q) => Number(q.position)),
    ]),
  );
  const startSpots = (l: TeamRoundLine) =>
    quali.get(l.round) ?? l.cars.flatMap((c) => (c.grid && c.grid > 0 ? [c.grid] : []));

  const hasFastestLapData = (data.results ?? []).some((race) => race.Results?.some((r) => r.FastestLap));

  // Per-driver lines, with sprint points added in.
  const byDriver = new Map<string, TeamDriverLine>();
  for (const l of rounds) {
    const seenThisRound = new Set<string>();
    for (const c of l.cars) {
      let line = byDriver.get(c.driver.driverId);
      if (!line) {
        line = { driver: c.driver, races: 0, points: 0, wins: 0, podiums: 0, bestFinish: null, dnfs: 0 };
        byDriver.set(c.driver.driverId, line);
      }
      // With shared drives (1950s) a driver can have two cars in one race; count the race once.
      if (!seenThisRound.has(c.driver.driverId)) line.races++;
      seenThisRound.add(c.driver.driverId);
      line.points += c.points;
      if (c.finish === 1) line.wins++;
      if (c.finish != null && c.finish <= 3) line.podiums++;
      if (c.finish != null && (line.bestFinish == null || c.finish < line.bestFinish)) line.bestFinish = c.finish;
      if (c.outcome === 'dnf') line.dnfs++;
    }
  }
  const sprintCars = sprintRaces.flatMap((r) => r.SprintResults ?? []);
  for (const s of sprintCars) {
    const line = byDriver.get(s.Driver.driverId);
    if (line) line.points += Number(s.points);
  }

  return {
    rounds,
    races: rounds.length,
    starts: started.length,
    wins: finishes.filter((p) => p === 1).length,
    podiums: finishes.filter((p) => p <= 3).length,
    oneTwos: rounds.filter((l) => l.cars.some((c) => c.finish === 1) && l.cars.some((c) => c.finish === 2)).length,
    poles: rounds.filter((l) => startSpots(l).includes(1)).length,
    frontRowLockouts: rounds.filter((l) => {
      const spots = startSpots(l);
      return spots.includes(1) && spots.includes(2);
    }).length,
    pointsRaces: rounds.filter((l) => l.racePoints + l.sprintPoints > 0).length,
    doublePoints: rounds.filter((l) => l.cars.filter((c) => c.points > 0).length >= 2).length,
    dnfs: cars.filter((c) => c.outcome === 'dnf').length,
    dsqs: cars.filter((c) => c.outcome === 'dsq').length,
    fastestLaps: hasFastestLapData ? cars.filter((c) => c.fastestLap).length : null,
    bestFinish: finishes.length ? Math.min(...finishes) : null,
    avgFinish: finishes.length ? finishes.reduce((a, b) => a + b, 0) / finishes.length : null,
    racePoints: rounds.reduce((sum, l) => sum + l.racePoints, 0),
    sprint: sprintCars.length
      ? {
          wins: sprintCars.filter((s) => s.positionText === '1').length,
          podiums: sprintCars.filter((s) => /^[123]$/.test(s.positionText)).length,
          points: sprintCars.reduce((sum, s) => sum + Number(s.points), 0),
        }
      : null,
    drivers: [...byDriver.values()].sort((a, b) => b.points - a.points || b.races - a.races),
  };
}
