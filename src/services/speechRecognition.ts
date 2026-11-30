import type * as SpeechModule from 'expo-speech-recognition';

type Speech = typeof SpeechModule;

// Expo Go has no speech-recognition module, so loading it throws.
// If that happens, voice is switched off and typing a command still works.
let real: Speech | null = null;
try {
  real = require('expo-speech-recognition') as Speech;
} catch {
  real = null;
}

const unavailableModule = {
  isRecognitionAvailable: () => false,
  getPermissionsAsync: async () => ({ granted: false, canAskAgain: false }),
  requestPermissionsAsync: async () => ({ granted: false, canAskAgain: false }),
  start: () => {},
  stop: () => {},
  abort: () => {},
};

export const ExpoSpeechRecognitionModule: Speech['ExpoSpeechRecognitionModule'] = real
  ? real.ExpoSpeechRecognitionModule
  : (unavailableModule as unknown as Speech['ExpoSpeechRecognitionModule']);

export const useSpeechRecognitionEvent: Speech['useSpeechRecognitionEvent'] = real
  ? real.useSpeechRecognitionEvent
  : ((() => {}) as unknown as Speech['useSpeechRecognitionEvent']);