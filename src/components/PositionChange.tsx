import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import Box from '@mui/material/Box';

interface PositionChangeProps {
  /** Places gained: positive = moved up, negative = moved down, null = new entry. */
  change: number | null;
}

export function PositionChange({ change }: PositionChangeProps) {
  if (change === null) {
    return (
      <Box component="span" sx={{ color: 'info.main', fontSize: '0.7rem', fontWeight: 700 }}>
        NEW
      </Box>
    );
  }
  if (change === 0) {
    return (
      <Box component="span" sx={(t) => ({ color: t.f1.colors.delta.none })} aria-label="No change">
        –
      </Box>
    );
  }
  const up = change > 0;
  const Icon = up ? ArrowDropUpIcon : ArrowDropDownIcon;
  return (
    <Box
      component="span"
      aria-label={up ? `Up ${change}` : `Down ${-change}`}
      sx={(t) => ({
        display: 'inline-flex',
        alignItems: 'center',
        fontWeight: 700,
        fontSize: '0.85rem',
        color: up ? t.f1.colors.delta.up : t.f1.colors.delta.down,
      })}
    >
      <Icon fontSize="small" sx={{ mx: -0.5 }} />
      {Math.abs(change)}
    </Box>
  );
}
