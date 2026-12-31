import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useConstructorStandings, useQualifying, useRaceResults } from '../api/queries';
import type { Constructor, Driver, Race } from '../api/types';
import { DriverCell, TeamCell } from './DriverCell';
import { LoadingRows } from './QueryState';
import { SectionCard } from './SectionCard';

interface Entry {
  driver: Driver;
  constructor: Constructor;
  number: string;
}

interface LineupProps {
  race: Race;
  prevRace?: Race;
}

/**
 * Who's racing this weekend, team by team. The entries come from the
 * weekend's results or qualifying, but no positions are shown: teams are
 * ordered by the championship going in (or alphabetically), and drivers by
 * car number, so the list never hints at a result. Before the entry list is
 * out, it shows the previous round's line-up as the expected one.
 */
export function Lineup({ race, prevRace }: LineupProps) {
  const season = Number(race.season);
  const round = Number(race.round);
  const results = useRaceResults(season, round);
  const hasResults = !!results.data?.Results?.length;
  const quali = useQualifying(season, round, results.isSuccess && !hasResults);
  const hasQuali = !!quali.data?.QualifyingResults?.length;
  const needPrev = results.isSuccess && !hasResults && quali.isSuccess && !hasQuali && !!prevRace;
  const prev = useRaceResults(season, round - 1, needPrev);
  const standings = useConstructorStandings(season, round - 1, round > 1);

  const pending =
    results.isPending ||
    (quali.isPending && quali.fetchStatus !== 'idle') ||
    (prev.isPending && prev.fetchStatus !== 'idle') ||
    (standings.isPending && standings.fetchStatus !== 'idle');
  if (pending) return <LoadingRows rows={8} />;

  const source = hasResults
    ? results.data!.Results!
    : hasQuali
      ? quali.data!.QualifyingResults!
      : (prev.data?.Results ?? []);
  const expected = !hasResults && !hasQuali;
  if (!source.length) {
    return (
      <Alert severity="info">
        The entry list for this weekend isn’t available yet. Check back once practice starts.
      </Alert>
    );
  }

  // Group by team. With shared drives (1950s) a driver can appear twice; list them once.
  const teams = new Map<string, { constructor: Constructor; entries: Entry[] }>();
  for (const r of source) {
    let team = teams.get(r.Constructor.constructorId);
    if (!team) {
      team = { constructor: r.Constructor, entries: [] };
      teams.set(r.Constructor.constructorId, team);
    }
    if (!team.entries.some((e) => e.driver.driverId === r.Driver.driverId)) {
      team.entries.push({ driver: r.Driver, constructor: r.Constructor, number: r.number });
    }
  }
  const standingOf = new Map(
    (standings.data ?? []).map((s) => [s.Constructor.constructorId, Number(s.position ?? s.positionText) || 99]),
  );
  const ordered = [...teams.values()].sort(
    (a, b) =>
      (standingOf.get(a.constructor.constructorId) ?? 99) - (standingOf.get(b.constructor.constructorId) ?? 99) ||
      a.constructor.name.localeCompare(b.constructor.name),
  );
  for (const t of ordered) t.entries.sort((a, b) => Number(a.number) - Number(b.number));
  const drivers = ordered.reduce((n, t) => n + t.entries.length, 0);

  return (
    <SectionCard
      title="Line-up"
      subtitle={`${drivers} drivers · ${ordered.length} teams${standingOf.size ? ' · teams in championship order' : ''}`}
    >
      {expected && prevRace && (
        <Box sx={{ px: 2, pb: 1.5 }}>
          <Alert severity="info">
            The entry list isn’t out yet. This is the line-up from round {prevRace.round}, the {prevRace.raceName}.
          </Alert>
        </Box>
      )}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: '1px',
          bgcolor: 'divider',
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        {ordered.map((t) => (
          <Box key={t.constructor.constructorId} sx={{ bgcolor: 'background.paper', px: 2, py: 1.5, minWidth: 0 }}>
            <TeamCell constructor={t.constructor} />
            <Box component="ul" sx={{ listStyle: 'none', m: 0, mt: 1, p: 0, display: 'grid', gap: 0.75 }}>
              {t.entries.map((e) => (
                <Box component="li" key={e.driver.driverId} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Typography
                    aria-label={`Car ${e.number}`}
                    sx={(th) => ({
                      fontFamily: th.f1.fonts.display,
                      fontWeight: 900,
                      fontStyle: 'italic',
                      fontSize: '1.1rem',
                      width: 32,
                      textAlign: 'right',
                      flexShrink: 0,
                      color: 'text.secondary',
                    })}
                  >
                    {e.number}
                  </Typography>
                  <DriverCell driver={e.driver} constructor={e.constructor} showTeam={false} />
                </Box>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </SectionCard>
  );
}
