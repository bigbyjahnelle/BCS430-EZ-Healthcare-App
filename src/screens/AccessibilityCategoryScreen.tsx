import { useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PageBackground from '../components/PageBackground';
import { showReminderBanner } from '../components/ReminderBanner';
import {
  BLUE,
  BORDER,
  Card,
  FONT,
  GEAR_CLEARANCE,
  INK,
  PrimaryButton,
  ScreenHeader,
} from '../components/ScreenParts';
import SizeSlider from '../components/SizeSlider';
import {
  Background,
  HomeLayout,
  MAX_TEXT_SCALE,
  MIN_TEXT_SCALE,
  PRESETS,
  resetDisplaySettings,
  saveDisplaySettings,
  ScreenTint,
  TextColor,
  updateDisplaySettings,
  useDisplaySettings,
} from '../services/displaySettings';
import { useScreenSummary } from '../services/screenSummary';

function SettingRow({
  title,
  description,
  value,
  onChange,
}: {
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={title}
        trackColor={{ true: BLUE, false: '#C9D1D6' }}
      />
    </View>
  );
}

function Choice<T extends string>({
  title,
  description,
  options,
  value,
  onChange,
}: {
  title: string;
  description?: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.block}>
      <Text style={styles.rowTitle} accessibilityRole="header">
        {title}
      </Text>
      {description ? <Text style={styles.rowDescription}>{description}</Text> : null}
      <View style={styles.chips} accessibilityRole="radiogroup">
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              style={[styles.chip, selected && styles.chipSelected]}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${title}: ${option.label}`}
              onPress={() => onChange(option.value)}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function AccessibilityCategoryScreen() {
  const { category, title, description } = useLocalSearchParams<{
    category: string;
    title: string;
    description: string;
  }>();
  const s = useDisplaySettings();
  const set = (changes: Parameters<typeof updateDisplaySettings>[0]) => void updateDisplaySettings(changes);

  useScreenSummary(`${title ?? 'Accessibility'}. Change how the app looks and works.`);

  const confirmReset = () =>
    Alert.alert('Reset to default?', 'This puts every display setting back to how the app first looked.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => void resetDisplaySettings() },
    ]);

  const presets = (
    <Card style={styles.cardGap}>
      <Text style={styles.rowTitle} accessibilityRole="header">
        Quick setups
      </Text>
      <Text style={styles.rowDescription}>One tap sets up everything. You can still change each one after.</Text>
      {PRESETS.map((preset) => (
        <Pressable
          key={preset.id}
          style={styles.preset}
          accessibilityRole="button"
          accessibilityLabel={`${preset.label}. ${preset.description}`}
          onPress={() => set(preset.values)}
        >
          <Text style={styles.presetTitle}>{preset.label}</Text>
          <Text style={styles.presetText}>{preset.description}</Text>
        </Pressable>
      ))}
    </Card>
  );

  const textSize = (
    <Card style={styles.cardGap}>
      <View style={styles.row}>
        <Text style={[styles.rowTitle, styles.rowText]} accessibilityRole="header">
          Text size
        </Text>
        <Text style={styles.percent}>{Math.round(s.textScale * 100)}%</Text>
      </View>
      <SizeSlider
        label="text size"
        value={s.textScale}
        min={MIN_TEXT_SCALE}
        max={MAX_TEXT_SCALE}
        step={0.05}
        onChange={(textScale) => void updateDisplaySettings({ textScale }, false)}
        onDone={() => void saveDisplaySettings()}
      />
      <View style={styles.preview}>
        <Text style={styles.previewText}>Appointments and Medications look like this.</Text>
      </View>
    </Card>
  );

  const textLook = (
    <Card style={styles.cardGap}>
      <Choice<TextColor>
        title="Text color"
        options={[
          { value: 'standard', label: 'Standard' },
          { value: 'black', label: 'Black' },
          { value: 'navy', label: 'Dark blue' },
        ]}
        value={s.textColor}
        onChange={(textColor) => set({ textColor })}
      />
      <SettingRow
        title="Bold text"
        description="Makes every letter thicker and easier to see."
        value={s.boldText}
        onChange={(boldText) => set({ boldText })}
      />
      <SettingRow
        title="Extra line spacing"
        description="More space between lines so they don't run together."
        value={s.lineSpacing}
        onChange={(lineSpacing) => set({ lineSpacing })}
      />
      <SettingRow
        title="Wider letter spacing"
        description="Space between letters, which helps if letters seem to blur together."
        value={s.letterSpacing}
        onChange={(letterSpacing) => set({ letterSpacing })}
      />
      <SettingRow
        title="Plain font"
        description="Uses a simple, clean font instead of the fancy serif headings."
        value={s.plainFont}
        onChange={(plainFont) => set({ plainFont })}
      />
    </Card>
  );

  const contrast = (
    <Card style={styles.cardGap}>
      <SettingRow
        title="High contrast"
        description="Black text on plain white, thick borders, bold words. Turns off the wave pattern."
        value={s.highContrast}
        onChange={(highContrast) => set({ highContrast })}
      />
    </Card>
  );

  const background = (
    <Card style={styles.cardGap}>
      <Choice<Background>
        title="Background"
        description="A plain background is calmer and easier on the eyes."
        options={[
          { value: 'waves', label: 'Waves' },
          { value: 'cream', label: 'Cream' },
          { value: 'white', label: 'White' },
        ]}
        value={s.background}
        onChange={(bg) => set({ background: bg })}
      />
    </Card>
  );

  const tint = (
    <Card style={styles.cardGap}>
      <Choice<ScreenTint>
        title="Screen filter"
        description="Warm is gentler at night. Dim cuts glare."
        options={[
          { value: 'none', label: 'None' },
          { value: 'warm', label: 'Warm' },
          { value: 'dim', label: 'Dim' },
        ]}
        value={s.screenTint}
        onChange={(screenTint) => set({ screenTint })}
      />
    </Card>
  );

  const homeLayout = (
    <Card style={styles.cardGap}>
      <Choice<HomeLayout>
        title="Home screen"
        description="Grid and List fit every button on one screen, with no scrolling."
        options={[
          { value: 'standard', label: 'Scrolling' },
          { value: 'onePage', label: 'Grid' },
          { value: 'onePageList', label: 'List' },
        ]}
        value={s.homeLayout}
        onChange={(homeLayout) => set({ homeLayout })}
      />
    </Card>
  );

  const taps = (
    <Card style={styles.cardGap}>
      <SettingRow
        title="Large tap areas"
        description="Makes the area around every button bigger, so a tap that lands close still counts."
        value={s.bigTaps}
        onChange={(bigTaps) => set({ bigTaps })}
      />
    </Card>
  );

  const motion = (
    <Card style={styles.cardGap}>
      <SettingRow
        title="Reduce motion"
        description="Turns off fading, pulsing and moving effects."
        value={s.reduceMotion}
        onChange={(reduceMotion) => set({ reduceMotion })}
      />
    </Card>
  );

  const alerts = (
    <>
      <Card style={styles.cardGap}>
        <SettingRow
          title="On-screen reminder alerts"
          description="Shows a large banner at the top when a reminder goes off, so you never need to rely on sound."
          value={s.visualAlerts}
          onChange={(visualAlerts) => set({ visualAlerts })}
        />
        <SettingRow
          title="Keep alert until I dismiss it"
          description="The banner stays on screen instead of disappearing after a few seconds."
          value={s.stickyAlerts}
          onChange={(stickyAlerts) => set({ stickyAlerts })}
        />
      </Card>
      <PrimaryButton
        label="Show a test alert"
        onPress={() => showReminderBanner('Reminder', 'This is how a reminder will look on screen.')}
      />
    </>
  );

  let body;
  if (category === 'vision') {
    body = (
      <>
        {presets}
        {textSize}
        {textLook}
        {contrast}
        {background}
        {tint}
      </>
    );
  } else if (category === 'hearing') {
    body = alerts;
  } else if (category === 'touch') {
    body = (
      <>
        {taps}
        {homeLayout}
        {motion}
      </>
    );
  } else if (category === 'reading') {
    body = (
      <>
        {textSize}
        {textLook}
      </>
    );
  } else if (category === 'focus') {
    body = (
      <>
        {motion}
        {background}
        {tint}
        {homeLayout}
      </>
    );
  } else {
    body = (
      <Card style={styles.cardGap}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowDescription}>{description}</Text>
      </Card>
    );
  }

  return (
    <PageBackground>
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ScreenHeader title={title ?? 'Accessibility'} />
          {body}
          <Pressable
            style={styles.reset}
            accessibilityRole="button"
            accessibilityLabel="Reset all display settings to default"
            onPress={confirmReset}
          >
            <Text style={styles.resetText}>Reset to default</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </PageBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: GEAR_CLEARANCE,
    gap: 16,
  },
  cardGap: { gap: 14 },
  block: { gap: 10 },

  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1, gap: 4 },
  rowTitle: { fontFamily: FONT, fontSize: 22, fontWeight: '800', color: INK },
  rowDescription: { fontSize: 17, lineHeight: 24, color: '#2E3A42' },
  percent: { fontFamily: FONT, fontSize: 24, fontWeight: '800', color: BLUE },

  chips: { flexDirection: 'row', gap: 10 },
  chip: {
    flex: 1,
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: BLUE,
  },
  chipSelected: { backgroundColor: BLUE },
  chipText: { fontFamily: FONT, fontSize: 19, fontWeight: '800', color: BLUE },
  chipTextSelected: { color: '#FFFFFF' },

  preset: {
    gap: 2,
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: BORDER,
  },
  presetTitle: { fontFamily: FONT, fontSize: 21, fontWeight: '800', color: INK },
  presetText: { fontSize: 16, lineHeight: 22, color: '#2E3A42' },

  preview: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#E7F2EC',
    borderWidth: 1.5,
    borderColor: '#B9DCC8',
  },
  previewText: { fontFamily: FONT, fontSize: 18, lineHeight: 26, color: INK },

  reset: {
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#B3261E',
  },
  resetText: { fontFamily: FONT, fontSize: 20, fontWeight: '800', color: '#B3261E' },
});