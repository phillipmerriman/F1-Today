import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

export interface Tile {
  label: string;
  value: ReactNode;
  /** Small line under the label, e.g. "of 12 starts". */
  note?: string;
}

/** A grid of big-number stat tiles with hairlines between them. */
export function TileGrid({ tiles, columns = 3 }: { tiles: Tile[]; columns?: number }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: `repeat(${columns}, 1fr)`, sm: 'repeat(4, 1fr)' },
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      {tiles.map((t) => (
        <Box
          key={t.label}
          sx={(theme) => ({
            p: { xs: 1.5, sm: 2 },
            minWidth: 0,
            // Hairlines between tiles; a short last row leaves no grey gap.
            boxShadow: `inset -1px -1px 0 ${theme.palette.divider}`,
          })}
        >
          <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.6rem', sm: '1.9rem' }, lineHeight: 1.1 }}>
            {t.value}
          </Typography>
          <Typography noWrap sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', mt: 0.25 }}>
            {t.label}
          </Typography>
          {t.note && (
            <Typography noWrap variant="caption" component="div" sx={{ color: 'text.disabled' }}>
              {t.note}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}
