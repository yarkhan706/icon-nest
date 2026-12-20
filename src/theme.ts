/** Icon Nest design language: charcoal canvas, warm cream cards, terracotta accent. */
export const colors = {
  ink: '#161617',
  bg: '#1D1D1F',
  surface: '#2A2A2D',
  surface2: '#343437',
  cream: '#EDE6DA',
  cream2: '#E0D7C7',
  terra: '#C8664A',
  muteDark: '#A29D93',
  muteLight: '#6B665C',
  trackLight: '#D3C9B8',
  trackDark: '#4A4A4D',
  borderLight: '#B9AF9E',
  borderDark: '#55555A',
  wall: '#BE9468',
  danger: '#FF9C8A',
};

export type Tone = 'light' | 'dark';

/** Colours for controls on a cream card (light) or on the charcoal canvas (dark). */
export function palette(tone: Tone) {
  return tone === 'light'
    ? {
        text: colors.ink,
        muted: colors.muteLight,
        track: colors.trackLight,
        fill: colors.ink,
        chip: colors.cream2,
        chipText: colors.ink,
        chipOn: colors.ink,
        chipOnText: colors.cream,
        border: colors.borderLight,
        switchOn: colors.ink,
        switchOff: colors.trackLight,
        tonal: colors.cream2,
        tonalText: colors.ink,
        primary: colors.ink,
        primaryText: colors.cream,
        card: colors.cream2,
      }
    : {
        text: colors.cream,
        muted: colors.muteDark,
        track: colors.trackDark,
        fill: colors.cream,
        chip: colors.surface2,
        chipText: colors.cream,
        chipOn: colors.cream,
        chipOnText: colors.ink,
        border: colors.borderDark,
        switchOn: colors.cream,
        switchOff: colors.trackDark,
        tonal: colors.surface2,
        tonalText: colors.cream,
        primary: colors.cream,
        primaryText: colors.ink,
        card: colors.surface,
      };
}

export const SWATCHES = ['#FFFFFF', '#000000', '#1C1B1F', '#C8664A', '#FFC145', '#2EC4B6', '#3B82F6', '#7C5CFF', '#EC4899'];
export const LABEL_SWATCHES = ['#FFFFFF', '#000000', '#FFC145', '#2EC4B6'];
