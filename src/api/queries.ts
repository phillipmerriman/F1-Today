import { useQuery } from '@tanstack/react-query';
import {
  fetchConstructorStandings,
  fetchDriverStandings,
  fetchQualifying,
  fetchRaceResults,
  fetchSchedule,
  fetchSprint,
} from './client';

export const queryKeys = {
  schedule: (season: number) => ['schedule', season] as const,
  results: (season: number, round: number) => ['results', season, round] as const,
  qualifying: (season: number, round: number) => ['qualifying', season, round] as const,
  sprint: (season: number, round: number) => ['sprint', season, round] as const,
  driverStandings: (season: number, round: number) => ['driverStandings', season, round] as const,
  constructorStandings: (season: number, round: number) => ['constructorStandings', season, round] as const,
};

export const scheduleQuery = (season: number) => ({
  queryKey: queryKeys.schedule(season),
  queryFn: () => fetchSchedule(season),
});

export function useSchedule(season: number | undefined) {
  return useQuery({ ...scheduleQuery(season ?? 0), enabled: !!season });
}

export function useRaceResults(season: number, round: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.results(season, round),
    queryFn: () => fetchRaceResults(season, round),
    enabled: enabled && round > 0,
  });
}

export function useQualifying(season: number, round: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.qualifying(season, round),
    queryFn: () => fetchQualifying(season, round),
    enabled: enabled && round > 0,
  });
}

export function useSprint(season: number, round: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.sprint(season, round),
    queryFn: () => fetchSprint(season, round),
    enabled: enabled && round > 0,
  });
}

export function useDriverStandings(season: number, round: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.driverStandings(season, round),
    queryFn: () => fetchDriverStandings(season, round),
    enabled,
  });
}

export function useConstructorStandings(season: number, round: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.constructorStandings(season, round),
    queryFn: () => fetchConstructorStandings(season, round),
    enabled,
  });
}
