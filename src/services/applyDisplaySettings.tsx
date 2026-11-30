import * as React from 'react';
import { Platform, StyleSheet } from 'react-native';

import {
  getDisplaySettings,
  loadDisplaySettings,
  subscribeDisplaySettings,
} from './displaySettings';

// Applies the display settings to every Text and button in the app.
// Imported once at the top of src/app/_layout.tsx.

// eslint-disable-next-line @typescript-eslint/no-require-imports
const RN = require('react-native');

const STRONG: Record<string, string> = {
  '#B98A00': '#4F3A00',
  '#00906F': '#004D38',
  '#0B5394': '#002F5F',
  '#44525A': '#000000',
  '#2E3A42': '#000000',
  '#18533F': '#00301F',
  '#0B2236': '#000000',
};

const PLAIN_FONT = Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' });

function luminance(hex: string) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

function darken(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const part = (shift: number) =>
    Math.round(((n >> shift) & 255) * amount)
      .toString(16)
      .padStart(2, '0');
  return `#${part(16)}${part(8)}${part(0)}`;
}

function pickColor(color: string, textColor: string, highContrast: boolean) {
  const upper = color.toUpperCase();
  const lum = luminance(upper);
  if (lum === null) return null;

  if (textColor === 'black' && lum < 0.6) return '#000000';
  if (textColor === 'navy' && lum < 0.12) return '#0A2A5E';

  if (highContrast) {
    if (STRONG[upper]) return STRONG[upper];
    if (lum > 0.05 && lum < 0.6) return darken(upper, 0.5);
  }
  return null;
}

const useSettings = () =>
  React.useSyncExternalStore(subscribeDisplaySettings, getDisplaySettings, getDisplaySettings);

if (!RN.__ezTextPatched) {
  const OriginalText = RN.Text;
  const OriginalPressable = RN.Pressable;

  // ---------- Text ----------
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ScaledText = (props: any) => {
    const s = useSettings();

    const flat = StyleSheet.flatten(props.style) || {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const extra: any = {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const more: any = {
      android_hyphenationFrequency: 'none', // never split a word with a dash
      textBreakStrategy: 'simple',
    };

    if (typeof flat.fontSize === 'number' && s.textScale !== 1) {
      extra.fontSize = flat.fontSize * s.textScale;
    }

    if (s.lineSpacing || s.textScale !== 1) {
      const size = (extra.fontSize ?? flat.fontSize) as number | undefined;
      if (typeof flat.lineHeight === 'number') {
        extra.lineHeight = flat.lineHeight * s.textScale * (s.lineSpacing ? 1.15 : 1);
      } else if (s.lineSpacing && typeof size === 'number') {
        extra.lineHeight = size * 1.5;
      }
    }

    if (s.letterSpacing) extra.letterSpacing = 0.8;

    if (s.plainFont && typeof flat.fontFamily === 'string') extra.fontFamily = PLAIN_FONT;

    if (s.boldText || s.highContrast) {
      const w = flat.fontWeight;
      if (w === undefined || w === 'normal' || w === '400' || w === '500') extra.fontWeight = '700';
      else if (w === '600' || w === '700' || w === 'bold') extra.fontWeight = '800';
    }

    if (typeof flat.color === 'string' && (s.textColor !== 'standard' || s.highContrast)) {
      const next = pickColor(flat.color, s.textColor, s.highContrast);
      if (next) extra.color = next;
    }

    // A short label stays on ONE line and shrinks a little instead of breaking a word
    if (
      typeof props.children === 'string' &&
      props.numberOfLines == null &&
      props.adjustsFontSizeToFit == null
    ) {
      const text = props.children.trim();
      if (text.length > 0 && text.length <= 18) {
        more.numberOfLines = 1;
        more.adjustsFontSizeToFit = true;
        more.minimumFontScale = 0.5;
      }
    }

    return <OriginalText {...more} {...props} style={[props.style, extra]} />;
  };
  ScaledText.displayName = 'Text';

  Object.defineProperty(RN, 'Text', {
    configurable: true,
    enumerable: true,
    get: () => ScaledText,
  });

  // ---------- Buttons: bigger tap area ----------
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const RoomyPressable = (props: any) => {
    const { bigTaps } = useSettings();
    return <OriginalPressable {...props} hitSlop={bigTaps ? 18 : props.hitSlop} />;
  };
  RoomyPressable.displayName = 'Pressable';

  Object.defineProperty(RN, 'Pressable', {
    configurable: true,
    enumerable: true,
    get: () => RoomyPressable,
  });

  // ---------- Reduce motion ----------
  try {
    const A = RN.Animated;
    const originalTiming = A.timing;
    const originalLoop = A.loop;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    A.timing = (value: any, config: any) =>
      originalTiming(
        value,
        getDisplaySettings().reduceMotion ? { ...config, duration: 0, delay: 0 } : config,
      );

    // Endless loops (ripples, pulses) simply don't run when motion is reduced
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    A.loop = (animation: any, config: any) =>
      getDisplaySettings().reduceMotion
        ? {
            start: (callback?: (result: { finished: boolean }) => void) => callback?.({ finished: true }),
            stop: () => {},
            reset: () => {},
            _startNativeLoop: () => {},
            _isUsingNativeDriver: () => false,
          }
        : originalLoop(animation, config);
  } catch {
    // If this version of React Native doesn't allow it, motion just stays as it was
  }

  RN.__ezTextPatched = true;
  void loadDisplaySettings();
}