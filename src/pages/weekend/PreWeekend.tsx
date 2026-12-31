import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router';
import { useRaceResults } from '../../api/queries';
import type { Race } from '../../api/types';
import { Lineup } from '../../components/Lineup';
import { Podium } from '../../components/Podium';
import { SectionCard } from '../../components/SectionCard';
import { weekendPath } from '../../routes';
import { ConstructorStandingsTab, DriverStandingsTab } from './tabs';

type PreTab = 'drivers' | 'teams' | 'lineup';

/** "Going into the weekend": standings after the previous round, last race's podium and the schedule. */
export function PreWeekend({ race, prevRace }: { race: Race; prevRace?: Race }) {
  const season = Number(race.season);
  const round = Number(race.round);
  const isOpener = round === 1;
  const [tab, setTab] = useState<PreTab>(isOpener ? 'lineup' : 'drivers');
  // The opener has no standings yet, so it only shows the line-up.
  const activeTab = isOpener ? 'lineup' : tab;

  const afterRound = prevRace ? `After round ${prevRace.round}, ${prevRace.raceName}` : undefined;

  return (
    <Stack spacing={2}>
      {isOpener ? (
        <Alert
          severity="info"
          action={
            season > 1950 && (
              <Button
                component={RouterLink}
                to={weekendPath(season - 1, 'last', 'post')}
                color="inherit"
                size="small"
                sx={{ whiteSpace: 'nowrap' }}
              >
                {season - 1} final
              </Button>
            )
          }
        >
          This is the season opener, so there are no {season} standings yet.
        </Alert>
      ) : (
        prevRace && <LastTimeOut race={prevRace} />
      )}

      {!isOpener && (
        <Tabs value={activeTab} onChange={(_, v: PreTab) => setTab(v)} variant="fullWidth">
          <Tab value="drivers" label="Drivers" />
          <Tab value="teams" label="Teams" />
          <Tab value="lineup" label="Line-up" />
        </Tabs>
      )}

      {activeTab === 'drivers' && (
        <DriverStandingsTab season={season} round={round - 1} title="Drivers’ standings" subtitle={afterRound} />
      )}
      {activeTab === 'teams' && (
        <ConstructorStandingsTab season={season} round={round - 1} title="Teams’ standings" subtitle={afterRound} />
      )}
      {activeTab === 'lineup' && <Lineup race={race} prevRace={prevRace} />}
    </Stack>
  );
}

function LastTimeOut({ race }: { race: Race }) {
  const results = useRaceResults(Number(race.season), Number(race.round));
  const podium = results.data?.Results;
  if (!podium || podium.length < 3) return null;
  return (
    <SectionCard title="Last time out" subtitle={race.raceName}>
      <Stack sx={{ px: 2, pb: 2 }}>
        <Podium results={podium} />
      </Stack>
    </SectionCard>
  );
}
