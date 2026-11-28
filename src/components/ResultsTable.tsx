import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import type { QualifyingResult, RaceResult } from '../api/types';
import { formatPoints } from '../lib/format';
import { DriverCell } from './DriverCell';

const hideOnPhone = { display: { xs: 'none', sm: 'table-cell' } } as const;

/** "Finished" → race time; "+1 Lap" stays as is; retirements show their status. */
function timeOrStatus(r: RaceResult): string {
  if (r.Time?.time) return r.Time.time;
  if (r.status === 'Finished') return '';
  return r.status;
}

function isClassified(r: RaceResult): boolean {
  return /^\d+$/.test(r.positionText);
}

interface RaceResultsTableProps {
  results: RaceResult[];
}

/** Results for a Grand Prix or a sprint. */
export function RaceResultsTable({ results }: RaceResultsTableProps) {
  return (
    <Table size="small" sx={{ tableLayout: 'fixed' }}>
      <TableHead>
        <TableRow>
          <TableCell sx={{ width: 44 }}>Pos</TableCell>
          <TableCell>Driver</TableCell>
          <TableCell sx={{ width: 52, ...hideOnPhone }} align="right">
            Grid
          </TableCell>
          <TableCell sx={{ width: 52, ...hideOnPhone }} align="right">
            Laps
          </TableCell>
          <TableCell sx={{ width: { xs: 96, sm: 130 } }} align="right">
            Time
          </TableCell>
          <TableCell sx={{ width: 48 }} align="right">
            Pts
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {results.map((r) => {
          const fastest = r.FastestLap?.rank === '1';
          return (
            <TableRow key={r.Driver.driverId}>
              <TableCell sx={{ fontWeight: 700, fontSize: '1rem' }}>
                {isClassified(r) ? (
                  r.positionText
                ) : (
                  <Box component="span" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                    {r.positionText === 'R' ? 'DNF' : r.positionText}
                  </Box>
                )}
              </TableCell>
              <TableCell sx={{ overflow: 'hidden' }}>
                <DriverCell driver={r.Driver} constructor={r.Constructor} />
              </TableCell>
              <TableCell align="right" sx={hideOnPhone}>
                {r.grid === '0' ? 'PL' : r.grid}
              </TableCell>
              <TableCell align="right" sx={hideOnPhone}>
                {r.laps}
              </TableCell>
              <TableCell
                align="right"
                sx={{ fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {fastest && (
                  <Tooltip title={`Fastest lap ${r.FastestLap?.Time?.time ?? ''}`}>
                    <TimerOutlinedIcon
                      aria-label="Fastest lap"
                      sx={(t) => ({ fontSize: 14, color: t.f1.colors.fastest, verticalAlign: 'middle', mr: 0.5 })}
                    />
                  </Tooltip>
                )}
                <Box component="span" sx={{ color: isClassified(r) && r.Time ? 'text.primary' : 'text.secondary' }}>
                  {timeOrStatus(r)}
                </Box>
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                {Number(r.points) > 0 ? formatPoints(r.points) : ''}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

interface QualifyingTableProps {
  results: QualifyingResult[];
}

export function QualifyingTable({ results }: QualifyingTableProps) {
  const hasQ2 = results.some((r) => r.Q2);
  const hasQ3 = results.some((r) => r.Q3);
  const timeCell = { width: { xs: 66, sm: 92 }, fontSize: '0.8rem', px: { xs: 0.5, sm: 1 } } as const;
  return (
    <Table size="small" sx={{ tableLayout: 'fixed' }}>
      <TableHead>
        <TableRow>
          <TableCell sx={{ width: 40 }}>Pos</TableCell>
          <TableCell>Driver</TableCell>
          <TableCell sx={timeCell} align="right">
            {hasQ2 ? 'Q1' : 'Time'}
          </TableCell>
          {hasQ2 && (
            <TableCell sx={timeCell} align="right">
              Q2
            </TableCell>
          )}
          {hasQ3 && (
            <TableCell sx={timeCell} align="right">
              Q3
            </TableCell>
          )}
        </TableRow>
      </TableHead>
      <TableBody>
        {results.map((r) => (
          <TableRow key={r.Driver.driverId}>
            <TableCell sx={{ fontWeight: 700, fontSize: '1rem' }}>{r.position}</TableCell>
            <TableCell sx={{ overflow: 'hidden' }}>
              <DriverCell driver={r.Driver} constructor={r.Constructor} compact />
            </TableCell>
            <TableCell sx={timeCell} align="right">
              {r.Q1 || '–'}
            </TableCell>
            {hasQ2 && (
              <TableCell sx={timeCell} align="right">
                {r.Q2 || ''}
              </TableCell>
            )}
            {hasQ3 && (
              <TableCell sx={{ ...timeCell, fontWeight: 700 }} align="right">
                {r.Q3 || ''}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
