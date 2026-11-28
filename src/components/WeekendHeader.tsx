import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import type { Race } from '../api/types';
import { countryFlag, formatDateRange } from '../lib/format';
import { isSprintWeekend, weekendStartDate } from '../lib/weekend';

interface WeekendHeaderProps {
  race: Race;
  totalRounds: number;
  /** Link targets for the previous and next rounds, if they exist. */
  prevTo?: string;
  nextTo?: string;
}

export function WeekendHeader({ race, totalRounds, prevTo, nextTo }: WeekendHeaderProps) {
  const flag = countryFlag(race.Circuit.Location.country);
  return (
    <Paper variant="corner" sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="overline" sx={{ color: 'primary.main' }}>
            Round {race.round}
            <Box component="span" sx={{ color: 'text.secondary' }}>
              {' '}
              / {totalRounds} · {race.season}
            </Box>
          </Typography>
          {isSprintWeekend(race) && <Chip label="Sprint" size="small" color="primary" />}
        </Stack>
        <Stack direction="row">
          <IconButton
            component={RouterLink}
            to={prevTo ?? '#'}
            disabled={!prevTo}
            aria-label="Previous round"
            size="small"
          >
            <ChevronLeftIcon />
          </IconButton>
          <IconButton component={RouterLink} to={nextTo ?? '#'} disabled={!nextTo} aria-label="Next round" size="small">
            <ChevronRightIcon />
          </IconButton>
        </Stack>
      </Stack>

      <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '1.75rem', sm: '2.5rem' } }}>
        {flag && (
          <Box component="span" sx={{ mr: 1 }} aria-hidden>
            {flag}
          </Box>
        )}
        {race.raceName}
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
        {race.Circuit.circuitName} · {race.Circuit.Location.locality}
      </Typography>
      <Typography sx={{ fontWeight: 700, mt: 1, letterSpacing: '0.04em' }}>
        {formatDateRange(weekendStartDate(race), race.date)}
      </Typography>
    </Paper>
  );
}
