import ShieldIcon from '@mui/icons-material/Shield';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { countryFlag } from '../../lib/format';
import { weekendPath } from '../../routes';
import { openSpoilerSettings } from './settingsDialog';
import { useWatchedRaces } from './useNextRace';

/** With the spoiler shield on: the next race to watch, one tap away. */
export function UpNextCard() {
  const { watched, watchedRace, next, nextRace } = useWatchedRaces();
  if (!watched) return null;
  return (
    <Paper variant="corner" sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
        <ShieldIcon sx={{ color: 'primary.main', fontSize: 20 }} />
        <Typography variant="overline" sx={{ color: 'primary.main' }}>
          Up next for you
        </Typography>
      </Stack>
      {next && nextRace ? (
        <>
          <Typography variant="h4" component="p">
            {countryFlag(nextRace.Circuit.Location.country)} {nextRace.raceName}
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 2 }}>
            {next.season} · round {next.round}
          </Typography>
          <Button variant="contained" component={RouterLink} to={weekendPath(next.season, next.round, 'pre')}>
            Going into this weekend
          </Button>
        </>
      ) : (
        <Typography sx={{ color: 'text.secondary', mb: 1 }}>You’re all caught up.</Typography>
      )}
      <Typography variant="caption" component="p" sx={{ mt: 2 }}>
        Spoiler shield on · watched up to the {watched.season} {watchedRace?.raceName ?? `round ${watched.round}`}.{' '}
        <Button
          size="small"
          color="secondary"
          onClick={openSpoilerSettings}
          sx={{ p: 0, minWidth: 0, verticalAlign: 'baseline' }}
        >
          Change
        </Button>
      </Typography>
    </Paper>
  );
}
