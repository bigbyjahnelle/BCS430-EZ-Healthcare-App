import { Ionicons } from '@react-native-vector-icons/ionicons';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getDisplaySettings } from '../services/displaySettings';
import { isReminderNotification } from '../services/reminders';
import { BLUE, BORDER, FONT, INK } from './ScreenParts';

// On-screen alert for reminders, so nothing depends on hearing the sound.
// Shown at the top of any screen while the app is open. Mounted in src/app/_layout.tsx.

type BannerAlert = { title: string; body: string };

const AUTO_DISMISS_MS = 20000;

let showFromOutside: ((alert: BannerAlert) => void) | null = null;

/** Lets the Hearing & Alerts settings page show a test banner */
export function showReminderBanner(title: string, body: string) {
  showFromOutside?.({ title, body });
}

export default function ReminderBanner() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [alert, setAlert] = useState<BannerAlert | null>(null);

  useEffect(() => {
    showFromOutside = setAlert;
    const subscription = Notifications.addNotificationReceivedListener((notification) => {
      const content = notification.request.content;
      if (!getDisplaySettings().visualAlerts) return;
      if (!isReminderNotification(content.data)) return;
      setAlert({
        title: content.title ?? 'Reminder',
        body: content.body ?? '',
      });
    });
    return () => {
      showFromOutside = null;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!alert) return;
    const timer = setTimeout(() => setAlert(null), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [alert]);

  if (!alert) return null;

  return (
    <View style={[styles.wrap, { top: insets.top + 8 }]} pointerEvents="box-none">
      <View style={styles.card} accessibilityRole="alert" accessibilityLiveRegion="assertive">
        <View style={styles.row}>
          <View style={styles.iconCircle}>
            <Ionicons name="notifications" size={30} color={BLUE} accessible={false} />
          </View>
          <View style={styles.textWrap}>
            <Text style={styles.title}>{alert.title}</Text>
            {alert.body ? <Text style={styles.body}>{alert.body}</Text> : null}
          </View>
        </View>

        <View style={styles.buttons}>
          <Pressable
            style={[styles.button, styles.viewButton]}
            accessibilityRole="button"
            accessibilityLabel="View reminders"
            onPress={() => {
              setAlert(null);
              router.push('/reminders');
            }}
          >
            <Text style={styles.viewText}>View</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.dismissButton]}
            accessibilityRole="button"
            accessibilityLabel="Dismiss alert"
            onPress={() => setAlert(null)}
          >
            <Text style={styles.dismissText}>Dismiss</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 1000,
    elevation: 20,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 540,
    gap: 12,
    padding: 16,
    borderRadius: 24,
    backgroundColor: '#FFF8DC',
    borderWidth: 3,
    borderColor: '#EFD93A',
    elevation: 12,
    shadowColor: INK,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  textWrap: { flex: 1 },
  title: { fontFamily: FONT, fontSize: 22, fontWeight: '800', color: INK },
  body: { fontSize: 18, lineHeight: 24, color: INK, marginTop: 2 },
  buttons: { flexDirection: 'row', gap: 12 },
  button: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  viewButton: { backgroundColor: BLUE },
  viewText: { fontFamily: FONT, fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  dismissButton: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: BORDER },
  dismissText: { fontFamily: FONT, fontSize: 20, fontWeight: '800', color: INK },
});