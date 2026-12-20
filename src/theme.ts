import { MD3LightTheme } from 'react-native-paper';

/** Material Design 3 light theme (white surfaces, violet accent). */
export const paperTheme = {
  ...MD3LightTheme,
  roundness: 4,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#6750A4',
    onPrimary: '#FFFFFF',
    primaryContainer: '#EADDFF',
    onPrimaryContainer: '#21005D',
    secondaryContainer: '#E8DEF8',
    onSecondaryContainer: '#1D192B',
    background: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceVariant: '#F3EDF7',
    onSurface: '#1C1B1F',
    onSurfaceVariant: '#49454F',
    outline: '#79747E',
    outlineVariant: '#CAC4D0',
    error: '#B3261E',
  },
};

/** Plain colours for places that don't use Paper components. */
export const colors = {
  bg: '#FFFFFF',
  surface: '#F3EDF7',
  text: '#1C1B1F',
  muted: '#79747E',
  accent: '#6750A4',
  stage: '#8E8E98',
};

export const SWATCHES = ['#FFFFFF', '#000000', '#F4F4F5', '#FF6B6B', '#FFC145', '#2EC4B6', '#3B82F6', '#6750A4', '#EC4899', '#8B5E3C'];
export const LABEL_SWATCHES = ['#FFFFFF', '#000000', '#FFC145', '#2EC4B6'];
