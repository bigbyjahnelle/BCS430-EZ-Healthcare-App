import { ReactNode } from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';

import { useDisplaySettings } from '../services/displaySettings';

// Page background used on every screen
// offsetY: moves the picture up by that many pixels (default 0 = no change)
export default function PageBackground({
  children,
  offsetY = 0,
}: {
  children: ReactNode;
  offsetY?: number;
}) {
  const { background, highContrast, screenTint } = useDisplaySettings();
  const mode = highContrast ? 'white' : background;

  // Soft filter over the whole screen: warm = less blue light, dim = less glare
  const tint =
    screenTint === 'warm' ? 'rgba(255, 170, 60, 0.14)' : screenTint === 'dim' ? 'rgba(0, 0, 0, 0.22)' : null;
  const tintLayer = tint ? (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} />
  ) : null;

  if (mode !== 'waves') {
    return (
      <View style={[styles.page, { backgroundColor: mode === 'white' ? '#FFFFFF' : '#FBF9F2' }]}>
        {children}
        {tintLayer}
      </View>
    );
  }

  return (
      <ImageBackground
          source={require('../../assets/images/bg.png')}
          style={styles.page}
          resizeMode="cover"
          imageStyle={
            offsetY
                ? { bottom: -offsetY, transform: [{ translateY: -offsetY }] }
                : undefined
          }
      >
        {children}
        {tintLayer}
      </ImageBackground>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F7F8F3',
  },
});