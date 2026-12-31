import { describe, expect, it } from 'vitest';
import type { Constructor, Driver, QualifyingResult, RaceResult, RaceWithResults } from '../api/types';
import { teamSeasonStats } from './teamStats';

const team: Constructor = { constructorId: 'mclaren', url: '', name: 'McLaren' };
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
      result('nor', 1, '1', { points: '25', FastestLap: { rank: '1' } }),
      result('pia', 2, '2', { points: '18' }),
    ],
  }),
  race(2, { Results: [result('pia', 3, '3', { points: '15' }), result('nor', 18, 'R', { laps: '3' })] }),
  race(3, { Results: [result('nor', 5, '5', { points: '10' }), result('pia', 12, '12')] }),
];
const qualifying = [
  race(1, { QualifyingResults: [quali('nor', 1), quali('pia', 2)] }),
  race(2, { QualifyingResults: [quali('pia', 1), quali('nor', 6)] }),
  race(3, { QualifyingResults: [quali('nor', 4), quali('pia', 9)] }),
];
const sprints = [
  race(2, { SprintResults: [result('pia', 1, '1', { points: '8' }), result('nor', 4, '4', { points: '5' })] }),
];

describe('teamSeasonStats', () => {
  const stats = teamSeasonStats({ results, qualifying, sprints }, 2);

  it('only counts rounds up to the cutoff', () => {
    expect(stats.races).toBe(2);
    expect(stats.starts).toBe(4);
  });

  it('counts wins, podiums, one-twos and retirements across both cars', () => {
    expect(stats.wins).toBe(1);
    expect(stats.podiums).toBe(3);
    expect(stats.oneTwos).toBe(1);
    expect(stats.dnfs).toBe(1);
    expect(stats.fastestLaps).toBe(1);
  });

  it('takes poles and front-row lockouts from qualifying', () => {
    expect(stats.poles).toBe(2);
    expect(stats.frontRowLockouts).toBe(1);
  });

  it('adds up points, including sprints', () => {
    expect(stats.racePoints).toBe(58);
    expect(stats.sprint).toEqual({ wins: 1, podiums: 1, points: 13 });
    expect(stats.rounds[1].sprintPoints).toBe(13);
    expect(stats.doublePoints).toBe(1);
  });

  it('breaks the season down by driver, top scorer first', () => {
    expect(stats.drivers.map((d) => [d.driver.driverId, d.points, d.races, d.dnfs])).toEqual([
      ['pia', 41, 2, 0],
      ['nor', 30, 2, 1],
    ]);
  });

  it('lists each round best-placed car first', () => {
    expect(stats.rounds[1].cars.map((c) => c.driver.driverId)).toEqual(['pia', 'nor']);
  });
});
