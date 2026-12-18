import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import type { DriverStanding } from '../../api/types';
import { formatPoints } from '../../lib/format';

interface ChampionshipCardProps {
  driverId: string;
  standing?: DriverStanding;
  standings?: DriverStanding[];
  loading: boolean;
}

/** Championship position, points, and the gap to the leader (or the lead over second). */
export function ChampionshipCard({ driverId, standing, standings, loading }: ChampionshipCardProps) {
  if (loading) return <Skeleton variant="rounded" height={96} />;
  if (!standing || !standings) return null;

  const pos = standing.position ?? standing.positionText;
  const points = Number(standing.points);
  const leader = standings[0];
  const second = standings[1];
  let gap: string | null = null;
  if (leader && leader.Driver.driverId !== driverId) {
    gap = `${formatPoints(Number(leader.points) - points)} pts behind ${leader.Driver.familyName}`;
  } else if (second) {
    const lead = points - Number(second.points);
    gap =
      lead > 0
        ? `Leads ${second.Driver.familyName} by ${formatPoints(lead)} pts`
        : `Level with ${second.Driver.familyName}`;
  }

  return (
    <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2.5 }}>
      <Box sx={{ textAlign: 'center', minWidth: 64 }}>
        <Typography variant="overline" component="div" sx={{ color: 'primary.main', lineHeight: 1.2 }}>
          Championship
        </Typography>
        <Typography variant="h2" component="div" sx={{ fontSize: '2.4rem', lineHeight: 1 }}>
          {/^\d+$/.test(pos) ? `P${pos}` : pos}
        </Typography>
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '1.4rem', lineHeight: 1.1 }}>
          {formatPoints(points)} pts
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>
          {gap}
          {gap && ' · '}of {standings.length} drivers
        </Typography>
      </Box>
    </Paper>
  );
}
