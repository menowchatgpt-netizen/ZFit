/**
 * Design tokens — the single source of truth for the entire visual language.
 * Tweak here to re-skin the app globally.
 */

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 36,
  xxxl: 48,
} as const;

export const typography = {
  display: { fontSize: 40, lineHeight: 46, fontWeight: '700' as const, letterSpacing: -0.6 },
  h1:      { fontSize: 30, lineHeight: 36, fontWeight: '700' as const, letterSpacing: -0.4 },
  h2:      { fontSize: 24, lineHeight: 30, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3:      { fontSize: 20, lineHeight: 26, fontWeight: '600' as const, letterSpacing: -0.2 },
  title:   { fontSize: 17, lineHeight: 22, fontWeight: '600' as const, letterSpacing: -0.1 },
  body:    { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const, letterSpacing: 0.1 },
  micro:   { fontSize: 11, lineHeight: 14, fontWeight: '500' as const, letterSpacing: 0.6 },
} as const;

export const motion = {
  fast: 180,
  base: 280,
  slow: 480,
  page: 360,
  spring: { damping: 18, stiffness: 180, mass: 0.9 },
  springSoft: { damping: 22, stiffness: 140, mass: 1 },
} as const;

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  /** App-wide background */
  background: string;
  /** Background of layered surfaces (cards) */
  surface: string;
  /** Background of nested layered surfaces */
  surfaceElevated: string;
  /** Subtle surface used inside cards */
  surfaceMuted: string;
  /** Hairline / border / divider */
  border: string;
  /** Stronger separator */
  borderStrong: string;
  /** Primary text */
  text: string;
  /** Secondary text */
  textMuted: string;
  /** Disabled / tertiary text */
  textDim: string;

  /** Brand accent (used for primary CTAs, links, highlights) */
  primary: string;
  primarySoft: string;
  onPrimary: string;

  /** AI accent — used for the central AI button & AI bubbles */
  ai: string;
  aiSoft: string;

  /** Status */
  success: string;
  warning: string;
  danger: string;

  /** Glass / blur layer overlay tint */
  glass: string;
  /** Glass border (1 px hairline) */
  glassBorder: string;
  /** Tab bar background tint over blur */
  tabBar: string;

  /** Gradient stops, ordered start → end */
  gradientPrimary: [string, string];
  gradientAi: [string, string, string];
  gradientHero: [string, string, string];
  gradientCard: [string, string];
}

const dark: ThemeColors = {
  background: '#05060A',
  surface: '#0C0E14',
  surfaceElevated: '#11141C',
  surfaceMuted: '#161A24',
  border: 'rgba(255,255,255,0.06)',
  borderStrong: 'rgba(255,255,255,0.12)',
  text: '#F4F6FB',
  textMuted: '#A8B0C2',
  textDim: '#6E7689',

  primary: '#7CFFB2',
  primarySoft: 'rgba(124,255,178,0.16)',
  onPrimary: '#04140B',

  ai: '#8E7BFF',
  aiSoft: 'rgba(142,123,255,0.18)',

  success: '#5EE6A0',
  warning: '#FFC46B',
  danger: '#FF6B81',

  glass: 'rgba(20,22,30,0.55)',
  glassBorder: 'rgba(255,255,255,0.08)',
  tabBar: 'rgba(10,11,16,0.72)',

  gradientPrimary: ['#7CFFB2', '#34D399'],
  gradientAi: ['#8E7BFF', '#5BC0FF', '#7CFFB2'],
  gradientHero: ['#0B0D14', '#0E1320', '#080912'],
  gradientCard: ['rgba(255,255,255,0.04)', 'rgba(255,255,255,0.01)'],
};

const light: ThemeColors = {
  background: '#F4F5F8',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#F0F2F6',
  border: 'rgba(15,17,24,0.08)',
  borderStrong: 'rgba(15,17,24,0.16)',
  text: '#0B0D14',
  textMuted: '#525968',
  textDim: '#8A91A0',

  primary: '#0FB67A',
  primarySoft: 'rgba(15,182,122,0.12)',
  onPrimary: '#FFFFFF',

  ai: '#5B47E5',
  aiSoft: 'rgba(91,71,229,0.12)',

  success: '#0FB67A',
  warning: '#E59A2B',
  danger: '#E5455B',

  glass: 'rgba(255,255,255,0.65)',
  glassBorder: 'rgba(15,17,24,0.06)',
  tabBar: 'rgba(255,255,255,0.78)',

  gradientPrimary: ['#0FB67A', '#34D399'],
  gradientAi: ['#5B47E5', '#3B82F6', '#0FB67A'],
  gradientHero: ['#FFFFFF', '#F4F5F8', '#EAEDF2'],
  gradientCard: ['rgba(15,17,24,0.02)', 'rgba(15,17,24,0.005)'],
};

export const palettes: Record<ThemeMode, ThemeColors> = { dark, light };

export const shadows = {
  /** Soft elevated card shadow */
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 12,
  },
  /** Floating glow used by the AI button */
  glow: {
    shadowColor: '#8E7BFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 24,
    elevation: 16,
  },
  /** Subtle press-state shadow */
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 6,
  },
} as const;
