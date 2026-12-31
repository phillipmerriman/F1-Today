import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Constructor, Driver } from '../api/types';
import { TeamStripe } from './TeamStripe';
import { driverLinkSx, useDriverLink, useTeamLink } from './driverLink';

interface DriverCellProps {
  driver: Driver;
  constructor?: Constructor;
  /** Hide the first name on small screens. Use in tables with many columns. */
  compact?: boolean;
  /** Show the team name under the driver's name (default). Turn off where the team is already shown. */
  showTeam?: boolean;
}

/**
 * Team stripe, then "Max VERSTAPPEN" over the team name, as on F1 timing
 * screens. Inside a weekend page it links to the driver's stats.
 */
export function DriverCell({ driver, constructor, compact, showTeam = true }: DriverCellProps) {
  const link = useDriverLink(driver.driverId);
  return (
    <Box {...link} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, ...driverLinkSx }}>
      <TeamStripe constructorId={constructor?.constructorId} />
      <Box sx={{ minWidth: 0 }}>
        <Typography noWrap sx={{ lineHeight: 1.2, fontSize: '0.95rem' }}>
          <Box
            component="span"
            sx={{ fontWeight: 400, mr: 0.5, display: compact ? { xs: 'none', sm: 'inline' } : 'inline' }}
          >
            {driver.givenName}
          </Box>
          <Box component="span" className="family" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
            {driver.familyName}
          </Box>
        </Typography>
        {constructor && showTeam && (
          <Typography noWrap variant="caption" component="div" sx={{ lineHeight: 1.3 }}>
            {constructor.name}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

interface TeamCellProps {
  constructor: Constructor;
}

/** Team stripe and name. Inside a weekend page it links to the team's stats. */
export function TeamCell({ constructor }: TeamCellProps) {
  const link = useTeamLink(constructor.constructorId);
  return (
    <Box {...link} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, ...driverLinkSx }}>
      <TeamStripe constructorId={constructor.constructorId} height={24} />
      <Typography noWrap className="family" sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.95rem' }}>
        {constructor.name}
      </Typography>
    </Box>
  );
}
