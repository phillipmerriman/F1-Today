import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { scheduleQuery, useSchedule } from '../../api/queries';
import { formatShortDate } from '../../lib/format';
import { setSpoilerSettings, useSpoilerSettings } from '../../lib/spoilerSettings';
import { CURRENT_YEAR, hasRaceFinished } from '../../lib/weekend';
import { closeSpoilerSettings, useSettingsDialogOpen } from './settingsDialog';

const FIRST_SEASON = 1950;

/** Spoiler settings: the shield (last race watched) and tap-to-reveal results. */
export function SpoilerSettingsDialog() {
  const isOpen = useSettingsDialogOpen();
  const { watched, tapToReveal } = useSpoilerSettings();
  const queryClient = useQueryClient();
  const [turningOn, setTurningOn] = useState(false);

  async function setShield(on: boolean) {
    if (!on) return setSpoilerSettings({ watched: null });
    // Start from the latest race that has finished; the user can move it back.
    setTurningOn(true);
    try {
      for (const season of [CURRENT_YEAR, CURRENT_YEAR - 1]) {
        const races = await queryClient.fetchQuery(scheduleQuery(season));
        const done = races.filter((r) => hasRaceFinished(r));
        if (done.length) {
          setSpoilerSettings({ watched: { season, round: Number(done[done.length - 1].round) } });
          return;
        }
      }
      setSpoilerSettings({ watched: { season: CURRENT_YEAR - 1, round: 1 } });
    } catch {
      setSpoilerSettings({ watched: { season: CURRENT_YEAR, round: 1 } });
    } finally {
      setTurningOn(false);
    }
  }

  return (
    <Dialog open={isOpen} onClose={closeSpoilerSettings} fullWidth maxWidth="xs">
      <DialogTitle>Spoiler settings</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5}>
          <Box>
            <FormControlLabel
              control={
                <Switch checked={!!watched} disabled={turningOn} onChange={(e) => void setShield(e.target.checked)} />
              }
              label={<Typography sx={{ fontWeight: 700 }}>Spoiler shield</Typography>}
            />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Hides results, standings and driver stats from any race after the last one you’ve watched.
            </Typography>
          </Box>
          {watched && <WatchedPicker season={watched.season} round={watched.round} />}
          <Box>
            <FormControlLabel
              control={
                <Switch checked={tapToReveal} onChange={(e) => setSpoilerSettings({ tapToReveal: e.target.checked })} />
              }
              label={<Typography sx={{ fontWeight: 700 }}>Hide results until I tap</Typography>}
            />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Weekend results stay covered until you tap “Reveal”, so nothing shows by accident.
            </Typography>
          </Box>
          <Typography variant="caption">These settings are saved on this device.</Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeSpoilerSettings}>Done</Button>
      </DialogActions>
    </Dialog>
  );
}

function WatchedPicker({ season, round }: { season: number; round: number }) {
  const schedule = useSchedule(season);
  const seasons = Array.from({ length: CURRENT_YEAR - FIRST_SEASON + 1 }, (_, i) => CURRENT_YEAR - i);
  return (
    <Stack spacing={1.5}>
      <Typography sx={{ fontWeight: 600 }}>Last race I’ve watched</Typography>
      <Stack direction="row" spacing={1.5}>
        <TextField
          select
          label="Season"
          value={season}
          // A new season starts at round 1; pick the race next.
          onChange={(e) => setSpoilerSettings({ watched: { season: Number(e.target.value), round: 1 } })}
          slotProps={{ select: { native: true } }}
          sx={{ width: 110, flexShrink: 0 }}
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
          value={schedule.data?.length ? round : ''}
          onChange={(e) => setSpoilerSettings({ watched: { season, round: Number(e.target.value) } })}
          disabled={!schedule.data?.length}
          slotProps={{ select: { native: true } }}
          sx={{ flex: 1, minWidth: 0 }}
        >
          {schedule.data?.length ? (
            schedule.data.map((r) => (
              <option key={r.round} value={r.round}>
                {`R${r.round} · ${r.raceName} · ${formatShortDate(r.date)}`}
              </option>
            ))
          ) : (
            <option value="">Loading…</option>
          )}
        </TextField>
      </Stack>
    </Stack>
  );
}
