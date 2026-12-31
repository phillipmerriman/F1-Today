import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { Link as RouterLink, useParams, useSearchParams } from 'react-router';
import { useDriverSeason, useDriverStandings, useRaceResults, useSchedule } from '../../api/queries';
import type { Constructor, Driver, Race } from '../../api/types';
import { ChampionshipCard } from '../../components/ChampionshipCard';
import { DriverPhoto } from '../../components/DriverPhoto';
import { SpoilerGate } from '../../components/spoilers/SpoilerGate';
import { EmptyState, ErrorState, LoadingRows } from '../../components/QueryState';
import { constructorsOf, driverSeasonStats } from '../../lib/driverStats';
import type { WeekendView } from '../../lib/weekend';
import { teamPath, weekendPath } from '../../routes';
import { getTeamColor } from '../../theme';
import { DnfList } from './DnfList';
import { SeasonLog } from './SeasonLog';
import { SprintTiles, StatTiles } from './StatTiles';
import { TeammateCard } from './TeammateCard';

/** Sprints started in 2021; detailed qualifying data starts in 1994. */
const FIRST_SPRINT_SEASON = 2021;
const FIRST_QUALIFYING_SEASON = 1994;

/** A driver's season so far, as it stood at the weekend being viewed. */
export function DriverPage() {
  const params = useParams();
  const season = Number(params.season);
  const round = Number(params.round);
  const driverId = params.driverId ?? '';
  const [search, setSearch] = useSearchParams();
  const view: WeekendView = search.get('view') === 'post' ? 'post' : 'pre';
  // "Going in" counts the rounds before this one; "after" includes it.
  const cutoff = view === 'post' ? round : round - 1;

  const schedule = useSchedule(season);
  const results = useDriverSeason(season, driverId, 'results');
  const qualifying = useDriverSeason(season, driverId, 'qualifying', season >= FIRST_QUALIFYING_SEASON);
  const sprints = useDriverSeason(season, driverId, 'sprint', season >= FIRST_SPRINT_SEASON);
  const standings = useDriverStandings(season, cutoff, cutoff > 0);
  // After the race, if the driver has no result for this round, check whether the round has results at all.
  const ranThisRound = results.data?.some((r) => Number(r.round) === round);
  const roundResults = useRaceResults(season, round, view === 'post' && results.isSuccess && !ranThisRound);

  if (schedule.isPending || results.isPending) return <LoadingRows rows={10} />;
  if (schedule.isError) return <ErrorState error={schedule.error} onRetry={() => schedule.refetch()} />;
  if (results.isError) return <ErrorState error={results.error} onRetry={() => results.refetch()} />;

  const race = schedule.data.find((r) => Number(r.round) === round);
  const totalRounds = schedule.data.length;
  const anyResult = results.data.flatMap((r) => r.Results ?? []).find((r) => r.Driver.driverId === driverId);
  if (!race) return <EmptyState message={`There’s no round ${round} in ${season}.`} />;
  if (!anyResult) return <EmptyState message={`No ${season} results found for this driver.`} />;

  const stats = driverSeasonStats(
    driverId,
    { results: results.data, qualifying: qualifying.data, sprints: sprints.data },
    cutoff,
  );
  const lastRound = stats.rounds[stats.rounds.length - 1];
  const latestTeam = lastRound?.constructor ?? anyResult.Constructor;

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

      <DriverHeader key={driverId} driver={anyResult.Driver} constructor={latestTeam} race={race} view={view} />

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
        {asOfText(season, round, cutoff, totalRounds, race)}
      </Typography>

      <SpoilerGate season={season} round={round} view={view} races={schedule.data} what="stats">
        {stats.rounds.length === 0 ? (
          <EmptyState
            message={
              cutoff === 0
                ? `This is the season opener, so there are no ${season} stats yet. Switch to “After the race” to include it.`
                : `${anyResult.Driver.familyName} hadn’t raced in ${season} yet at this point.`
            }
          />
        ) : (
          <>
            {standings.isError ? null : (
              <ChampionshipCard
                id={driverId}
                entrants="drivers"
                loading={standings.isPending}
                standings={standings.data?.map((s) => ({
                  id: s.Driver.driverId,
                  name: s.Driver.familyName,
                  position: s.position ?? s.positionText,
                  points: s.points,
                }))}
              />
            )}
            <StatTiles stats={stats} />
            {stats.sprint && <SprintTiles sprint={stats.sprint} />}
            <TeammateCard
              season={season}
              driverId={driverId}
              driverName={anyResult.Driver.familyName}
              constructors={constructorsOf(stats.rounds)}
              cutoff={cutoff}
            />
            {stats.dnfs + stats.dsqs + stats.nonStarts > 0 && <DnfList stats={stats} season={season} />}
            <SeasonLog stats={stats} season={season} />
            {view === 'post' && !ranThisRound && roundResults.isSuccess && (
              <Alert severity="info">
                {roundResults.data?.Results?.length
                  ? `${anyResult.Driver.familyName} didn’t race in round ${round}.`
                  : `Results for round ${round} aren’t in yet, so they’re not counted.`}
              </Alert>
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

interface DriverHeaderProps {
  driver: Driver;
  constructor: Constructor;
  race: Race;
  view: WeekendView;
}

function DriverHeader({ driver, constructor, race, view }: DriverHeaderProps) {
  const age = driver.dateOfBirth ? dayjs(race.date).diff(dayjs(driver.dateOfBirth), 'year') : null;
  const details = [driver.nationality, age != null ? `Age ${age} at this race` : null].filter(Boolean);
  return (
    <Paper
      variant="corner"
      sx={{
        p: { xs: 2, sm: 3 },
        borderLeft: `6px solid ${getTeamColor(constructor.constructorId)}`,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Box sx={{ minWidth: 0, flex: 1 }}>
        {(driver.permanentNumber || driver.code) && (
          <Typography
            component="div"
            sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.5, color: 'text.secondary' }}
          >
            {driver.permanentNumber && (
              <Box
                component="span"
                aria-label={`Number ${driver.permanentNumber}`}
                sx={(t) => ({
                  fontFamily: t.f1.fonts.display,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  fontSize: { xs: '1.6rem', sm: '2rem' },
                  lineHeight: 1,
                  color: 'text.primary',
                })}
              >
                {driver.permanentNumber}
              </Box>
            )}
            {driver.code && (
              <Box component="span" sx={{ fontWeight: 700, letterSpacing: '0.1em' }}>
                {driver.code}
              </Box>
            )}
          </Typography>
        )}
        <Typography sx={{ color: 'text.secondary', fontSize: { xs: '1rem', sm: '1.2rem' }, lineHeight: 1.1 }}>
          {driver.givenName}
        </Typography>
        <Typography
          variant="h2"
          component="h1"
          sx={{
            fontSize: { xs: '1.7rem', sm: '2.6rem' },
            textTransform: 'uppercase',
            lineHeight: 1.05,
            overflowWrap: 'anywhere',
          }}
        >
          {driver.familyName}
        </Typography>
        <Typography sx={{ color: 'text.secondary', mt: 0.75, fontSize: '0.9rem' }}>
          <Link
            component={RouterLink}
            to={teamPath(Number(race.season), Number(race.round), constructor.constructorId, view)}
            color="inherit"
            underline="always"
            sx={{ fontWeight: 600 }}
          >
            {constructor.name}
          </Link>
          {details.map((d) => ` · ${d}`)}
        </Typography>
      </Box>
      <DriverPhoto
        driver={driver}
        constructorId={constructor.constructorId}
        season={Number(race.season)}
        date={race.date}
      />
    </Paper>
  );
}
