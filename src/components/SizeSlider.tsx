import { useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import { BLUE, BORDER, FONT, INK } from './ScreenParts';

// A big slider with – and + buttons next to it.
// onChange runs while dragging; onDone runs when the finger lifts (use it to save).
export default function SizeSlider({
  value,
  min,
  max,
  step,
  onChange,
  onDone,
  label,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  onDone: () => void;
  label: string;
}) {
  const [width, setWidth] = useState(1);
  const start = useRef(value);
  const latest = useRef({ value, width, min, max, step, onChange, onDone });
  latest.current = { value, width, min, max, step, onChange, onDone };

  const snap = (v: number) => {
    const { min: lo, max: hi, step: st } = latest.current;
    const stepped = Math.round((v - lo) / st) * st + lo;
    return Math.min(hi, Math.max(lo, Math.round(stepped * 100) / 100));
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        start.current = latest.current.value;
      },
      onPanResponderMove: (_e, g) => {
        const { width: w, min: lo, max: hi, onChange: change } = latest.current;
        change(snap(start.current + (g.dx / Math.max(1, w)) * (hi - lo)));
      },
      onPanResponderRelease: () => latest.current.onDone(),
      onPanResponderTerminate: () => latest.current.onDone(),
    }),
  ).current;

  const nudge = (direction: 1 | -1) => {
    onChange(snap(value + direction * step));
    onDone();
  };

  const fraction = (value - min) / (max - min);
  const THUMB = 44;

  return (
    <View style={styles.row}>
      <Pressable
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel={`Make ${label} smaller`}
        onPress={() => nudge(-1)}
      >
        <Text style={styles.buttonText}>–</Text>
      </Pressable>

      <View
        style={styles.trackArea}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width - THUMB)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: `${Math.round(value * 100)} percent` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        {...pan.panHandlers}
      >
        <View style={styles.track} />
        <View style={[styles.fill, { width: THUMB / 2 + fraction * width }]} />
        <View style={[styles.thumb, { left: fraction * width }]} />
      </View>

      <Pressable
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel={`Make ${label} bigger`}
        onPress={() => nudge(1)}
      >
        <Text style={styles.buttonText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  button: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: BLUE,
  },
  buttonText: { fontFamily: FONT, fontSize: 30, fontWeight: '800', color: BLUE, lineHeight: 34 },
  trackArea: { flex: 1, height: 64, justifyContent: 'center' },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#D3DEE6',
    borderWidth: 1,
    borderColor: BORDER,
  },
  fill: { position: 'absolute', left: 0, height: 12, borderRadius: 6, backgroundColor: BLUE },
  thumb: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 4,
    borderColor: BLUE,
    elevation: 4,
    shadowColor: INK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
});