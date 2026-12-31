import EditCalendarIcon from '@mui/icons-material/EditCalendar';
import EventIcon from '@mui/icons-material/Event';
import ScheduleIcon from '@mui/icons-material/Schedule';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useState } from 'react';
import { Link as RouterLink, Navigate, useParams, useSearchParams } from 'react-router';
import { useSchedule } from '../../api/queries';
import type { Race } from '../../api/types';
import { EmptyState, ErrorState, LoadingRows } from '../../components/QueryState';
import { SectionCard } from '../../components/SectionCard';
import { SessionSchedule } from '../../components/SessionSchedule';
import { SpoilerGate } from '../../components/spoilers/SpoilerGate';
import { WeekendContext } from '../../components/WeekendContext';
import { WeekendHeader } from '../../components/WeekendHeader';
import { WeekendPicker } from '../../components/WeekendPicker';
import { formatDate } from '../../lib/format';
import {
  CURRENT_YEAR,
  hasRaceFinished,
  resolveDate,
  todayISO,
  weekendStartDate,
  type WeekendView,
} from '../../lib/weekend';
import { weekendPath } from '../../routes';
import { PostWeekend } from './PostWeekend';
import { PreWeekend } from './PreWeekend';

const FIRST_SEASON = 1950;

export function WeekendPage() {
  const params = useParams();
  const season = Number(params.season);
  const [search, setSearch] = useSearchParams();
  const view: WeekendView = search.get('view') === 'post' ? 'post' : 'pre';
  const pickedDate = search.get('date');
  const [panel, setPanel] = useState<'picker' | 'schedule' | null>(null);

  const schedule = useSchedule(season);

  if (!season || season < FIRST_SEASON) return <EmptyState message="That season doesn’t exist." />;
  if (schedule.isPending) return <LoadingRows rows={10} />;
  if (schedule.isError) return <ErrorState error={schedule.error} onRetry={() => schedule.refetch()} />;

  const races = [...schedule.data].sort((a, b) => Number(a.round) - Number(b.round));
  if (!races.length) return <EmptyState message={`No races found for ${season}.`} />;

  if (params.round === 'last') {
    const last = races[races.length - 1];
    return <Navigate replace to={weekendPath(season, Number(last.round), view)} />;
  }

  const index = races.findIndex((r) => r.round === params.round);
  const race = races[index];
  if (!race) {
    return (
      <EmptyState
        message={
          <>
            There’s no round {params.round} in {season}.{' '}
            <Button component={RouterLink} to="/">
              Pick another weekend
            </Button>
          </>
        }
      />
    );
  }

  const prevRace: Race | undefined = races[index - 1];
  const nextRace: Race | undefined = races[index + 1];
  // A new weekend always opens on "Going in", whichever view this one is on.
  const prevTo = prevRace
    ? weekendPath(season, Number(prevRace.round), 'pre')
    : season > FIRST_SEASON
      ? weekendPath(season - 1, 'last', 'pre')
      : undefined;
  const nextTo = nextRace
    ? weekendPath(season, Number(nextRace.round), 'pre')
    : season < CURRENT_YEAR
      ? weekendPath(season + 1, 1, 'pre')
      : undefined;

  const started = todayISO() >= weekendStartDate(race);
  const finished = hasRaceFinished(race);

  function setView(next: WeekendView | null) {
    if (!next) return;
    setSearch(
      (prev) => {
        prev.set('view', next);
        return prev;
      },
      { replace: true },
    );
  }

  return (
    <Stack spacing={2} sx={{ py: { xs: 2, sm: 3 } }}>
      <WeekendHeader race={race} totalRounds={races.length} prevTo={prevTo} nextTo={nextTo} />

      {pickedDate && <DateNote date={pickedDate} race={race} races={races} />}

      <Box>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Button
            size="small"
            startIcon={<EditCalendarIcon />}
            color="secondary"
            onClick={() => setPanel((p) => (p === 'picker' ? null : 'picker'))}
            aria-expanded={panel === 'picker'}
          >
            {panel === 'picker' ? 'Close' : 'Change weekend'}
          </Button>
          <Button
            size="small"
            startIcon={<ScheduleIcon />}
            color="secondary"
            onClick={() => setPanel((p) => (p === 'schedule' ? null : 'schedule'))}
            aria-expanded={panel === 'schedule'}
          >
            {panel === 'schedule' ? 'Close' : 'Schedule'}
          </Button>
        </Stack>
        <Collapse in={panel === 'picker'} unmountOnExit>
          <Box sx={{ pt: 1 }}>
            <WeekendPicker initialSeason={season} initialRound={Number(race.round)} onDone={() => setPanel(null)} />
          </Box>
        </Collapse>
        <Collapse in={panel === 'schedule'} unmountOnExit>
          <Box sx={{ pt: 1 }}>
            <SectionCard title="Weekend schedule" subtitle="In your local time">
              <SessionSchedule race={race} />
            </SectionCard>
          </Box>
        </Collapse>
      </Box>

      <ToggleButtonGroup
        value={view}
        exclusive
        fullWidth
        onChange={(_, v: WeekendView | null) => setView(v)}
        aria-label="View"
      >
        <ToggleButton value="pre">Going in</ToggleButton>
        <ToggleButton value="post">Weekend results</ToggleButton>
      </ToggleButtonGroup>

      <WeekendContext value={{ season, round: Number(race.round), view }}>
        {view === 'pre' && (
          <SpoilerGate season={season} round={Number(race.round)} view="pre" races={races}>
            <PreWeekend key={`${season}-${race.round}`} race={race} prevRace={prevRace} />
          </SpoilerGate>
        )}

        {view === 'post' && !started && (
          <Alert severity="info">This weekend hasn’t started yet. Results will appear here once it’s under way.</Alert>
        )}
        {view === 'post' && started && (
          <>
            {!finished && (
              <Alert severity="warning">This weekend is in progress. Results fill in as each session finishes.</Alert>
            )}
            <SpoilerGate season={season} round={Number(race.round)} view="post" races={races}>
              <PostWeekend key={`${season}-${race.round}`} race={race} />
            </SpoilerGate>
          </>
        )}
      </WeekendContext>
    </Stack>
  );
}

function DateNote({ date, race, races }: { date: string; race: Race; races: Race[] }) {
  const res = resolveDate(date, races);
  if (!res || res.round !== Number(race.round)) return null;
  const isToday = date === todayISO();
  const when = isToday ? 'Today' : formatDate(date);
  const onWhen = isToday ? 'Right now' : `On ${formatDate(date)}`;
  const text = {
    'before-season': `${onWhen} the season hadn’t started yet. Next up: the ${race.raceName}.`,
    'between-weekends': `Stats as they stood on ${isToday ? 'today' : when}, going into the ${race.raceName}.`,
    'during-weekend': `${when} ${isToday ? 'is' : 'was'} during the ${race.raceName} weekend.`,
    'after-season': `${onWhen} the season was over. The ${race.raceName} was the final round.`,
  }[res.kind];
  return (
    <Alert severity="info" icon={<EventIcon fontSize="inherit" />}>
      {text}
    </Alert>
  );
}
