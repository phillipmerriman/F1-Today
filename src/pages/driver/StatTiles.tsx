import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import type { DriverSeasonStats, SprintStats } from '../../lib/driverStats';
import { formatPoints } from '../../lib/format';
import { SectionCard } from '../../components/SectionCard';

interface Tile {
  label: string;
  value: ReactNode;
  /** Small line under the label, e.g. "of 12 starts". */
  note?: string;
}

function TileGrid({ tiles, columns = 3 }: { tiles: Tile[]; columns?: number }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: `repeat(${columns}, 1fr)`, sm: 'repeat(4, 1fr)' },
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      {tiles.map((t) => (
        <Box
          key={t.label}
          sx={(theme) => ({
            p: { xs: 1.5, sm: 2 },
            minWidth: 0,
            // Hairlines between tiles; a short last row leaves no grey gap.
            boxShadow: `inset -1px -1px 0 ${theme.palette.divider}`,
          })}
        >
          <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.6rem', sm: '1.9rem' }, lineHeight: 1.1 }}>
            {t.value}
          </Typography>
          <Typography noWrap sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', mt: 0.25 }}>
            {t.label}
          </Typography>
          {t.note && (
            <Typography noWrap variant="caption" component="div" sx={{ color: 'text.disabled' }}>
              {t.note}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}

const oneDecimal = (n: number | null) => (n == null ? '–' : n.toFixed(1));
const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}% of starts` : undefined);

export function StatTiles({ stats }: { stats: DriverSeasonStats }) {
  const { starts } = stats;
  const others = [
    stats.dsqs ? `${stats.dsqs} DSQ` : null,
    stats.nonStarts ? `${stats.nonStarts} DNS/DNQ` : null,
  ].filter(Boolean);
  const gained = stats.placesGained;

  const tiles: Tile[] = [
    { label: 'Starts', value: starts, note: stats.entries > starts ? `${stats.entries} entered` : undefined },
    { label: 'Wins', value: stats.wins, note: percent(stats.wins, starts) },
    { label: 'Podiums', value: stats.podiums, note: percent(stats.podiums, starts) },
    { label: 'Poles', value: stats.poles, note: stats.frontRows ? `${stats.frontRows} front rows` : undefined },
    { label: 'DNFs', value: stats.dnfs, note: others.length ? others.join(' · ') : percent(stats.dnfs, starts) },
    { label: 'Points finishes', value: stats.pointsFinishes, note: percent(stats.pointsFinishes, starts) },
    ...(stats.fastestLaps != null ? [{ label: 'Fastest laps', value: stats.fastestLaps }] : []),
    { label: 'Best finish', value: stats.bestFinish != null ? `P${stats.bestFinish}` : '–' },
    { label: 'Avg finish', value: oneDecimal(stats.avgFinish), note: 'Classified finishes' },
    { label: 'Avg grid', value: oneDecimal(stats.avgGrid) },
    ...(stats.avgQualifying != null ? [{ label: 'Avg qualifying', value: oneDecimal(stats.avgQualifying) }] : []),
    {
      label: 'Places gained',
      value: gained > 0 ? `+${gained}` : gained,
      note: 'Grid to flag',
    },
    { label: 'Laps raced', value: stats.lapsCompleted.toLocaleString() },
    {
      label: 'Points per start',
      value: starts
        ? formatPoints(Math.round(((stats.racePoints + (stats.sprint?.points ?? 0)) / starts) * 10) / 10)
        : '–',
      note: stats.sprint ? 'Incl. sprints' : undefined,
    },
  ];

  return (
    <SectionCard title="Season so far">
      <TileGrid tiles={tiles} />
    </SectionCard>
  );
}

export function SprintTiles({ sprint }: { sprint: SprintStats }) {
  return (
    <SectionCard title="Sprints">
      <TileGrid
        columns={4}
        tiles={[
          { label: 'Sprints', value: sprint.starts },
          { label: 'Wins', value: sprint.wins },
          { label: 'Podiums', value: sprint.podiums },
          { label: 'Points', value: formatPoints(sprint.points) },
        ]}
      />
    </SectionCard>
  );
}
