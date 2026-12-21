import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import { useDriverPhoto } from '../api/useDriverPhoto';
import type { Driver } from '../api/types';
import { getTeamColor } from '../theme';

interface DriverPhotoProps {
  driver: Driver;
  constructorId?: string;
  season: number;
  /** The race date, so the headshot matches that weekend's line-up. */
  date: string;
  size?: { xs: number; sm: number };
}

/**
 * The driver's photo on their team colour, as on F1 TV. Shows nothing at all
 * if no photo can be found, so the layout falls back to name and number.
 */
export function DriverPhoto({ driver, constructorId, season, date, size = { xs: 88, sm: 120 } }: DriverPhotoProps) {
  const { photo, loading, onError } = useDriverPhoto(driver, season, date);
  const teamColor = getTeamColor(constructorId);

  if (loading) {
    return <Skeleton variant="rounded" sx={{ width: size, height: size, flexShrink: 0, borderRadius: 2 }} />;
  }
  if (!photo) return null;

  return (
    <Box sx={{ flexShrink: 0, width: size, textAlign: 'center' }}>
      <Box
        sx={(t) => ({
          width: size,
          height: size,
          borderRadius: 2,
          borderTopRightRadius: t.f1.radii.corner,
          overflow: 'hidden',
          // Cut-out headshots sit on a fade of the team colour.
          background: photo.cutout
            ? `linear-gradient(160deg, ${teamColor} 0%, ${t.f1.colors.background.elevated} 85%)`
            : t.f1.colors.background.elevated,
        })}
      >
        <Box
          component="img"
          src={photo.src}
          alt={`${driver.givenName} ${driver.familyName}`}
          onError={onError}
          loading="lazy"
          sx={{
            width: '100%',
            height: '100%',
            display: 'block',
            objectFit: photo.cutout ? 'contain' : 'cover',
            objectPosition: photo.cutout ? 'center bottom' : 'center 20%',
          }}
        />
      </Box>
      <Link
        href={photo.href}
        target="_blank"
        rel="noopener"
        underline={photo.href ? 'hover' : 'none'}
        color="text.disabled"
        sx={{ fontSize: '0.6rem', display: 'block', mt: 0.5, pointerEvents: photo.href ? 'auto' : 'none' }}
      >
        Photo: {photo.source}
      </Link>
    </Box>
  );
}
