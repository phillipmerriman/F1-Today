import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { SectionCard } from '../../components/SectionCard';
import { OUTCOME_LABELS, type DriverSeasonStats } from '../../lib/driverStats';
import { countryFlag } from '../../lib/format';
import { weekendPath } from '../../routes';

/** Every race that didn't end in a classified finish, with the reason the API gives. */
export function DnfList({ stats, season }: { stats: DriverSeasonStats; season: number }) {
  const lines = stats.rounds.filter((l) => l.outcome !== 'finished');
  return (
    <SectionCard title="Didn’t finish" subtitle="Retirements, disqualifications and non-starts">
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {lines.map((l) => (
          <Box
            component="li"
            key={l.round}
            sx={{ borderTop: 1, borderColor: 'divider', '&:first-of-type': { borderTop: 0 } }}
          >
            <Box
              component={RouterLink}
              to={weekendPath(season, l.round, 'post')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 2,
                py: 1.25,
                color: 'inherit',
                textDecoration: 'none',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Typography
                sx={(t) => ({
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  color: t.f1.colors.text.secondary,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  px: 0.75,
                  minWidth: 40,
                  textAlign: 'center',
                  flexShrink: 0,
                })}
              >
                {OUTCOME_LABELS[l.outcome]}
              </Typography>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography noWrap sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  <Box component="span" aria-hidden sx={{ mr: 0.75 }}>
                    {countryFlag(l.country)}
                  </Box>
                  {l.raceName}
                </Typography>
                <Typography noWrap variant="caption" component="div">
                  Round {l.round} · {l.status}
                  {l.outcome === 'dnf' || l.outcome === 'dsq' ? ` · ${l.laps} ${l.laps === 1 ? 'lap' : 'laps'}` : ''}
                </Typography>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </SectionCard>
  );
}
