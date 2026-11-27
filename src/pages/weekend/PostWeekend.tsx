import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useState } from 'react';
import type { Race } from '../../api/types';
import { isSprintWeekend } from '../../lib/weekend';
import { ConstructorStandingsTab, DriverStandingsTab, QualifyingTab, RaceTab, SprintTab } from './tabs';

type PostTab = 'race' | 'sprint' | 'quali' | 'drivers' | 'teams';

/** "End of the weekend": race, sprint and qualifying results, and the standings after this round. */
export function PostWeekend({ race }: { race: Race }) {
  const season = Number(race.season);
  const round = Number(race.round);
  const sprint = isSprintWeekend(race);
  const [tab, setTab] = useState<PostTab>('race');
  const activeTab = tab === 'sprint' && !sprint ? 'race' : tab;
  const subtitle = `After round ${round}, ${race.raceName}`;

  return (
    <Stack spacing={2}>
      <Tabs
        value={activeTab}
        onChange={(_, v: PostTab) => setTab(v)}
        variant="scrollable"
        allowScrollButtonsMobile
        scrollButtons="auto"
      >
        <Tab value="race" label="Race" />
        {sprint && <Tab value="sprint" label="Sprint" />}
        <Tab value="quali" label="Qualifying" />
        <Tab value="drivers" label="Drivers" />
        <Tab value="teams" label="Teams" />
      </Tabs>

      {activeTab === 'race' && <RaceTab season={season} round={round} />}
      {activeTab === 'sprint' && <SprintTab season={season} round={round} />}
      {activeTab === 'quali' && <QualifyingTab season={season} round={round} />}
      {activeTab === 'drivers' && (
        <DriverStandingsTab season={season} round={round} compare title="Drivers’ standings" subtitle={subtitle} />
      )}
      {activeTab === 'teams' && (
        <ConstructorStandingsTab season={season} round={round} compare title="Teams’ standings" subtitle={subtitle} />
      )}
    </Stack>
  );
}
