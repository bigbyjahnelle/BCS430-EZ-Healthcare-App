import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';

// Everything the person can customize about how the app looks and behaves.

export type TextColor = 'standard' | 'black' | 'navy';
export type Background = 'waves' | 'cream' | 'white';
export type HomeLayout = 'standard' | 'onePage' | 'onePageList';
export type ScreenTint = 'none' | 'warm' | 'dim';

export type DisplaySettings = {
  textScale: number; // 1 = normal
  boldText: boolean;
  lineSpacing: boolean;
  letterSpacing: boolean;
  plainFont: boolean; // plain sans-serif instead of the serif headings
  textColor: TextColor;
  background: Background;
  highContrast: boolean;
  screenTint: ScreenTint; // soft filter over the whole screen
  homeLayout: HomeLayout;
  bigTaps: boolean; // larger area around every button
  reduceMotion: boolean;
  visualAlerts: boolean;
  stickyAlerts: boolean; // reminder banner stays until dismissed
};

export const MIN_TEXT_SCALE = 0.85;
export const MAX_TEXT_SCALE = 1.6;

const STORAGE_KEY = 'ez.displaySettings.v3';

export const DEFAULTS: DisplaySettings = {
  textScale: 1,
  boldText: false,
  lineSpacing: false,
  letterSpacing: false,
  plainFont: false,
  textColor: 'standard',
  background: 'waves',
  highContrast: false,
  screenTint: 'none',
  homeLayout: 'standard',
  bigTaps: false,
  reduceMotion: false,
  visualAlerts: true,
  stickyAlerts: false,
};

export const PRESETS: { id: string; label: string; description: string; values: Partial<DisplaySettings> }[] = [
  {
    id: 'standard',
    label: 'Standard',
    description: 'The normal EZ look.',
    values: { ...DEFAULTS },
  },
  {
    id: 'easy',
    label: 'Easy to read',
    description: 'Bigger, bolder, darker text on a calm plain background.',
    values: {
      ...DEFAULTS,
      textScale: 1.25,
      boldText: true,
      lineSpacing: true,
      textColor: 'black',
      background: 'cream',
    },
  },
  {
    id: 'low-vision',
    label: 'Low vision',
    description: 'Largest text, high contrast, plain white background.',
    values: {
      ...DEFAULTS,
      textScale: 1.5,
      boldText: true,
      lineSpacing: true,
      textColor: 'black',
      background: 'white',
      highContrast: true,
      bigTaps: true,
    },
  },
];

let settings: DisplaySettings = DEFAULTS;
let loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;

const bool = (value: unknown, fallback: boolean) => (typeof value === 'boolean' ? value : fallback);

export function loadDisplaySettings() {
  if (loaded) return Promise.resolve();
  if (!loading) {
    loading = (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const s = (raw ? JSON.parse(raw) : {}) as Record<string, unknown>;
        const d = DEFAULTS;
        const scale = typeof s.textScale === 'number' ? s.textScale : d.textScale;
        settings = {
          textScale: Math.min(MAX_TEXT_SCALE, Math.max(MIN_TEXT_SCALE, scale)),
          boldText: bool(s.boldText, d.boldText),
          lineSpacing: bool(s.lineSpacing, d.lineSpacing),
          letterSpacing: bool(s.letterSpacing, d.letterSpacing),
          plainFont: bool(s.plainFont, d.plainFont),
          textColor: pick(s.textColor, ['standard', 'black', 'navy'] as const, d.textColor),
          background: pick(s.background, ['waves', 'cream', 'white'] as const, d.background),
          highContrast: bool(s.highContrast, d.highContrast),
          screenTint: pick(s.screenTint, ['none', 'warm', 'dim'] as const, d.screenTint),
          homeLayout: pick(s.homeLayout, ['standard', 'onePage', 'onePageList'] as const, d.homeLayout),          bigTaps: bool(s.bigTaps, d.bigTaps),
          reduceMotion: bool(s.reduceMotion, d.reduceMotion),
          visualAlerts: bool(s.visualAlerts, d.visualAlerts),
          stickyAlerts: bool(s.stickyAlerts, d.stickyAlerts),
        };
      } catch {
        settings = DEFAULTS;
      }
      loaded = true;
      notify();
    })();
  }
  return loading;
}

export function getDisplaySettings() {
  return settings;
}

export async function saveDisplaySettings() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Still applies for this session even if it couldn't be saved
  }
}

/** Changes settings. Pass save=false while dragging a slider, then call saveDisplaySettings() on release. */
export async function updateDisplaySettings(changes: Partial<DisplaySettings>, save = true) {
  settings = { ...settings, ...changes };
  notify();
  if (save) await saveDisplaySettings();
}

/** Puts every setting back to how the app first looked */
export async function resetDisplaySettings() {
  settings = { ...DEFAULTS };
  notify();
  await saveDisplaySettings();
}

export function subscribeDisplaySettings(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useDisplaySettings() {
  useEffect(() => {
    void loadDisplaySettings();
  }, []);
  return useSyncExternalStore(subscribeDisplaySettings, getDisplaySettings, getDisplaySettings);
}