import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BoltIcon from '@mui/icons-material/Bolt';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { scheduleQuery, useSchedule } from '../api/queries';
import type { Race } from '../api/types';
import { formatShortDate } from '../lib/format';
import { CURRENT_YEAR, resolveDate, todayISO } from '../lib/weekend';
import { weekendPath } from '../routes';

const FIRST_SEASON = 1950;

type Mode = 'weekend' | 'date';

interface WeekendPickerProps {
  initialSeason?: number;
  initialRound?: number;
  /** Called after navigating, e.g. to close a drawer. */
  onDone?: () => void;
}

function defaultRound(races: Race[] | undefined): number | undefined {
  if (!races?.length) return undefined;
  return resolveDate(todayISO(), races)?.round ?? 1;
}

export function WeekendPicker({ initialSeason, initialRound, onDone }: WeekendPickerProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentYear = CURRENT_YEAR;
  const seasons = Array.from({ length: currentYear - FIRST_SEASON + 1 }, (_, i) => currentYear - i);

  const [mode, setMode] = useState<Mode>('weekend');
  const [season, setSeason] = useState(initialSeason ?? currentYear);
  const [round, setRound] = useState<number | undefined>(initialRound);
  const [date, setDate] = useState(todayISO());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const schedule = useSchedule(season);
  const races = schedule.data;
  const selectedRound = round && races?.some((r) => Number(r.round) === round) ? round : defaultRound(races);

  function finish(path: string) {
    navigate(path);
    onDone?.();
  }

  function goToWeekend() {
    const race = races?.find((r) => Number(r.round) === selectedRound);
    if (!race) return;
    // A new weekend always opens on "Going in".
    finish(weekendPath(season, Number(race.round), 'pre'));
  }

  async function goToDate(target: string, { showDate = true } = {}) {
    setError(null);
    const year = Number(target.slice(0, 4));
    if (!year || year < FIRST_SEASON || year > currentYear + 1) {
      setError(`Pick a date between ${FIRST_SEASON} and ${currentYear}.`);
      return;
    }
    setBusy(true);
    try {
      const yearRaces = await queryClient.fetchQuery(scheduleQuery(year));
      const res = resolveDate(target, yearRaces);
      if (!res) {
        setError(`No races found for ${year}.`);
        return;
      }
      // Always "Going in", even on race day, so a date never lands on results.
      finish(weekendPath(year, res.round, 'pre', showDate ? target : undefined));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Couldn’t load the schedule.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Paper variant="corner">
      <Tabs value={mode} onChange={(_, v: Mode) => setMode(v)} variant="fullWidth">
        <Tab value="weekend" label="Select weekend" />
        <Tab value="date" label="Pick a date" />
      </Tabs>

      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        {mode === 'weekend' ? (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              label="Season"
              value={season}
              onChange={(e) => {
                setSeason(Number(e.target.value));
                setRound(undefined);
              }}
              slotProps={{ select: { native: true } }}
              sx={{ minWidth: { sm: 120 } }}
            >
              {seasons.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </TextField>
            <TextField
              select
              label="Grand Prix"
              value={selectedRound ?? ''}
              onChange={(e) => setRound(Number(e.target.value))}
              disabled={!races?.length}
              helperText={
                schedule.isError
                  ? 'Couldn’t load races for this season.'
                  : schedule.isPending
                    ? 'Loading races…'
                    : undefined
              }
              error={schedule.isError}
              slotProps={{ select: { native: true } }}
              sx={{ flex: 1 }}
            >
              {races?.length ? (
                races.map((r) => (
                  <option key={r.round} value={r.round}>
                    {`R${r.round} · ${r.raceName} · ${formatShortDate(r.date)}`}
                  </option>
                ))
              ) : (
                <option value="">–</option>
              )}
            </TextField>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              onClick={goToWeekend}
              disabled={!selectedRound}
            >
              Go
            </Button>
          </Stack>
        ) : (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              type="date"
              label="Date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { min: `${FIRST_SEASON}-01-01`, max: `${currentYear}-12-31` },
              }}
              helperText="See the stats as they stood on this day."
              sx={{ flex: 1 }}
            />
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              onClick={() => goToDate(date)}
              disabled={!date}
              loading={busy}
              sx={{ alignSelf: { sm: 'flex-start' } }}
            >
              Go
            </Button>
          </Stack>
        )}

        {error && (
          <Alert severity="error" variant="outlined" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        <Button
          startIcon={<BoltIcon />}
          onClick={() => goToDate(todayISO(), { showDate: false })}
          color="secondary"
          sx={{ mt: 2, px: 1 }}
          disabled={busy}
        >
          Jump to the latest weekend
        </Button>
      </Box>
    </Paper>
  );
}
