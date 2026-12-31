import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { formatPoints } from '../lib/format';

export interface ChampionshipRow {
  id: string;
  /** Short name for the gap line, e.g. "Verstappen" or "McLaren". */
  name: string;
  position: string;
  points: string;
}

interface ChampionshipCardProps {
  /** The driver or team this card is about. */
  id: string;
  standings?: ChampionshipRow[];
  /** "drivers" or "teams", for "of 20 drivers". */
  entrants: string;
  loading: boolean;
}

/** Championship position, points, and the gap to the leader (or the lead over second). */
export function ChampionshipCard({ id, standings, entrants, loading }: ChampionshipCardProps) {
  if (loading) return <Skeleton variant="rounded" height={96} />;
  const standing = standings?.find((s) => s.id === id);
  if (!standing || !standings) return null;

  const pos = standing.position;
  const points = Number(standing.points);
  const [leader, second] = standings;
  let gap: string | null = null;
  if (leader && leader.id !== id) {
    gap = `${formatPoints(Number(leader.points) - points)} pts behind ${leader.name}`;
  } else if (second) {
    const lead = points - Number(second.points);
    gap = lead > 0 ? `Leads ${second.name} by ${formatPoints(lead)} pts` : `Level with ${second.name}`;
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
          {gap && ' · '}of {standings.length} {entrants}
        </Typography>
      </Box>
    </Paper>
  );
}
