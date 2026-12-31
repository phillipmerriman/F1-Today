import { describe, expect, it } from 'vitest';
import type { Race } from '../api/types';
import { isLater, isSafe, resultSessionsInOrder, roundShown } from './spoilers';

const at = (season: number, round: number) => ({ season, round });

describe('roundShown', () => {
  it('is the round before for "Going in", and this round for results', () => {
    expect(roundShown(2024, 6, 'pre')).toEqual(at(2024, 5));
    expect(roundShown(2024, 6, 'post')).toEqual(at(2024, 6));
    expect(roundShown(2024, 1, 'pre')).toBeNull();
  });
});

describe('isSafe', () => {
  it('allows anything when the shield is off', () => {
    expect(isSafe(at(2024, 10), null)).toBe(true);
  });
  it('allows races up to the last one watched, across seasons', () => {
    const watched = at(2024, 5);
    expect(isSafe(at(2024, 5), watched)).toBe(true);
    expect(isSafe(at(2023, 22), watched)).toBe(true);
    expect(isSafe(at(2024, 6), watched)).toBe(false);
    expect(isSafe(at(2025, 1), watched)).toBe(false);
    expect(isSafe(null, watched)).toBe(true);
  });
  it('orders rounds by season first', () => {
    expect(isLater(at(2025, 1), at(2024, 24))).toBe(true);
  });
});

function race(season: number, sessions: Partial<Race>): Race {
  return {
    season: String(season),
    round: '1',
    url: '',
    raceName: 'R',
    Circuit: {
      circuitId: 'c',
      url: '',
      circuitName: 'C',
      Location: { lat: '0', long: '0', locality: 'X', country: 'UK' },
    },
    date: '2024-05-05',
    time: '20:00:00Z',
    ...sessions,
  };
}

describe('resultSessionsInOrder', () => {
  it('puts the sprint first on a 2024-style sprint weekend', () => {
    const r = race(2024, {
      SprintQualifying: { date: '2024-05-03', time: '20:30:00Z' },
      Sprint: { date: '2024-05-04', time: '16:00:00Z' },
      Qualifying: { date: '2024-05-04', time: '20:00:00Z' },
    });
    expect(resultSessionsInOrder(r)).toEqual(['sprint', 'quali', 'race']);
  });
  it('puts qualifying first when it ran before the sprint (2021–22)', () => {
    const r = race(2022, {
      Qualifying: { date: '2022-04-22', time: '14:00:00Z' },
      Sprint: { date: '2022-04-23', time: '14:30:00Z' },
    });
    expect(resultSessionsInOrder(r)).toEqual(['quali', 'sprint', 'race']);
  });
  it('is qualifying then race on a normal weekend, and only the race before 1994', () => {
    expect(resultSessionsInOrder(race(2024, {}))).toEqual(['quali', 'race']);
    expect(resultSessionsInOrder(race(1985, {}))).toEqual(['race']);
  });
});
