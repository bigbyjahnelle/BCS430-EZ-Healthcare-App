import { Ionicons } from '@react-native-vector-icons/ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import PageBackground from '../components/PageBackground';
import { Card, FONT, GEAR_CLEARANCE, INK, ScreenHeader, shadow } from '../components/ScreenParts';

type IconName = ComponentProps<typeof Ionicons>['name'];

const RED_GRADIENT = ['#FF5547', '#D91E18'] as const;
const GREEN_GRADIENT = ['#19B58C', '#00906F'] as const;
const BLUE_GRADIENT = ['#2F86C6', '#0B5394'] as const;

async function callNumber(display: string, digits: string) {
  try {
    await Linking.openURL(`tel:${digits}`);
  } catch {
    Alert.alert('Unable to place the call', `Please dial ${display} on your phone.`);
  }
}

// Bright colored call tile: icon, name, and the number on a white pill (all centered)
function HelpTile({
  icon,
  title,
  detail,
  display,
  digits,
  colors,
}: {
  icon: IconName;
  title: string;
  detail: string;
  display: string;
  digits: string;
  colors: readonly [string, string];
}) {
  return (
    <Pressable
      style={styles.tileShadow}
      accessibilityRole="button"
      accessibilityLabel={`Call ${title}, ${display}`}
      onPress={() => void callNumber(display, digits)}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tile}
      >
        <View style={styles.tileIcon}>
          <Ionicons name={icon} size={24} color={colors[1]} accessible={false} />
        </View>
        <Text style={styles.tileTitle}>{title}</Text>
        <Text style={styles.tileDetail}>{detail}</Text>
        <View style={styles.numberPill}>
          <Text
            style={[styles.numberText, { color: colors[1] }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {display}
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

export default function EmergencyScreen() {
  // 911 button size comes straight from the screen height (no measuring)
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Space left after the header (~170), the tiles + steps block (~345), and the page padding (~74)
  const spaceLeft = height - insets.top - 170 - 345 - 74;
  const callSize = Math.round(Math.max(110, Math.min(250, spaceLeft - 32)));
  const ringSize = callSize + 24;

  return (
    <PageBackground>
      <SafeAreaView style={styles.screen}>
        {/* Header stays at the top */}
        <View style={styles.headerWrap}>
          <ScreenHeader title="Emergency" />
        </View>

        <View style={styles.content}>
          {/* 911 button: centered in the space above the bottom block */}
          <View style={styles.hero}>
            <View
              style={[
                styles.ring,
                { width: ringSize, height: ringSize, borderRadius: ringSize / 2 },
              ]}
            >
              <Pressable
                style={({ pressed }) => [styles.callShadow, pressed && { opacity: 0.9 }]}
                accessibilityRole="button"
                accessibilityLabel="Call 911 for emergency services"
                onPress={() => void callNumber('911', '911')}
              >
                <LinearGradient
                  colors={RED_GRADIENT}
                  start={{ x: 0.2, y: 0 }}
                  end={{ x: 0.8, y: 1 }}
                  style={[
                    styles.callCircle,
                    { width: callSize, height: callSize, borderRadius: callSize / 2 },
                  ]}
                >
                  <Ionicons
                    name="call"
                    size={Math.round(callSize * 0.28)}
                    color="#FFFFFF"
                    accessible={false}
                  />
                  <Text style={[styles.callTitle, { fontSize: Math.round(callSize * 0.2) }]}>
                    Call 911
                  </Text>
                  <Text style={styles.callSub}>Tap to call</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          {/* Bottom block: tiles + steps together, always full size */}
          <View style={styles.bottomBlock}>
            <View style={styles.tileRow}>
              <HelpTile
                icon="heart"
                title="Crisis Lifeline"
                detail="Call or text, any time"
                display="988"
                digits="988"
                colors={GREEN_GRADIENT}
              />
              <HelpTile
                icon="flask"
                title="Poison Control"
                detail="Swallowed something harmful"
                display="1-800-222-1222"
                digits="18002221222"
                colors={BLUE_GRADIENT}
              />
            </View>

            <Card style={styles.tipsCard}>
              <Text style={styles.tipsTitle}>When you call</Text>
              <Text style={styles.tip}>• Say where you are (address or nearby landmark).</Text>
              <Text style={styles.tip}>• Say what happened and who needs help.</Text>
              <Text style={styles.tip}>• Stay on the line until they tell you to hang up.</Text>
            </Card>
          </View>
        </View>
      </SafeAreaView>
    </PageBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerWrap: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: GEAR_CLEARANCE - 40, // keeps the floating Settings gear off the steps box
  },

  // 911 area: takes whatever is left, centers the button
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 85, 71, 0.2)',
  },
  callShadow: {
    borderRadius: 100,
    ...shadow,
    shadowColor: '#D91E18',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 10,
  },
  callCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  callTitle: { fontFamily: FONT, fontWeight: '800', color: '#FFFFFF' },
  callSub: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },

  // Tiles + steps (one block, 12px between)
  bottomBlock: { gap: 12 },
  tileRow: { flexDirection: 'row', gap: 12 },
  tileShadow: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: '#F7F8F3',
    ...shadow,
  },
  tile: {
    alignItems: 'center',
    gap: 3,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 24,
    overflow: 'hidden',
  },
  tileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  tileTitle: {
    fontFamily: FONT,
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  tileDetail: {
    minHeight: 34,
    fontSize: 13,
    lineHeight: 17,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  numberPill: {
    alignSelf: 'stretch',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  numberText: { fontFamily: FONT, fontSize: 17, fontWeight: '800', textAlign: 'center' },

  // Instructions box: compact
  tipsCard: { gap: 4, paddingVertical: 12, paddingHorizontal: 16 },
  tipsTitle: { fontFamily: FONT, fontSize: 20, fontWeight: '800', color: INK },
  tip: { fontSize: 16, lineHeight: 22, color: INK },
});