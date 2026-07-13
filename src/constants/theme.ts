/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#443E2B',
    background: '#FFF5C9',
    backgroundElement: '#FFFDF2',
    backgroundSelected: '#FBEFC0',
    textSecondary: '#8C8462',
  },
  dark: {
    text: '#F5F0E1',
    background: '#211E16',
    backgroundElement: '#2D2A1F',
    backgroundSelected: '#3A3527',
    textSecondary: '#B2A98C',
  },
} as const;

/**
 * Brand / semantic accent colors, shared across light & dark. The app is themed around a
 * warm cream (#FFF5C9); the interactive accents are a pastel trio, assigned by area:
 *   purple = Stock / brand, green = grocery & "in-stock" positives, blue = the Assistant.
 * Low/out stay warm (amber / coral) so warnings read against the cream.
 */
export const Accent = {
  primary: '#8770D6', // pastel purple — Stock / brand
  primaryOn: '#FFFFFF',
  green: '#3DA679', // pastel green — grocery / positive actions
  greenOn: '#FFFFFF',
  blue: '#4E93D4', // pastel blue — Assistant
  blueOn: '#FFFFFF',
  lowBg: '#F7C97A',
  lowOn: '#6E4A12',
  lowText: '#B9821F',
  outBg: '#F5A6AE',
  outOn: '#7E1E27',
  danger: '#E06A78',
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
