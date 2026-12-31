import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { UpNextCard } from '../components/spoilers/UpNextCard';
import { WeekendPicker } from '../components/WeekendPicker';

export function HomePage() {
  return (
    <Stack spacing={3} sx={{ py: { xs: 3, sm: 5 } }}>
      <Box>
        <Typography variant="overline" sx={{ color: 'primary.main' }}>
          Formula 1 stats · 1950 to today
        </Typography>
        <Typography variant="h1" sx={{ fontSize: { xs: '2.25rem', sm: '3.25rem' } }}>
          The championship,
          <br />
          as it stood.
        </Typography>
        <Typography sx={{ color: 'text.secondary', mt: 1.5, maxWidth: 560 }}>
          Pick a race weekend or any date. See the standings going into the weekend, or the results and standings once
          it was over.
        </Typography>
      </Box>
      <UpNextCard />
      <WeekendPicker />
    </Stack>
  );
}
