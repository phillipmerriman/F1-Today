import { Link as RouterLink } from 'react-router';
import { driverPath, teamPath } from '../routes';
import { useWeekendContext } from './WeekendContext';

/** Link props that make a driver's name open their stats, when shown inside a weekend. */
export function useDriverLink(driverId: string) {
  const weekend = useWeekendContext();
  if (!weekend) return {};
  return {
    component: RouterLink,
    // Always "Going in", so opening a driver never shows this weekend's result.
    to: driverPath(weekend.season, weekend.round, driverId, 'pre'),
  } as const;
}

/** Link props that make a team's name open its stats, when shown inside a weekend. */
export function useTeamLink(constructorId: string) {
  const weekend = useWeekendContext();
  if (!weekend) return {};
  return {
    component: RouterLink,
    // Always "Going in", so opening a team never shows this weekend's result.
    to: teamPath(weekend.season, weekend.round, constructorId, 'pre'),
  } as const;
}

/** Hover style for a tappable driver or team name. */
export const driverLinkSx = {
  color: 'inherit',
  textDecoration: 'none',
  '&:hover .family, &:focus-visible .family': { textDecoration: 'underline', textDecorationThickness: 2 },
} as const;
