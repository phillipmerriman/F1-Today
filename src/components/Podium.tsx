import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { RaceResult } from '../api/types';
import { getTeamColor } from '../theme';
import { driverLinkSx, useDriverLink } from './driverLink';

interface PodiumProps {
  results: RaceResult[];
}

/** The top three, laid out P2 – P1 – P3 with P1 raised. */
export function Podium({ results }: PodiumProps) {
  const top = results.slice(0, 3);
  if (top.length < 3) return null;
  const order = [top[1], top[0], top[2]];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: { xs: 1, sm: 2 }, alignItems: 'end' }}>
      {order.map((r) => (
        <PodiumStep key={r.Driver.driverId} result={r} />
      ))}
    </Box>
  );
}

function PodiumStep({ result: r }: { result: RaceResult }) {
  const pos = Number(r.position);
  const link = useDriverLink(r.Driver.driverId);
  return (
    <Box
      {...link}
      sx={(t) => {
        const medal = [t.f1.colors.podium.first, t.f1.colors.podium.second, t.f1.colors.podium.third][pos - 1];
        return {
          bgcolor: t.f1.colors.background.elevated,
          borderTop: `4px solid ${getTeamColor(r.Constructor.constructorId)}`,
          borderTopRightRadius: t.f1.radii.lg,
          p: { xs: 1.25, sm: 2 },
          pt: pos === 1 ? { xs: 3, sm: 4 } : { xs: 1.75, sm: 2.5 },
          minWidth: 0,
          display: 'block',
          ...driverLinkSx,
          '& .pos': { color: medal },
        };
      }}
    >
      <Typography
        className="pos"
        variant="h2"
        component="div"
        sx={{ fontSize: { xs: '1.5rem', sm: '2rem' }, lineHeight: 1 }}
      >
        P{pos}
      </Typography>
      <Typography noWrap sx={{ fontWeight: 400, fontSize: '0.8rem', mt: 1, color: 'text.secondary' }}>
        {r.Driver.givenName}
      </Typography>
      <Typography
        noWrap
        className="family"
        sx={{
          fontWeight: 900,
          textTransform: 'uppercase',
          fontSize: { xs: '0.95rem', sm: '1.2rem' },
          lineHeight: 1.1,
        }}
      >
        {r.Driver.familyName}
      </Typography>
      <Typography noWrap variant="caption" component="div">
        {r.Constructor.name}
      </Typography>
      <Typography noWrap sx={{ fontSize: '0.75rem', mt: 0.5, color: 'text.secondary' }}>
        {r.Time?.time ?? r.status}
      </Typography>
    </Box>
  );
}
