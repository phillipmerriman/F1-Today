import type { DriverSeasonStats, SprintStats } from '../../lib/driverStats';
import { formatAverage, formatPoints } from '../../lib/format';
import { SectionCard } from '../../components/SectionCard';
import { TileGrid, type Tile } from '../../components/StatTileGrid';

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
    { label: 'Avg finish', value: formatAverage(stats.avgFinish), note: 'Classified finishes' },
    { label: 'Avg grid', value: formatAverage(stats.avgGrid) },
    ...(stats.avgQualifying != null ? [{ label: 'Avg qualifying', value: formatAverage(stats.avgQualifying) }] : []),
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
