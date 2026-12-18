import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { Link as RouterLink } from 'react-router';
import { SectionCard } from '../../components/SectionCard';
import { OUTCOME_LABELS, type DriverSeasonStats, type RoundLine } from '../../lib/driverStats';
import { countryFlag, formatPoints } from '../../lib/format';
import { weekendPath } from '../../routes';

const hideOnPhone = { display: { xs: 'none', sm: 'table-cell' } } as const;

function shortName(raceName: string): string {
  return raceName.replace(/ Grand Prix$/, ' GP');
}

/** Every race so far: where they started, where they finished and what they scored. */
export function SeasonLog({ stats, season }: { stats: DriverSeasonStats; season: number }) {
  const hasQuali = stats.rounds.some((l) => l.qualifying != null);
  const changedTeams = new Set(stats.rounds.map((l) => l.constructor.constructorId)).size > 1;
  return (
    <SectionCard title="Race by race" subtitle="Tap a race to open that weekend">
      <Table size="small" sx={{ tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: 40 }}>Rnd</TableCell>
            <TableCell>Race</TableCell>
            {hasQuali && (
              <TableCell sx={{ width: 44, ...hideOnPhone }} align="right">
                Quali
              </TableCell>
            )}
            <TableCell sx={{ width: 44 }} align="right">
              Grid
            </TableCell>
            <TableCell sx={{ width: 52 }} align="right">
              Finish
            </TableCell>
            <TableCell sx={{ width: 48 }} align="right">
              Pts
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {stats.rounds.map((l) => (
            <TableRow key={l.round} hover>
              <TableCell sx={{ fontWeight: 700 }}>{l.round}</TableCell>
              <TableCell sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <Box
                  component={RouterLink}
                  to={weekendPath(season, l.round, 'post')}
                  sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                >
                  <Box component="span" aria-hidden sx={{ mr: 0.75 }}>
                    {countryFlag(l.country)}
                  </Box>
                  {shortName(l.raceName)}
                </Box>
                {changedTeams && (
                  <Box component="div" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                    {l.constructor.name}
                  </Box>
                )}
              </TableCell>
              {hasQuali && (
                <TableCell align="right" sx={hideOnPhone}>
                  {l.qualifying ?? '–'}
                </TableCell>
              )}
              <TableCell align="right">{gridText(l)}</TableCell>
              <TableCell align="right">
                <Finish line={l} />
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                {pointsText(l)}
                {l.sprint && l.sprint.points > 0 && (
                  <Box sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 600 }}>
                    +{formatPoints(l.sprint.points)} S
                  </Box>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SectionCard>
  );
}

function gridText(l: RoundLine): string {
  if (l.grid == null) return '–';
  if (l.grid === 0) return l.outcome === 'dns' || l.outcome === 'dnq' ? '–' : 'PL';
  return String(l.grid);
}

function pointsText(l: RoundLine): string {
  return l.points > 0 ? formatPoints(l.points) : '';
}

function Finish({ line: l }: { line: RoundLine }) {
  if (l.finish == null) {
    return (
      <Box component="span" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
        {OUTCOME_LABELS[l.outcome]}
      </Box>
    );
  }
  return (
    <Box
      component="span"
      sx={(t) => ({
        fontWeight: 700,
        fontSize: '1rem',
        whiteSpace: 'nowrap',
        // Podium places get the medal colour as an underline, so the number stays in the text colour.
        ...(l.finish! <= 3 && {
          borderBottom: `2px solid ${[t.f1.colors.podium.first, t.f1.colors.podium.second, t.f1.colors.podium.third][l.finish! - 1]}`,
        }),
      })}
    >
      {l.fastestLap && (
        <TimerOutlinedIcon
          aria-label="Fastest lap"
          sx={(t) => ({ fontSize: 13, color: t.f1.colors.fastest, verticalAlign: 'middle', mr: 0.25 })}
        />
      )}
      P{l.finish}
    </Box>
  );
}
