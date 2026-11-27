import { alpha, createTheme } from '@mui/material/styles';
import { tokens, type F1Tokens } from './tokens';

/*
 * Type augmentation: makes `theme.f1` (the raw tokens) available everywhere,
 * and registers the custom `corner` Paper variant.
 */
declare module '@mui/material/styles' {
  interface Theme {
    f1: F1Tokens;
  }
  interface ThemeOptions {
    f1?: F1Tokens;
  }
}

declare module '@mui/material/Paper' {
  interface PaperPropsVariantOverrides {
    /** F1-style card with a red top and right edge and a rounded top-right corner. */
    corner: true;
  }
}

const { colors, fonts, fontWeights, radii, layout } = tokens;

export const theme = createTheme({
  f1: tokens,
  palette: {
    mode: 'dark',
    primary: {
      main: colors.brand.red,
      light: colors.brand.redHover,
      dark: colors.brand.redDark,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: colors.text.primary,
      contrastText: colors.background.default,
    },
    background: {
      default: colors.background.default,
      paper: colors.background.paper,
    },
    text: {
      primary: colors.text.primary,
      secondary: colors.text.secondary,
      disabled: colors.text.disabled,
    },
    divider: colors.border.default,
    success: { main: colors.success },
    warning: { main: colors.warning },
    info: { main: colors.info },
    error: { main: colors.delta.down },
  },
  shape: {
    borderRadius: radii.md,
  },
  typography: {
    fontFamily: fonts.body,
    fontWeightRegular: fontWeights.regular,
    fontWeightMedium: fontWeights.semibold,
    fontWeightBold: fontWeights.bold,
    h1: {
      fontFamily: fonts.display,
      fontWeight: fontWeights.black,
      fontSize: '2.5rem',
      lineHeight: 1.05,
      letterSpacing: '-0.01em',
    },
    h2: { fontFamily: fonts.display, fontWeight: fontWeights.black, fontSize: '2rem', lineHeight: 1.1 },
    h3: { fontFamily: fonts.display, fontWeight: fontWeights.bold, fontSize: '1.6rem', lineHeight: 1.15 },
    h4: { fontFamily: fonts.display, fontWeight: fontWeights.bold, fontSize: '1.3rem', lineHeight: 1.2 },
    h5: {
      fontFamily: fonts.display,
      fontWeight: fontWeights.bold,
      fontSize: '1.1rem',
      textTransform: 'uppercase',
      letterSpacing: '0.02em',
    },
    h6: {
      fontFamily: fonts.display,
      fontWeight: fontWeights.bold,
      fontSize: '0.95rem',
      textTransform: 'uppercase',
      letterSpacing: '0.03em',
    },
    subtitle1: { fontWeight: fontWeights.semibold },
    subtitle2: { fontWeight: fontWeights.semibold, color: colors.text.secondary },
    button: {
      fontFamily: fonts.display,
      fontWeight: fontWeights.bold,
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
    },
    overline: { fontFamily: fonts.display, fontWeight: fontWeights.bold, letterSpacing: '0.12em', lineHeight: 1.6 },
    caption: { color: colors.text.muted },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: colors.background.default,
          fontVariantNumeric: 'tabular-nums',
          WebkitTapHighlightColor: 'transparent',
        },
        '::selection': { backgroundColor: alpha(colors.brand.red, 0.5) },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'transparent' },
      styleOverrides: {
        root: {
          backgroundColor: colors.background.header,
          borderBottom: `${layout.accentWidth}px solid ${colors.brand.red}`,
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
        outlined: { borderColor: colors.border.default },
      },
      variants: [
        {
          props: { variant: 'corner' },
          style: {
            backgroundColor: colors.background.paper,
            borderTop: `${layout.accentWidth}px solid ${colors.brand.red}`,
            borderRight: `${layout.accentWidth}px solid ${colors.brand.red}`,
            borderTopRightRadius: radii.corner,
            borderTopLeftRadius: 0,
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
          },
        },
      ],
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: radii.md, paddingInline: 20, minHeight: 44 },
        sizeLarge: { minHeight: 52, fontSize: '1rem' },
        outlined: { borderColor: colors.border.strong, '&:hover': { borderColor: colors.text.primary } },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44 },
        indicator: { height: 3, backgroundColor: colors.brand.red },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 44,
          fontFamily: fonts.display,
          fontWeight: fontWeights.bold,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: colors.text.muted,
          '&.Mui-selected': { color: colors.text.primary },
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { backgroundColor: colors.background.paper, borderRadius: radii.pill, padding: 4, gap: 4 },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          border: 'none',
          borderRadius: `${radii.pill}px !important`,
          fontFamily: fonts.display,
          fontWeight: fontWeights.bold,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: colors.text.secondary,
          paddingInline: 16,
          '&.Mui-selected': {
            backgroundColor: colors.brand.red,
            color: '#FFFFFF',
            '&:hover': { backgroundColor: colors.brand.redHover },
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: colors.background.default,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.border.default },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colors.border.strong },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { backgroundColor: colors.background.elevated, border: `1px solid ${colors.border.default}` },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: fonts.display,
          fontWeight: fontWeights.bold,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          borderRadius: radii.sm,
        },
        sizeSmall: { height: 22, fontSize: '0.7rem' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${colors.border.subtle}` },
        head: {
          fontFamily: fonts.display,
          fontWeight: fontWeights.bold,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          fontSize: '0.7rem',
          color: colors.text.muted,
        },
        sizeSmall: { paddingBlock: 10, paddingInline: 8 },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: { '&:hover': { backgroundColor: colors.background.elevated } },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: radii.md },
      },
    },
    MuiSkeleton: {
      styleOverrides: { root: { backgroundColor: colors.background.elevated } },
    },
  },
});
