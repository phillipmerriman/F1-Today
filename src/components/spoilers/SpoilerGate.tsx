import ShieldIcon from '@mui/icons-material/Shield';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import type { Race } from '../../api/types';
import { isSafe, roundShown } from '../../lib/spoilers';
import { markWatched, reveal, setSpoilerSettings, useRevealed, useSpoilerSettings } from '../../lib/spoilerSettings';
import type { WeekendView } from '../../lib/weekend';
import { weekendPath } from '../../routes';
import { openSpoilerSettings } from './settingsDialog';
import { useWatchedRaces } from './useNextRace';

interface SpoilerGateProps {
  season: number;
  round: number;
  view: WeekendView;
  /** The season's races, for names in the messages. */
  races: Race[];
  /** "results" or "stats": what's being hidden, for the wording. */
  what?: string;
  children: ReactNode;
}

/**
 * Covers anything that would give away a result the user hasn't watched.
 *
 * - Spoiler shield on: blocks views that show a race after the last one watched.
 * - Otherwise, with "Hide results until I tap" on: covers weekend results
 *   until the user taps Reveal (once per weekend per visit).
 */
export function SpoilerGate({ season, round, view, races, what = 'results', children }: SpoilerGateProps) {
  const { watched, tapToReveal } = useSpoilerSettings();
  const revealed = useRevealed(season, round);
  const shown = roundShown(season, round, view);

  if (shown && !isSafe(shown, watched)) {
    const shownRace = races.find((r) => Number(r.round) === shown.round);
    return <ShieldBlock shownRace={shownRace} shownRound={shown.round} season={season} round={round} view={view} />;
  }

  // With the shield on, a race already marked as watched needs no cover.
  if (view === 'post' && tapToReveal && !watched && !revealed) {
    const race = races.find((r) => Number(r.round) === round);
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h5" component="p" sx={{ mb: 1 }}>
          {what === 'stats' ? 'Stats hidden' : 'Results hidden'}
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 2.5 }}>
          {what === 'stats'
            ? `These include the ${race?.raceName ?? `round ${round}`} result.`
            : `Tap to see the ${race?.raceName ?? `round ${round}`} results.`}
        </Typography>
        <Button variant="contained" startIcon={<VisibilityIcon />} onClick={() => reveal(season, round)}>
          Reveal {what}
        </Button>
        <Box sx={{ mt: 1.5 }}>
          <Button size="small" color="secondary" onClick={() => setSpoilerSettings({ tapToReveal: false })}>
            Stop hiding results
          </Button>
        </Box>
      </Paper>
    );
  }

  return <>{children}</>;
}

interface ShieldBlockProps {
  shownRace?: Race;
  shownRound: number;
  season: number;
  round: number;
  view: WeekendView;
}

function ShieldBlock({ shownRace, shownRound, season, round, view }: ShieldBlockProps) {
  const { watchedRace, watched, next, nextRace } = useWatchedRaces();
  const shownName = shownRace?.raceName ?? `round ${shownRound}`;
  const nextIsHere = next && next.season === season && next.round === round && view === 'pre';

  return (
    <Paper variant="corner" sx={{ p: { xs: 2.5, sm: 3 } }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5 }}>
        <ShieldIcon sx={{ color: 'primary.main' }} />
        <Typography variant="h5" component="p">
          Spoiler shield
        </Typography>
      </Stack>
      <Typography sx={{ mb: 1 }}>
        {view === 'pre'
          ? `This would show the result of the ${season} ${shownName}.`
          : `This shows the results of the ${season} ${shownName}.`}
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 2.5 }}>
        You’ve watched up to the{' '}
        {watchedRace ? `${watched!.season} ${watchedRace.raceName}` : `${watched?.season} round ${watched?.round}`}.
      </Typography>
      <Stack spacing={1.25}>
        <Button variant="contained" onClick={() => markWatched({ season, round: shownRound })}>
          I’ve watched the {shownName}
        </Button>
        {next && nextRace && !nextIsHere && (
          <Button
            variant="outlined"
            color="secondary"
            component={RouterLink}
            to={weekendPath(next.season, next.round, 'pre')}
          >
            Go to my next race: {nextRace.raceName}
          </Button>
        )}
        <Button size="small" color="secondary" onClick={openSpoilerSettings}>
          Spoiler settings
        </Button>
      </Stack>
    </Paper>
  );
}
