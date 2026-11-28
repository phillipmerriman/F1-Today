import { describe, expect, it } from 'vitest';
import type { Race } from '../api/types';
import { getSessions, hasRaceFinished, resolveDate, weekendStartDate } from './weekend';

function race(round: number, date: string, fp1?: string, extra: Partial<Race> = {}): Race {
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
    date,
    time: '14:00:00Z',
    ...(fp1 ? { FirstPractice: { date: fp1, time: '11:30:00Z' } } : {}),
    ...extra,
  };
}

const season = [
  race(1, '2024-03-02', '2024-02-29'),
  race(2, '2024-03-09', '2024-03-07'),
  race(3, '2024-03-24', '2024-03-22'),
];

describe('weekendStartDate', () => {
  it('uses the first session when there is one', () => {
    expect(weekendStartDate(season[0])).toBe('2024-02-29');
  });
  it('assumes a Friday start for old races with only a race date', () => {
    expect(weekendStartDate(race(1, '1970-03-07'))).toBe('1970-03-05');
  });
});

describe('resolveDate', () => {
  it('picks round 1, pre, before the season', () => {
    expect(resolveDate('2024-01-10', season)).toEqual({ round: 1, view: 'pre', kind: 'before-season' });
  });
  it('picks the weekend, pre, on a practice day', () => {
    expect(resolveDate('2024-03-07', season)).toEqual({ round: 2, view: 'pre', kind: 'during-weekend' });
  });
  it('picks the weekend, post, on race day', () => {
    expect(resolveDate('2024-03-09', season)).toEqual({ round: 2, view: 'post', kind: 'during-weekend' });
  });
  it('picks the next weekend, pre, between weekends', () => {
    expect(resolveDate('2024-03-15', season)).toEqual({ round: 3, view: 'pre', kind: 'between-weekends' });
  });
  it('picks the last weekend, post, after the season', () => {
    expect(resolveDate('2024-12-25', season)).toEqual({ round: 3, view: 'post', kind: 'after-season' });
  });
  it('returns null for an empty schedule', () => {
    expect(resolveDate('2024-03-15', [])).toBeNull();
  });
});

describe('getSessions', () => {
  it('orders a sprint weekend by start time', () => {
    const r = race(6, '2024-05-05', '2024-05-03', {
      SprintQualifying: { date: '2024-05-03', time: '20:30:00Z' },
      Sprint: { date: '2024-05-04', time: '16:00:00Z' },
      Qualifying: { date: '2024-05-04', time: '20:00:00Z' },
    });
    expect(getSessions(r).map((s) => s.key)).toEqual(['fp1', 'sq', 'sprint', 'quali', 'race']);
  });
});

describe('hasRaceFinished', () => {
  it('is false during the race and true three hours after the start', () => {
    const r = season[0];
    expect(hasRaceFinished(r, new Date('2024-03-02T15:00:00Z'))).toBe(false);
    expect(hasRaceFinished(r, new Date('2024-03-02T17:30:00Z'))).toBe(true);
  });
});
