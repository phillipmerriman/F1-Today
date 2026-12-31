import Box from '@mui/material/Box';
import { useQueries } from '@tanstack/react-query';
import { fetchTeamSeason, type SeasonResource } from '../../api/client';
import { queryKeys } from '../../api/queries';
import type { Constructor } from '../../api/types';
import { LoadingRows } from '../../components/QueryState';
import { SectionCard } from '../../components/SectionCard';
import { Battle } from '../../components/HeadToHead';
import { teammateBattles } from '../../lib/driverStats';

interface TeammateCardProps {
  season: number;
  driverId: string;
  driverName: string;
  constructors: Constructor[];
  cutoff: number;
}

/** Head-to-head against each teammate: qualifying, race and points. */
export function TeammateCard({ season, driverId, driverName, constructors, cutoff }: TeammateCardProps) {
  const resources: SeasonResource[] = [
    'results',
    ...(season >= 1994 ? ['qualifying' as const] : []),
    ...(season >= 2021 ? ['sprint' as const] : []),
  ];
  const queries = useQueries({
    queries: constructors.flatMap((c) =>
      resources.map((resource) => ({
        queryKey: queryKeys.teamSeason(season, c.constructorId, resource),
        queryFn: () => fetchTeamSeason(season, c.constructorId, resource),
      })),
    ),
  });

  if (queries.some((q) => q.isPending)) return <LoadingRows rows={3} />;
  // The teammate comparison is a bonus; if it fails, leave it out rather than show an error.
  if (queries.some((q) => q.isError)) return null;

  const teams = constructors.map((constructor, i) => {
    const data = (resource: SeasonResource) => queries[i * resources.length + resources.indexOf(resource)]?.data;
    return {
      constructor,
      results: data('results'),
      qualifying: resources.includes('qualifying') ? data('qualifying') : undefined,
      sprints: resources.includes('sprint') ? data('sprint') : undefined,
    };
  });
  const records = teammateBattles(driverId, teams, cutoff);
  if (!records.length) return null;

  return (
    <SectionCard title="Teammate battle">
      <Box sx={{ px: 2, pb: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {records.map((rec) => (
          <Battle key={`${rec.constructor.constructorId}-${rec.teammate.driverId}`} rec={rec} driverName={driverName} />
        ))}
      </Box>
    </SectionCard>
  );
}
