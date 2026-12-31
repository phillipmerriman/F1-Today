import AppBar from '@mui/material/AppBar';
import ShieldIcon from '@mui/icons-material/Shield';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { useSpoilerSettings } from '../lib/spoilerSettings';
import { openSpoilerSettings } from './spoilers/settingsDialog';

export function AppHeader() {
  const { watched } = useSpoilerSettings();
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
        <Box sx={{ flex: 1 }} />
        <Tooltip title={watched ? 'Spoiler shield is on' : 'Spoiler settings'}>
          <IconButton
            onClick={openSpoilerSettings}
            aria-label={watched ? 'Spoiler settings (shield on)' : 'Spoiler settings'}
            sx={{ color: watched ? 'primary.main' : 'text.secondary', mr: -1 }}
          >
            {watched ? <ShieldIcon /> : <ShieldOutlinedIcon />}
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}
