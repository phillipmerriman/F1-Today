import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Race } from '../api/types';
import { formatSessionTime } from '../lib/format';
import { getSessions } from '../lib/weekend';

export function SessionSchedule({ race }: { race: Race }) {
  const sessions = getSessions(race);
  const hasTimes = sessions.some((s) => s.time);

  return (
    <Box>
      <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
        {sessions.map((s) => {
          const { day, time } = formatSessionTime(s.date, s.time);
          const highlight = s.key === 'race' || s.key === 'sprint';
          return (
            <Box key={s.key} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2, py: 1.5 }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  sx={{
                    fontWeight: highlight ? 900 : 700,
                    textTransform: 'uppercase',
                    fontSize: '0.9rem',
                    letterSpacing: '0.03em',
                  }}
                >
                  {s.label}
                </Typography>
                <Typography variant="caption">{day}</Typography>
              </Box>
              {time && (
                <Box
                  sx={(t) => ({
                    px: 1.25,
                    py: 0.5,
                    borderRadius: 1,
                    fontWeight: 700,
                    bgcolor: highlight ? t.palette.primary.main : t.f1.colors.background.elevated,
                  })}
                >
                  {time}
                </Box>
              )}
            </Box>
          );
        })}
      </Stack>
      {hasTimes && (
        <Typography variant="caption" component="p" sx={{ px: 2, py: 1.5 }}>
          Times are in your local time zone.
        </Typography>
      )}
    </Box>
  );
}
