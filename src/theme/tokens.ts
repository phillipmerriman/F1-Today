/**
 * Design tokens — the single source of truth for the app's look.
 *
 * To restyle the app, change values here. `theme.ts` turns these tokens into
 * a Material UI theme, and components read them through `theme.f1` (see
 * `theme.ts` for the type augmentation), so nothing else should hard-code
 * colours, fonts or radii.
 */

export const colors = {
  brand: {
    red: '#E10600',
    redHover: '#FF1E00',
    redDark: '#B30500',
  },
  background: {
    /** Page background ("carbon black"). */
    default: '#15151E',
    /** Cards, tables, menus. */
    paper: '#1F1F27',
    /** Raised surfaces inside cards (selected rows, hovered items). */
    elevated: '#2A2A33',
    /** Top app bar. */
    header: '#0B0B10',
  },
  border: {
    subtle: '#2E2E36',
    default: '#38383F',
    strong: '#67676D',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#B8B8BF',
    muted: '#949498',
    disabled: '#67676D',
  },
  podium: {
    first: '#FFD12E',
    second: '#C9CDD2',
    third: '#CD7F32',
  },
  delta: {
    up: '#00D26A',
    down: '#FF4D4D',
    none: '#949498',
  },
  /** Used for fastest lap / personal best, as on the F1 timing screens. */
  fastest: '#A855F7',
  info: '#3B82F6',
  warning: '#F59E0B',
  success: '#00D26A',
} as const;

export const fonts = {
  /**
   * Headline font. F1's own "Formula1 Display" typeface is licensed, so the
   * stack falls back to Titillium Web. If you own the licence, add an
   * @font-face for "Formula1 Display" in `fonts.css` and it is picked up
   * automatically.
   */
  display: '"Formula1 Display", "Titillium Web", "Helvetica Neue", Arial, sans-serif',
  body: '"Titillium Web", "Helvetica Neue", Arial, sans-serif',
  /** Tabular numbers for times, gaps and points. */
  mono: '"Titillium Web", "Roboto Mono", ui-monospace, monospace',
} as const;

export const fontWeights = {
  regular: 400,
  semibold: 600,
  bold: 700,
  black: 900,
} as const;

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
  /** The rounded top-right corner on F1-style "corner" cards. */
  corner: 16,
  pill: 999,
} as const;

export const layout = {
  /** Max content width on large screens. */
  maxWidth: 1080,
  headerHeight: 56,
  /** Width of the team-colour stripe next to driver and team names. */
  teamStripeWidth: 4,
  /** Thickness of the red accent line used under headers and on corner cards. */
  accentWidth: 2,
} as const;

export const tokens = { colors, fonts, fontWeights, radii, layout } as const;
export type F1Tokens = typeof tokens;
