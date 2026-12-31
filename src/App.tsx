import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { AppHeader } from './components/AppHeader';
import { EmptyState } from './components/QueryState';
import { SpoilerSettingsDialog } from './components/spoilers/SpoilerSettingsDialog';
import { DriverPage } from './pages/driver/DriverPage';
import { HomePage } from './pages/HomePage';
import { TeamPage } from './pages/team/TeamPage';
import { WeekendPage } from './pages/weekend/WeekendPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <AppHeader />
      <SpoilerSettingsDialog />
      <Container
        component="main"
        sx={(t) => ({ flex: 1, maxWidth: `${t.f1.layout.maxWidth}px !important`, px: { xs: 2, sm: 3 } })}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/:season/:round" element={<WeekendPage />} />
          <Route path="/:season/:round/driver/:driverId" element={<DriverPage />} />
          <Route path="/:season/:round/team/:constructorId" element={<TeamPage />} />
          <Route path="*" element={<EmptyState message="Page not found." />} />
        </Routes>
      </Container>
      <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', py: 3, px: 2, textAlign: 'center' }}>
        <Typography variant="caption" component="p">
          Unofficial fan project, not associated with Formula 1. Data from the{' '}
          <Link href="https://github.com/jolpica/jolpica-f1" target="_blank" rel="noopener" color="inherit">
            Jolpica F1 API
          </Link>
          .
        </Typography>
      </Box>
    </Box>
  );
}
