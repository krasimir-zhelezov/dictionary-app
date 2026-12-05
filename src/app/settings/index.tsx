import Ionicons from '@expo/vector-icons/Ionicons';
import Slider from '@react-native-community/slider';
import Constants from 'expo-constants';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Row, Section } from '@/components/ui';
import { ExportFormat, exportWords } from '@/lib/export';
import { LOCALES, useI18n } from '@/lib/i18n';
import { confirmDestructive, haptic, notify } from '@/lib/platform';
import { useSound } from '@/lib/sound';
import { ColorScheme, type, useColors, useTheme } from '@/lib/theme';
import { useWords } from '@/lib/words';

export default function SettingsScreen() {
  const c = useColors();
  const { preference, scheme, setPreference } = useTheme();
  const { words, languages, deleteAllWords } = useWords();
  const { t, locale, setLocale, resetLocale } = useI18n();
  const sound = useSound();
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const automatic = preference === 'system';

  const pick = (s: ColorScheme) => {
    if (!automatic && preference === s) return;
    haptic.tap();
    setPreference(s);
  };

  const toggleAutomatic = (on: boolean) => {
    haptic.tap();
    // Turning Automatic off keeps whatever is showing now.
    setPreference(on ? 'system' : scheme);
  };

  const runExport = async (format: ExportFormat) => {
    if (words.length === 0) {
      notify(t('settings.exportEmptyTitle'), t('settings.exportEmptyMessage'));
      return;
    }
    setExporting(format);
    try {
      await exportWords(words, format);
    } catch (e) {
      notify(t('settings.exportFailed'), e instanceof Error ? e.message : undefined);
    } finally {
      setExporting(null);
    }
  };

  const eraseAll = () =>
    confirmDestructive(
      t('settings.eraseTitle'),
      t('settings.eraseMessage', { count: words.length }),
      t('settings.eraseConfirm'),
      t('common.cancel'),
      () => {
        deleteAllWords();
        setPreference('system');
        resetLocale();
        haptic.success();
      },
    );

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: 48 }}
    >
      <Section header={t('settings.appearance')}>
        <View style={styles.previews}>
          <ThemeOption
            label={t('settings.light')}
            scheme="light"
            selected={scheme === 'light'}
            onPress={() => pick('light')}
          />
          <ThemeOption
            label={t('settings.dark')}
            scheme="dark"
            selected={scheme === 'dark'}
            onPress={() => pick('dark')}
          />
        </View>
        <Row
          title={t('settings.automatic')}
          accessory={
            <Switch
              value={automatic}
              onValueChange={toggleAutomatic}
              trackColor={{ true: c.green, false: c.fill }}
              thumbColor="#FFFFFF"
              {...{ activeThumbColor: '#FFFFFF' }}
              ios_backgroundColor={c.fill}
            />
          }
        />
      </Section>

      <Section header={t('settings.quiz')}>
        <Row
          title={t('settings.sounds')}
          icon="volume-high"
          iconColor="#FF2D55"
          accessory={
            <Switch
              value={sound.enabled}
              onValueChange={(on) => {
                haptic.tap();
                sound.setEnabled(on);
              }}
              trackColor={{ true: c.green, false: c.fill }}
              thumbColor="#FFFFFF"
              {...{ activeThumbColor: '#FFFFFF' }}
              ios_backgroundColor={c.fill}
            />
          }
        />
        <View style={[styles.volume, !sound.enabled && { opacity: 0.4 }]}>
          <Ionicons name="volume-low" size={20} color={c.secondaryLabel} />
          <Slider
            style={{ flex: 1, height: 36 }}
            minimumValue={0}
            maximumValue={1}
            value={sound.volume}
            disabled={!sound.enabled}
            minimumTrackTintColor={c.tint}
            maximumTrackTintColor={c.fill}
            thumbTintColor="#FFFFFF"
            onSlidingComplete={(v) => {
              sound.setVolume(v);
              sound.play('correct'); // preview the new level
            }}
            accessibilityLabel={t('settings.volume')}
          />
          <Ionicons name="volume-high" size={20} color={c.secondaryLabel} />
        </View>
      </Section>

      <Section header={t('settings.language')}>
        {LOCALES.map((l) => (
          <Row
            key={l.code}
            title={l.name}
            subtitle={l.name === l.english ? undefined : l.english}
            checked={locale === l.code}
            onPress={() => {
              if (locale === l.code) return;
              haptic.tap();
              setLocale(l.code);
            }}
          />
        ))}
      </Section>

      <Section header={t('settings.yourDictionary')}>
        <Row title={t('settings.words')} icon="book" iconColor={c.tint} value={String(words.length)} />
        <Row title={t('settings.languages')} icon="language" iconColor="#5856D6" value={String(languages.length)} />
      </Section>

      <Section header={t('settings.data')}>
        <Row
          title={t('settings.exportCsv')}
          icon="grid-outline"
          iconColor={c.green}
          tinted
          disabled={exporting !== null}
          accessory={exporting === 'csv' ? <ActivityIndicator /> : undefined}
          onPress={() => runExport('csv')}
        />
        <Row
          title={t('settings.exportJson')}
          icon="code-slash"
          iconColor={c.orange}
          tinted
          disabled={exporting !== null}
          accessory={exporting === 'json' ? <ActivityIndicator /> : undefined}
          onPress={() => runExport('json')}
        />
      </Section>

      <Section>
        <Row title={t('settings.erase')} destructive onPress={eraseAll} />
      </Section>

      <Section>
        <Row title={t('settings.version')} value={Constants.expoConfig?.version ?? '1.0.0'} />
      </Section>
    </ScrollView>
  );
}

/** Miniature phone screen, like the Light/Dark picker in iOS Settings. */
function ThemeOption({
  label,
  scheme,
  selected,
  onPress,
}: {
  label: string;
  scheme: ColorScheme;
  selected: boolean;
  onPress: () => void;
}) {
  const c = useColors();
  const dark = scheme === 'dark';
  const bg = dark ? '#000000' : '#F2F2F7';
  const card = dark ? '#1C1C1E' : '#FFFFFF';
  const line = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.2)';
  const tint = dark ? '#0A84FF' : '#007AFF';

  return (
    <Pressable onPress={onPress} style={styles.option} accessibilityRole="radio" accessibilityState={{ checked: selected }}>
      <View style={[styles.phone, { backgroundColor: bg, borderColor: selected ? c.tint : c.separator }]}>
        <View style={[styles.mockTitle, { backgroundColor: dark ? '#FFFFFF' : '#000000' }]} />
        <View style={[styles.mockCard, { backgroundColor: card }]}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={styles.mockRow}>
              <View style={[styles.mockDot, { backgroundColor: tint }]} />
              <View style={[styles.mockLine, { backgroundColor: line, width: 30 - i * 6 }]} />
            </View>
          ))}
        </View>
        <View style={[styles.mockCard, { backgroundColor: card, height: 18 }]} />
      </View>
      <Text style={[type.subhead, { color: c.label, marginTop: 10 }]}>{label}</Text>
      <Ionicons
        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
        size={24}
        color={selected ? c.tint : c.tertiaryLabel}
        style={{ marginTop: 6 }}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  volume: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 6 },
  previews: { flexDirection: 'row', justifyContent: 'center', gap: 48, paddingTop: 20, paddingBottom: 14 },
  option: { alignItems: 'center' },
  phone: {
    width: 74,
    height: 140,
    borderRadius: 14,
    borderWidth: 2,
    padding: 7,
    gap: 6,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  mockTitle: { width: 32, height: 6, borderRadius: 3, marginTop: 10, marginBottom: 2 },
  mockCard: { borderRadius: 5, padding: 5, gap: 5 },
  mockRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mockDot: { width: 7, height: 7, borderRadius: 2 },
  mockLine: { height: 4, borderRadius: 2 },
});
