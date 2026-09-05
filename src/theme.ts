import { Platform } from 'react-native';

export const colors = {
  night: '#0B0716',
  nightDeep: '#04020D',
  nightSoft: '#171034',
  glassEdge: 'rgba(196, 178, 255, 0.35)',
  amber: '#F2B457',
  amberSoft: '#FFD9A0',
  rose: '#E08CA8',
  moon: '#F6F1E7',
  muted: '#9C90BE',
  mutedDim: 'rgba(156, 144, 190, 0.55)',
  danger: '#D9737A',
};

/** Serifen fuer Ueberschriften geben der App einen ruhigen, buchartigen Ton. */
export const fonts = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }) as string,
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) as string,
};

export const type = {
  display: { fontFamily: fonts.serif, fontSize: 30, color: colors.moon, letterSpacing: 0.2 },
  title: { fontFamily: fonts.serif, fontSize: 21, color: colors.moon },
  body: { fontFamily: fonts.sans, fontSize: 16, color: colors.moon, lineHeight: 24 },
  label: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 2.4,
    textTransform: 'uppercase' as const,
  },
  hint: { fontFamily: fonts.sans, fontSize: 14, color: colors.muted, lineHeight: 21 },
};

export const space = { xs: 6, sm: 10, md: 16, lg: 24, xl: 36 };
