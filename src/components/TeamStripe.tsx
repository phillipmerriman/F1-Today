import Box from '@mui/material/Box';
import { getTeamColor } from '../theme';

interface TeamStripeProps {
  constructorId?: string;
  height?: number | string;
}

/** The thin vertical bar in the team's colour shown next to driver and team names. */
export function TeamStripe({ constructorId, height = 32 }: TeamStripeProps) {
  return (
    <Box
      aria-hidden
      sx={(theme) => ({
        width: theme.f1.layout.teamStripeWidth,
        height,
        flexShrink: 0,
        borderRadius: 1,
        bgcolor: getTeamColor(constructorId),
      })}
    />
  );
}
