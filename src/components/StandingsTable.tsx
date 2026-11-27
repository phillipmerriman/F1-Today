import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import type { ReactNode } from 'react';
import type { ConstructorStanding, DriverStanding } from '../api/types';
import { formatPoints } from '../lib/format';
import { DriverCell, TeamCell } from './DriverCell';
import { PositionChange } from './PositionChange';

const hideOnPhone = { display: { xs: 'none', sm: 'table-cell' } } as const;

interface Row {
  key: string;
  position: string;
  name: ReactNode;
  points: string;
  wins: string;
  /** Places gained since the previous round, if known. */
  change?: number | null;
  /** Points scored since the previous round, if known. */
  gained?: number | null;
}

function StandingsRows({ rows, showChange }: { rows: Row[]; showChange: boolean }) {
  return (
    <Table size="small" sx={{ tableLayout: 'fixed' }}>
      <TableHead>
        <TableRow>
          <TableCell sx={{ width: 44 }}>Pos</TableCell>
          <TableCell>Name</TableCell>
          {showChange && (
            <TableCell sx={{ width: 48 }} align="center">
              +/-
            </TableCell>
          )}
          <TableCell sx={{ width: 56, ...hideOnPhone }} align="right">
            Wins
          </TableCell>
          <TableCell sx={{ width: 64 }} align="right">
            Pts
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key}>
            <TableCell sx={{ fontWeight: 700, fontSize: '1rem' }}>{row.position}</TableCell>
            <TableCell sx={{ overflow: 'hidden' }}>{row.name}</TableCell>
            {showChange && (
              <TableCell align="center">{row.change !== undefined && <PositionChange change={row.change} />}</TableCell>
            )}
            <TableCell align="right" sx={hideOnPhone}>
              {row.wins}
            </TableCell>
            <TableCell align="right">
              <Box sx={{ fontWeight: 700, fontSize: '1rem' }}>{formatPoints(row.points)}</Box>
              {row.gained != null && row.gained > 0 && (
                <Box sx={(t) => ({ fontSize: '0.7rem', color: t.f1.colors.delta.up, fontWeight: 600 })}>
                  +{formatPoints(row.gained)}
                </Box>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function positionOf(s: { position?: string; positionText: string }): string {
  return s.position ?? s.positionText;
}

function changes<T>(previous: T[] | undefined, id: (s: T) => string, pos: (s: T) => string, pts: (s: T) => string) {
  const prev = new Map((previous ?? []).map((s) => [id(s), s]));
  return (s: T) => {
    if (!previous) return {};
    const before = prev.get(id(s));
    if (!before) return { change: null, gained: Number(pts(s)) };
    return {
      change: Number(pos(before)) - Number(pos(s)),
      gained: Number(pts(s)) - Number(pts(before)),
    };
  };
}

interface DriverStandingsTableProps {
  standings: DriverStanding[];
  /** Standings from the round before. Pass these to show movement and points gained. */
  previous?: DriverStanding[];
}

export function DriverStandingsTable({ standings, previous }: DriverStandingsTableProps) {
  const delta = changes(
    previous,
    (s) => s.Driver.driverId,
    positionOf,
    (s) => s.points,
  );
  const rows: Row[] = standings.map((s) => ({
    key: s.Driver.driverId,
    position: positionOf(s),
    name: <DriverCell driver={s.Driver} constructor={s.Constructors[s.Constructors.length - 1]} />,
    points: s.points,
    wins: s.wins,
    ...delta(s),
  }));
  return <StandingsRows rows={rows} showChange={!!previous} />;
}

interface ConstructorStandingsTableProps {
  standings: ConstructorStanding[];
  previous?: ConstructorStanding[];
}

export function ConstructorStandingsTable({ standings, previous }: ConstructorStandingsTableProps) {
  const delta = changes(
    previous,
    (s) => s.Constructor.constructorId,
    positionOf,
    (s) => s.points,
  );
  const rows: Row[] = standings.map((s) => ({
    key: s.Constructor.constructorId,
    position: positionOf(s),
    name: <TeamCell constructor={s.Constructor} />,
    points: s.points,
    wins: s.wins,
    ...delta(s),
  }));
  return <StandingsRows rows={rows} showChange={!!previous} />;
}
