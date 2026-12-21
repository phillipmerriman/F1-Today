import { useQuery } from '@tanstack/react-query';
import {
  fetchConstructorStandings,
  fetchDriverSeason,
  fetchTeamSeason,
  type SeasonResource,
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
  driverSeason: (season: number, driverId: string, resource: SeasonResource) =>
    ['driverSeason', season, driverId, resource] as const,
  teamSeason: (season: number, constructorId: string, resource: SeasonResource) =>
    ['teamSeason', season, constructorId, resource] as const,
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

/** A driver's results, qualifying or sprints for a whole season (one request, cached). */
export function useDriverSeason(season: number, driverId: string, resource: SeasonResource, enabled = true) {
  return useQuery({
    queryKey: queryKeys.driverSeason(season, driverId, resource),
    queryFn: () => fetchDriverSeason(season, driverId, resource),
    enabled,
  });
}

/** A team's results or qualifying for a whole season. */
export function useTeamSeason(season: number, constructorId: string, resource: SeasonResource, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teamSeason(season, constructorId, resource),
    queryFn: () => fetchTeamSeason(season, constructorId, resource),
    enabled,
  });
}
