import { describe, expect, it } from 'vitest';
import type { Constructor, Driver, QualifyingResult, RaceResult, RaceWithResults } from '../api/types';
import { driverSeasonStats, outcomeOf, teammateBattles } from './driverStats';

const team: Constructor = { constructorId: 'mercedes', url: '', name: 'Mercedes' };
const driver = (id: string): Driver => ({ driverId: id, url: '', givenName: id, familyName: id.toUpperCase() });

function result(id: string, position: number, positionText: string, extra: Partial<RaceResult> = {}): RaceResult {
  return {
    number: '1',
    position: String(position),
    positionText,
    points: '0',
    Driver: driver(id),
    Constructor: team,
    grid: '5',
    laps: '50',
    status: positionText === 'R' ? 'Retired' : 'Finished',
    ...extra,
  };
}

function race(round: number, extra: Partial<RaceWithResults>): RaceWithResults {
  return {
    season: '2024',
    round: String(round),
    url: '',
    raceName: `Race ${round}`,
    Circuit: {
      circuitId: 'c',
      url: '',
      circuitName: 'C',
      Location: { lat: '0', long: '0', locality: 'X', country: 'UK' },
    },
    date: '2024-03-01',
    ...extra,
  };
}

const quali = (id: string, position: number): QualifyingResult => ({
  number: '1',
  position: String(position),
  Driver: driver(id),
  Constructor: team,
});

const results = [
  race(1, {
    Results: [
      result('ham', 1, '1', { points: '25', grid: '3', FastestLap: { rank: '1' } }),
      result('rus', 2, '2', { points: '18', grid: '1' }),
    ],
  }),
  race(2, {
    Results: [
      result('rus', 4, '4', { points: '12' }),
      result('ham', 15, 'R', { grid: '2', laps: '10', FastestLap: { rank: '9' } }),
    ],
  }),
  race(3, {
    Results: [result('ham', 3, '3', { points: '15', grid: '8' }), result('rus', 9, '9', { points: '2' })],
  }),
  race(4, { Results: [result('ham', 2, '2', { points: '18' }), result('rus', 1, '1', { points: '25' })] }),
];
const qualifying = [
  race(1, { QualifyingResults: [quali('rus', 1), quali('ham', 3)] }),
  race(2, { QualifyingResults: [quali('ham', 1), quali('rus', 4)] }),
  race(3, { QualifyingResults: [quali('rus', 5), quali('ham', 8)] }),
];
const sprints = [
  race(3, { SprintResults: [result('ham', 1, '1', { points: '8' }), result('rus', 6, '6', { points: '3' })] }),
];

describe('outcomeOf', () => {
  it('reads the position letter', () => {
    expect(outcomeOf({ positionText: '12' })).toBe('finished');
    expect(outcomeOf({ positionText: 'R' })).toBe('dnf');
    expect(outcomeOf({ positionText: 'N' })).toBe('dnf');
    expect(outcomeOf({ positionText: 'D' })).toBe('dsq');
    expect(outcomeOf({ positionText: 'W' })).toBe('dns');
    expect(outcomeOf({ positionText: 'F' })).toBe('dnq');
  });
});

describe('driverSeasonStats', () => {
  const stats = driverSeasonStats('ham', { results, qualifying, sprints }, 3);

  it('only counts rounds up to the cutoff', () => {
    expect(stats.entries).toBe(3);
    expect(stats.rounds.map((r) => r.round)).toEqual([1, 2, 3]);
  });

  it('counts wins, podiums, DNFs and points finishes', () => {
    expect(stats.wins).toBe(1);
    expect(stats.podiums).toBe(2);
    expect(stats.dnfs).toBe(1);
    expect(stats.pointsFinishes).toBe(2);
    expect(stats.racePoints).toBe(40);
    expect(stats.bestFinish).toBe(1);
    expect(stats.avgFinish).toBe(2);
  });

  it('takes poles from qualifying, not the grid', () => {
    expect(stats.poles).toBe(1);
    expect(stats.frontRows).toBe(1);
  });

  it('counts places gained over classified finishes only', () => {
    // Round 1: 3 → 1 (+2); round 3: 8 → 3 (+5); the DNF doesn't count.
    expect(stats.placesGained).toBe(7);
    expect(stats.fastestLaps).toBe(1);
    expect(stats.lapsCompleted).toBe(110);
  });

  it('adds up sprints', () => {
    expect(stats.sprint).toEqual({ starts: 1, wins: 1, podiums: 1, points: 8 });
  });

  it('has no sprint or fastest-lap stats when there is no data', () => {
    const old = driverSeasonStats('rus', { results: [results[0]] }, 1);
    expect(old.sprint).toBeNull();
    expect(old.poles).toBe(1); // from the grid, as there is no qualifying data
  });
});

describe('teammateBattles', () => {
  it('records race, qualifying and points head-to-heads', () => {
    const [rec] = teammateBattles('ham', [{ constructor: team, results, qualifying, sprints }], 3);
    expect(rec.teammate.driverId).toBe('rus');
    expect([rec.raceAhead, rec.raceBehind]).toEqual([2, 1]);
    expect([rec.qualiAhead, rec.qualiBehind]).toEqual([1, 2]);
    expect([rec.points, rec.teammatePoints]).toEqual([48, 35]);
  });
});
