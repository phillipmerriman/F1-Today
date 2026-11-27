import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

interface SectionCardProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
}

/** A titled card: the standard container for a table or list on a weekend page. */
export function SectionCard({ title, subtitle, children }: SectionCardProps) {
  return (
    <Paper sx={{ overflow: 'hidden' }}>
      {(title || subtitle) && (
        <Box sx={{ px: 2, pt: 2, pb: 1 }}>
          {title && <Typography variant="h5">{title}</Typography>}
          {subtitle && <Typography variant="caption">{subtitle}</Typography>}
        </Box>
      )}
      {children}
    </Paper>
  );
}
