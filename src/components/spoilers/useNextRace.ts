import { useSchedule } from '../../api/queries';
import type { Race } from '../../api/types';
import type { RoundRef } from '../../lib/spoilers';
import { useSpoilerSettings } from '../../lib/spoilerSettings';

/**
 * With the spoiler shield on: the last race watched and the next one to
 * watch (the first round of the next season after a season's final).
 */
export function useWatchedRaces(): { watched: RoundRef | null; watchedRace?: Race; next?: RoundRef; nextRace?: Race } {
  const { watched } = useSpoilerSettings();
  const schedule = useSchedule(watched?.season);
  const afterFinal = !!watched && !!schedule.data && watched.round >= schedule.data.length;
  const nextSchedule = useSchedule(afterFinal ? watched!.season + 1 : undefined);
  if (!watched) return { watched: null };

  const watchedRace = schedule.data?.find((r) => Number(r.round) === watched.round);
  if (!schedule.data) return { watched, watchedRace };
  const next = afterFinal
    ? { season: watched.season + 1, round: 1 }
    : { season: watched.season, round: watched.round + 1 };
  const nextRace = (afterFinal ? nextSchedule.data : schedule.data)?.find((r) => Number(r.round) === next.round);
  return { watched, watchedRace, next: nextRace ? next : undefined, nextRace };
}
