import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useQueries } from '@tanstack/react-query';
import { fetchTeamSeason, type SeasonResource } from '../../api/client';
import { queryKeys } from '../../api/queries';
import type { Constructor } from '../../api/types';
import { LoadingRows } from '../../components/QueryState';
import { SectionCard } from '../../components/SectionCard';
import { TeamStripe } from '../../components/TeamStripe';
import { teammateBattles, type TeammateRecord } from '../../lib/driverStats';
import { formatPoints } from '../../lib/format';
import { getTeamColor } from '../../theme';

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

function Battle({ rec, driverName }: { rec: TeammateRecord; driverName: string }) {
  const rows: { label: string; mine: number; theirs: number; format?: (n: number) => string }[] = [];
  if (rec.qualifyings) rows.push({ label: 'Qualifying', mine: rec.qualiAhead, theirs: rec.qualiBehind });
  if (rec.races) rows.push({ label: 'Race', mine: rec.raceAhead, theirs: rec.raceBehind });
  rows.push({ label: 'Points', mine: rec.points, theirs: rec.teammatePoints, format: formatPoints });

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <TeamStripe constructorId={rec.constructor.constructorId} height={20} />
        <Typography sx={{ fontWeight: 700, textTransform: 'uppercase', flex: 1, minWidth: 0 }} noWrap>
          {driverName}
        </Typography>
        <Typography variant="caption" sx={{ flexShrink: 0 }}>
          vs
        </Typography>
        <Typography
          sx={{ fontWeight: 700, textTransform: 'uppercase', flex: 1, minWidth: 0, textAlign: 'right' }}
          noWrap
        >
          {rec.teammate.familyName}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {rows.map((row) => (
          <SplitBar key={row.label} {...row} color={getTeamColor(rec.constructor.constructorId)} />
        ))}
      </Box>
    </Box>
  );
}

interface SplitBarProps {
  label: string;
  mine: number;
  theirs: number;
  color: string;
  format?: (n: number) => string;
}

/**
 * Two numbers as a split bar: this driver on the left in the team colour,
 * the teammate on the right in grey. Both sides are labelled, so colour
 * isn't the only cue.
 */
function SplitBar({ label, mine, theirs, color, format = String }: SplitBarProps) {
  const total = mine + theirs;
  const share = total ? (mine / total) * 100 : 50;
  return (
    <Box role="img" aria-label={`${label}: ${format(mine)} to ${format(theirs)}`}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Typography sx={{ fontWeight: mine > theirs ? 900 : 600, fontSize: '1.05rem', minWidth: 40 }}>
          {format(mine)}
        </Typography>
        <Typography variant="caption" sx={{ fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          {label}
        </Typography>
        <Typography
          sx={{ fontWeight: theirs > mine ? 900 : 600, fontSize: '1.05rem', minWidth: 40, textAlign: 'right' }}
        >
          {format(theirs)}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: '2px', height: 8, mt: 0.25 }}>
        {mine > 0 && <Box sx={{ width: `${share}%`, bgcolor: color, borderRadius: theirs > 0 ? '4px 0 0 4px' : 4 }} />}
        {theirs > 0 && (
          <Box
            sx={(t) => ({ flex: 1, bgcolor: t.f1.colors.border.strong, borderRadius: mine > 0 ? '0 4px 4px 0' : 4 })}
          />
        )}
        {total === 0 && <Box sx={(t) => ({ flex: 1, bgcolor: t.f1.colors.border.subtle, borderRadius: 4 })} />}
      </Box>
    </Box>
  );
}
