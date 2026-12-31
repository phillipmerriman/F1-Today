import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { Battle } from '../../components/HeadToHead';
import { SectionCard } from '../../components/SectionCard';
import { TileGrid, type Tile } from '../../components/StatTileGrid';
import { TeamStripe } from '../../components/TeamStripe';
import { OUTCOME_LABELS, type TeammateRecord } from '../../lib/driverStats';
import { countryFlag, formatAverage, formatPoints } from '../../lib/format';
import type { CarResult, TeamSeasonStats } from '../../lib/teamStats';
import type { WeekendView } from '../../lib/weekend';
import { driverPath, weekendPath } from '../../routes';

const hideOnPhone = { display: { xs: 'none', sm: 'table-cell' } } as const;
const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}% of races` : undefined);

export function TeamStatTiles({ stats }: { stats: TeamSeasonStats }) {
  const { races } = stats;
  const totalPoints = stats.racePoints + (stats.sprint?.points ?? 0);
  const tiles: Tile[] = [
    { label: 'Races', value: races, note: `${stats.starts} car starts` },
    { label: 'Wins', value: stats.wins, note: percent(stats.wins, races) },
    { label: 'Podiums', value: stats.podiums, note: 'Counting each car' },
    { label: '1–2 finishes', value: stats.oneTwos },
    {
      label: 'Poles',
      value: stats.poles,
      note: stats.frontRowLockouts ? `${stats.frontRowLockouts} lockouts` : undefined,
    },
    { label: 'Points races', value: stats.pointsRaces, note: percent(stats.pointsRaces, races) },
    { label: 'Double points', value: stats.doublePoints, note: 'Two cars scoring' },
    { label: 'DNFs', value: stats.dnfs, note: stats.dsqs ? `${stats.dsqs} DSQ` : 'Counting each car' },
    ...(stats.fastestLaps != null ? [{ label: 'Fastest laps', value: stats.fastestLaps }] : []),
    { label: 'Best finish', value: stats.bestFinish != null ? `P${stats.bestFinish}` : '–' },
    { label: 'Avg finish', value: formatAverage(stats.avgFinish), note: 'Classified finishes' },
    {
      label: 'Points per race',
      value: races ? formatPoints(Math.round((totalPoints / races) * 10) / 10) : '–',
      note: stats.sprint ? 'Incl. sprints' : undefined,
    },
  ];
  return (
    <SectionCard title="Season so far">
      <TileGrid tiles={tiles} />
    </SectionCard>
  );
}

export function TeamSprintTiles({ sprint }: { sprint: NonNullable<TeamSeasonStats['sprint']> }) {
  return (
    <SectionCard title="Sprints">
      <TileGrid
        columns={3}
        tiles={[
          { label: 'Wins', value: sprint.wins },
          { label: 'Podiums', value: sprint.podiums },
          { label: 'Points', value: formatPoints(sprint.points) },
        ]}
      />
    </SectionCard>
  );
}

interface TeamDriversProps {
  stats: TeamSeasonStats;
  season: number;
  round: number;
  view: WeekendView;
  constructorId: string;
}

/** Each driver's share of the team's season. Tap a driver for their own stats. */
export function TeamDrivers({ stats, season, round, view, constructorId }: TeamDriversProps) {
  const total = stats.drivers.reduce((sum, d) => sum + d.points, 0);
  return (
    <SectionCard title="Drivers" subtitle="Points include sprints · tap a driver for their stats">
      <Table size="small" sx={{ tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow>
            <TableCell>Driver</TableCell>
            <TableCell sx={{ width: 48 }} align="right">
              Races
            </TableCell>
            <TableCell sx={{ width: 52, ...hideOnPhone }} align="right">
              Wins
            </TableCell>
            <TableCell sx={{ width: 52, ...hideOnPhone }} align="right">
              Pod.
            </TableCell>
            <TableCell sx={{ width: 52 }} align="right">
              Best
            </TableCell>
            <TableCell sx={{ width: 64 }} align="right">
              Pts
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {stats.drivers.map((d) => (
            <TableRow key={d.driver.driverId} hover>
              <TableCell sx={{ overflow: 'hidden' }}>
                <Box
                  component={RouterLink}
                  to={driverPath(season, round, d.driver.driverId, view)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    minWidth: 0,
                    color: 'inherit',
                    textDecoration: 'none',
                    '&:hover .family': { textDecoration: 'underline', textDecorationThickness: 2 },
                  }}
                >
                  <TeamStripe constructorId={constructorId} />
                  <Typography noWrap sx={{ fontSize: '0.95rem', lineHeight: 1.2 }}>
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, mr: 0.5 }}>
                      {d.driver.givenName}
                    </Box>
                    <Box component="span" className="family" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                      {d.driver.familyName}
                    </Box>
                  </Typography>
                </Box>
              </TableCell>
              <TableCell align="right">{d.races}</TableCell>
              <TableCell align="right" sx={hideOnPhone}>
                {d.wins}
              </TableCell>
              <TableCell align="right" sx={hideOnPhone}>
                {d.podiums}
              </TableCell>
              <TableCell align="right">{d.bestFinish != null ? `P${d.bestFinish}` : '–'}</TableCell>
              <TableCell align="right">
                <Box sx={{ fontWeight: 700, fontSize: '1rem' }}>{formatPoints(d.points)}</Box>
                {total > 0 && (
                  <Box sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                    {Math.round((d.points / total) * 100)}%
                  </Box>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SectionCard>
  );
}

export function TeamHeadToHead({ record, driverName }: { record: TeammateRecord; driverName: string }) {
  return (
    <SectionCard title="Head to head">
      <Box sx={{ px: 2, pb: 2 }}>
        <Battle rec={record} driverName={driverName} />
      </Box>
    </SectionCard>
  );
}

/** Every car that didn't finish, with the reason the API gives. */
export function TeamDnfList({ stats, season }: { stats: TeamSeasonStats; season: number }) {
  const lines = stats.rounds.flatMap((l) =>
    l.cars
      .filter((c) => c.outcome === 'dnf' || c.outcome === 'dsq')
      .map((car) => ({ round: l.round, raceName: l.raceName, country: l.country, car })),
  );
  return (
    <SectionCard title="Didn’t finish" subtitle="Retirements and disqualifications, car by car">
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {lines.map(({ round, raceName, country, car }) => (
          <Box
            component="li"
            key={`${round}-${car.driver.driverId}-${car.order}`}
            sx={{ borderTop: 1, borderColor: 'divider', '&:first-of-type': { borderTop: 0 } }}
          >
            <Box
              component={RouterLink}
              to={weekendPath(season, round, 'post')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 2,
                py: 1.25,
                color: 'inherit',
                textDecoration: 'none',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Typography
                sx={(t) => ({
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  color: t.f1.colors.text.secondary,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  px: 0.75,
                  minWidth: 40,
                  textAlign: 'center',
                  flexShrink: 0,
                })}
              >
                {OUTCOME_LABELS[car.outcome]}
              </Typography>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography noWrap sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  <Box component="span" aria-hidden sx={{ mr: 0.75 }}>
                    {countryFlag(country)}
                  </Box>
                  {raceName}
                </Typography>
                <Typography noWrap variant="caption" component="div">
                  Round {round} · {car.driver.familyName} · {car.status} · {car.laps} {car.laps === 1 ? 'lap' : 'laps'}
                </Typography>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </SectionCard>
  );
}

/** Every race so far: where each car finished and what the team scored. */
export function TeamSeasonLog({ stats, season }: { stats: TeamSeasonStats; season: number }) {
  return (
    <SectionCard title="Race by race" subtitle="Tap a race to open that weekend">
      <Table size="small" sx={{ tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: 40 }}>Rnd</TableCell>
            <TableCell>Race</TableCell>
            <TableCell sx={{ width: { xs: 96, sm: 160 } }} align="right">
              Finishes
            </TableCell>
            <TableCell sx={{ width: 48 }} align="right">
              Pts
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {stats.rounds.map((l) => (
            <TableRow key={l.round} hover>
              <TableCell sx={{ fontWeight: 700 }}>{l.round}</TableCell>
              <TableCell sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <Box
                  component={RouterLink}
                  to={weekendPath(season, l.round, 'post')}
                  sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                >
                  <Box component="span" aria-hidden sx={{ mr: 0.75 }}>
                    {countryFlag(l.country)}
                  </Box>
                  {l.raceName.replace(/ Grand Prix$/, ' GP')}
                </Box>
              </TableCell>
              <TableCell align="right">
                <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  {l.cars.map((c) => (
                    <CarFinish key={`${c.driver.driverId}-${c.order}`} car={c} />
                  ))}
                </Box>
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                {l.racePoints > 0 ? formatPoints(l.racePoints) : ''}
                {l.sprintPoints > 0 && (
                  <Box sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 600 }}>
                    +{formatPoints(l.sprintPoints)} S
                  </Box>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SectionCard>
  );
}

function CarFinish({ car }: { car: CarResult }) {
  const label = car.finish != null ? `P${car.finish}` : OUTCOME_LABELS[car.outcome];
  return (
    <Box
      component="span"
      title={`${car.driver.familyName}: ${car.finish != null ? `P${car.finish}` : car.status}`}
      sx={(t) => ({
        whiteSpace: 'nowrap',
        fontWeight: car.finish != null ? 700 : 400,
        fontSize: car.finish != null ? '0.95rem' : '0.75rem',
        color: car.finish != null ? 'text.primary' : 'text.secondary',
        // Podium places get the medal colour as an underline, so the number stays in the text colour.
        ...(car.finish != null &&
          car.finish <= 3 && {
            borderBottom: `2px solid ${[t.f1.colors.podium.first, t.f1.colors.podium.second, t.f1.colors.podium.third][car.finish - 1]}`,
          }),
      })}
    >
      {car.fastestLap && (
        <TimerOutlinedIcon
          aria-label="Fastest lap"
          sx={(t) => ({ fontSize: 12, color: t.f1.colors.fastest, verticalAlign: 'middle', mr: 0.25 })}
        />
      )}
      {label}
    </Box>
  );
}
