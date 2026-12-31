/*
 * The individual tabs on a weekend page. Each tab loads its own data, so
 * only the visible tab makes requests (the API has an hourly limit).
 */
import {
  useConstructorStandings,
  useDriverStandings,
  useQualifying,
  useRaceResults,
  useSprint,
} from '../../api/queries';
import type { Race } from '../../api/types';
import { Podium } from '../../components/Podium';
import { LoadingRows, QueryState } from '../../components/QueryState';
import { QualifyingTable, RaceResultsTable } from '../../components/ResultsTable';
import { SectionCard } from '../../components/SectionCard';
import { SessionSchedule } from '../../components/SessionSchedule';
import { ConstructorStandingsTable, DriverStandingsTable } from '../../components/StandingsTable';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';

const NOT_YET = 'Not available yet. Results usually appear a few hours after the session ends.';

interface TabProps {
  season: number;
  round: number;
}

export function RaceTab({ season, round, title = 'Race result' }: TabProps & { title?: string }) {
  const query = useRaceResults(season, round);
  return (
    <QueryState query={query} isEmpty={(d) => !d?.Results?.length} emptyMessage={NOT_YET}>
      {(race) =>
        race && (
          <Stack spacing={2}>
            <Podium results={race.Results!} />
            <SectionCard title={title}>
              <RaceResultsTable results={race.Results!} />
            </SectionCard>
          </Stack>
        )
      }
    </QueryState>
  );
}

export function SprintTab({ season, round }: TabProps) {
  const query = useSprint(season, round);
  return (
    <QueryState query={query} isEmpty={(d) => !d?.SprintResults?.length} emptyMessage={NOT_YET}>
      {(race) =>
        race && (
          <SectionCard title="Sprint result">
            <RaceResultsTable results={race.SprintResults!} />
          </SectionCard>
        )
      }
    </QueryState>
  );
}

export function QualifyingTab({ season, round }: TabProps) {
  const query = useQualifying(season, round);
  return (
    <QueryState
      query={query}
      isEmpty={(d) => !d?.QualifyingResults?.length}
      emptyMessage={season < 1994 ? 'Detailed qualifying times aren’t available for this era.' : NOT_YET}
    >
      {(race) =>
        race && (
          <SectionCard title="Qualifying">
            <QualifyingTable results={race.QualifyingResults!} />
          </SectionCard>
        )
      }
    </QueryState>
  );
}

interface StandingsTabProps extends TabProps {
  /** Show places and points gained compared with the round before. */
  compare?: boolean;
  title: string;
  subtitle?: string;
}

export function DriverStandingsTab({ season, round, compare, title, subtitle }: StandingsTabProps) {
  const current = useDriverStandings(season, round);
  const previous = useDriverStandings(season, round - 1, !!compare && round > 1);
  const showCompare = compare && round > 1;
  // Wait for the earlier round so the movement column doesn't pop in later.
  if (showCompare && previous.isPending) return <LoadingRows />;
  return (
    <QueryState query={current} isEmpty={(d) => !d.length} emptyMessage="No standings yet.">
      {(standings) => (
        <SectionCard
          title={title}
          subtitle={[subtitle, 'Tap a driver for their season stats'].filter(Boolean).join(' · ')}
        >
          <DriverStandingsTable standings={standings} previous={showCompare ? previous.data : undefined} />
        </SectionCard>
      )}
    </QueryState>
  );
}

export function ConstructorStandingsTab({ season, round, compare, title, subtitle }: StandingsTabProps) {
  const current = useConstructorStandings(season, round);
  const previous = useConstructorStandings(season, round - 1, !!compare && round > 1);
  const showCompare = compare && round > 1;
  // Wait for the earlier round so the movement column doesn't pop in later.
  if (showCompare && previous.isPending) return <LoadingRows />;
  return (
    <QueryState
      query={current}
      isEmpty={(d) => !d.length}
      emptyMessage={season < 1958 ? 'There was no constructors’ championship before 1958.' : 'No standings yet.'}
    >
      {(standings) => (
        <SectionCard title={title} subtitle={[subtitle, 'Tap a team for its season stats'].filter(Boolean).join(' · ')}>
          <ConstructorStandingsTable standings={standings} previous={showCompare ? previous.data : undefined} />
        </SectionCard>
      )}
    </QueryState>
  );
}

export function ScheduleTab({ race }: { race: Race }) {
  return (
    <SectionCard title="Weekend schedule">
      <Box>
        <SessionSchedule race={race} />
      </Box>
    </SectionCard>
  );
}
