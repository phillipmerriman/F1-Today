import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, useParams, useSearchParams } from 'react-router';
import { useConstructorStandings, useSchedule, useTeamSeason } from '../../api/queries';
import type { Constructor, Race } from '../../api/types';
import { ChampionshipCard } from '../../components/ChampionshipCard';
import { EmptyState, ErrorState, LoadingRows } from '../../components/QueryState';
import { SpoilerGate } from '../../components/spoilers/SpoilerGate';
import { teammateBattles } from '../../lib/driverStats';
import { teamSeasonStats } from '../../lib/teamStats';
import type { WeekendView } from '../../lib/weekend';
import { weekendPath } from '../../routes';
import { getTeamColor } from '../../theme';
import { TeamDnfList, TeamDrivers, TeamHeadToHead, TeamSeasonLog, TeamSprintTiles, TeamStatTiles } from './TeamCards';

const FIRST_SPRINT_SEASON = 2021;
const FIRST_QUALIFYING_SEASON = 1994;
/** The constructors' championship started in 1958. */
const FIRST_CONSTRUCTORS_SEASON = 1958;

/** A team's season so far, as it stood at the weekend being viewed. */
export function TeamPage() {
  const params = useParams();
  const season = Number(params.season);
  const round = Number(params.round);
  const constructorId = params.constructorId ?? '';
  const [search, setSearch] = useSearchParams();
  const view: WeekendView = search.get('view') === 'post' ? 'post' : 'pre';
  // "Going in" counts the rounds before this one; "after" includes it.
  const cutoff = view === 'post' ? round : round - 1;

  const schedule = useSchedule(season);
  const results = useTeamSeason(season, constructorId, 'results');
  const qualifying = useTeamSeason(season, constructorId, 'qualifying', season >= FIRST_QUALIFYING_SEASON);
  const sprints = useTeamSeason(season, constructorId, 'sprint', season >= FIRST_SPRINT_SEASON);
  const standings = useConstructorStandings(season, cutoff, cutoff > 0 && season >= FIRST_CONSTRUCTORS_SEASON);

  if (schedule.isPending || results.isPending) return <LoadingRows rows={10} />;
  if (schedule.isError) return <ErrorState error={schedule.error} onRetry={() => schedule.refetch()} />;
  if (results.isError) return <ErrorState error={results.error} onRetry={() => results.refetch()} />;

  const race = schedule.data.find((r) => Number(r.round) === round);
  const anyResult = results.data.flatMap((r) => r.Results ?? [])[0];
  if (!race) return <EmptyState message={`There’s no round ${round} in ${season}.`} />;
  if (!anyResult) return <EmptyState message={`No ${season} results found for this team.`} />;

  const constructor = anyResult.Constructor;
  const teamData = { results: results.data, qualifying: qualifying.data, sprints: sprints.data };
  const stats = teamSeasonStats(teamData, cutoff);
  const lead = stats.drivers[0];
  const battle = lead ? teammateBattles(lead.driver.driverId, [{ constructor, ...teamData }], cutoff)[0] : undefined;
  const ranThisRound = results.data.some((r) => Number(r.round) === round);

  function setView(next: WeekendView | null) {
    if (!next) return;
    setSearch(
      (prev) => {
        prev.set('view', next);
        return prev;
      },
      { replace: true },
    );
  }

  return (
    <Stack spacing={2} sx={{ py: { xs: 2, sm: 3 } }}>
      <Box>
        <Button
          component={RouterLink}
          to={weekendPath(season, round, view)}
          startIcon={<ArrowBackIcon />}
          color="secondary"
          size="small"
        >
          {race.raceName}
        </Button>
      </Box>

      <TeamHeader constructor={constructor} season={season} />

      <ToggleButtonGroup
        value={view}
        exclusive
        fullWidth
        onChange={(_, v: WeekendView | null) => setView(v)}
        aria-label="Stats as of"
      >
        <ToggleButton value="pre">Going in</ToggleButton>
        <ToggleButton value="post">After the race</ToggleButton>
      </ToggleButtonGroup>

      <Typography variant="caption" component="p" sx={{ mt: '8px !important' }}>
        {asOfText(season, round, cutoff, schedule.data.length, race)}
      </Typography>

      <SpoilerGate season={season} round={round} view={view} races={schedule.data} what="stats">
        {stats.races === 0 ? (
          <EmptyState
            message={
              cutoff === 0
                ? `This is the season opener, so there are no ${season} stats yet. Switch to “After the race” to include it.`
                : `${constructor.name} hadn’t raced in ${season} yet at this point.`
            }
          />
        ) : (
          <>
            {season < FIRST_CONSTRUCTORS_SEASON ? (
              <Alert severity="info">There was no constructors’ championship before {FIRST_CONSTRUCTORS_SEASON}.</Alert>
            ) : (
              !standings.isError && (
                <ChampionshipCard
                  id={constructorId}
                  entrants="teams"
                  loading={standings.isPending}
                  standings={standings.data?.map((s) => ({
                    id: s.Constructor.constructorId,
                    name: s.Constructor.name,
                    position: s.position ?? s.positionText,
                    points: s.points,
                  }))}
                />
              )
            )}
            <TeamStatTiles stats={stats} />
            {stats.sprint && <TeamSprintTiles sprint={stats.sprint} />}
            <TeamDrivers stats={stats} season={season} round={round} view={view} constructorId={constructorId} />
            {battle && lead && <TeamHeadToHead record={battle} driverName={lead.driver.familyName} />}
            {stats.dnfs + stats.dsqs > 0 && <TeamDnfList stats={stats} season={season} />}
            <TeamSeasonLog stats={stats} season={season} />
            {view === 'post' && !ranThisRound && (
              <Alert severity="info">Results for round {round} aren’t in yet, so they’re not counted.</Alert>
            )}
          </>
        )}
      </SpoilerGate>
    </Stack>
  );
}

function asOfText(season: number, round: number, cutoff: number, totalRounds: number, race: Race): string {
  if (cutoff === 0) return `${season} season · going into round 1, the ${race.raceName}`;
  if (cutoff === round) return `${season} season · after round ${round} of ${totalRounds}`;
  return `${season} season · going into round ${round} of ${totalRounds} (after round ${cutoff})`;
}

// The header sits above the spoiler cover, so it shows nothing that depends on results (not even the line-up).
function TeamHeader({ constructor, season }: { constructor: Constructor; season: number }) {
  return (
    <Paper
      variant="corner"
      sx={{ p: { xs: 2, sm: 3 }, borderLeft: `6px solid ${getTeamColor(constructor.constructorId)}` }}
    >
      <Typography variant="overline" component="div" sx={{ color: 'text.secondary', lineHeight: 1.4 }}>
        {season} season{constructor.nationality ? ` · ${constructor.nationality}` : ''}
      </Typography>
      <Typography
        variant="h2"
        component="h1"
        sx={{
          fontSize: { xs: '1.9rem', sm: '2.6rem' },
          textTransform: 'uppercase',
          lineHeight: 1.05,
          overflowWrap: 'anywhere',
        }}
      >
        {constructor.name}
      </Typography>
    </Paper>
  );
}
