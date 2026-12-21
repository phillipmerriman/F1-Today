import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  fetchOpenF1Drivers,
  fetchOpenF1Races,
  fetchWikipediaPhoto,
  findOpenF1Driver,
  FIRST_OPENF1_SEASON,
  headshotUrl,
  pickSession,
  type DriverPhoto,
} from './photos';
import type { Driver } from './types';

// Photos don't change during a visit, and they're only a nice-to-have, so don't retry hard.
const photoQuery = { staleTime: Infinity, retry: 1 } as const;

/**
 * The best photo for a driver: F1's official headshot from OpenF1 when there
 * is one, otherwise (or if it fails to load) the photo from Wikipedia.
 * Call `onError` from the <img> so the next source is tried.
 */
export function useDriverPhoto(driver: Driver, season: number, date: string) {
  const tryOpenF1 = season >= FIRST_OPENF1_SEASON;
  const [failed, setFailed] = useState<Set<string>>(new Set());

  const races = useQuery({
    queryKey: ['openf1Races', season],
    queryFn: () => fetchOpenF1Races(season),
    enabled: tryOpenF1,
    ...photoQuery,
  });
  const session = races.data ? pickSession(races.data, date) : undefined;
  const drivers = useQuery({
    queryKey: ['openf1Drivers', session?.session_key],
    queryFn: () => fetchOpenF1Drivers(session!.session_key),
    enabled: !!session,
    ...photoQuery,
  });

  const match = drivers.data ? findOpenF1Driver(drivers.data, driver) : undefined;
  const headshot: DriverPhoto | null = match?.headshot_url
    ? { src: headshotUrl(match.headshot_url), source: 'Formula 1', cutout: true }
    : null;
  const openF1Settled =
    !tryOpenF1 || races.isError || (races.isSuccess && !session) || drivers.isError || drivers.isSuccess;
  const useHeadshot = !!headshot && !failed.has(headshot.src);

  const wiki = useQuery({
    queryKey: ['wikipediaPhoto', driver.driverId],
    queryFn: () => fetchWikipediaPhoto(driver),
    enabled: openF1Settled && !useHeadshot,
    ...photoQuery,
  });
  const wikiPhoto = wiki.data && !failed.has(wiki.data.src) ? wiki.data : null;

  const photo = useHeadshot ? headshot : wikiPhoto;
  const loading = !openF1Settled || (!useHeadshot && wiki.isPending && wiki.fetchStatus !== 'idle');

  return {
    photo,
    loading,
    onError: () => {
      if (photo) setFailed((prev) => new Set(prev).add(photo.src));
    },
  };
}
