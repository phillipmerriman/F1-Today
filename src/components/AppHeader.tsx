import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';

export function AppHeader() {
  return (
    <AppBar position="sticky">
      <Toolbar
        sx={(t) => ({
          minHeight: `${t.f1.layout.headerHeight}px !important`,
          maxWidth: t.f1.layout.maxWidth,
          width: '100%',
          mx: 'auto',
        })}
      >
        <Box
          component={RouterLink}
          to="/"
          sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, color: 'inherit', textDecoration: 'none' }}
          aria-label="F1 Today home"
        >
          <Typography
            component="span"
            sx={{
              fontWeight: 900,
              fontStyle: 'italic',
              fontSize: '1.6rem',
              color: 'primary.main',
              lineHeight: 1,
              letterSpacing: '-0.02em',
            }}
          >
            F1
          </Typography>
          <Typography
            component="span"
            sx={{ fontWeight: 700, fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '0.12em' }}
          >
            Today
          </Typography>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
