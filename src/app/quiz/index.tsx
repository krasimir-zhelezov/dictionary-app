import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState, PrimaryButton, Row, Section, SegmentedControl } from '@/components/ui';
import { haptic } from '@/lib/platform';
import { type, useColors } from '@/lib/theme';
import { useT } from '@/lib/i18n';
import { Direction, sameLanguage, useWords } from '@/lib/words';


const COUNTS = [5, 10, 20, 0] as const; // 0 = every word
const TIMERS = [0, 10, 20, 30] as const; // seconds per question, 0 = off

const LANGUAGE_COLORS = ['#FF9500', '#34C759', '#5856D6', '#FF2D55', '#00C7BE', '#AF52DE', '#FF3B30', '#30B0C7'];

export default function QuizSetupScreen() {
  const c = useColors();
  const { words, languages } = useWords();
  const t = useT();
  const [language, setLanguage] = useState<string | null>(null);
  const [direction, setDirection] = useState<Direction>('word');
  const [count, setCount] = useState<number>(10);
  const [timer, setTimer] = useState<number>(0);

  const activeLanguage = language && languages.some((l) => sameLanguage(l.name, language)) ? language : null;
  const pool = activeLanguage ? words.filter((w) => sameLanguage(w.language, activeLanguage)) : words;
  const questions = count === 0 ? pool.length : Math.min(count, pool.length);
  const canStart = pool.length >= 2;

  const start = () => {
    haptic.tap();
    router.push({
      pathname: '/quiz/play',
      params: { lang: activeLanguage ?? '', dir: direction, count: String(count), timer: String(timer) },
    });
  };

  if (words.length < 2) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: c.background }}>
        <EmptyState
          icon="school-outline"
          title={t('quiz.notEnoughTitle')}
          message={
            words.length === 0
              ? t('quiz.notEnoughNone')
              : t('quiz.notEnoughOne')
          }
          action={<PrimaryButton title={t('quiz.addWord')} icon="add" onPress={() => router.push('/edit')} />}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: 48 }}
    >
      <View style={styles.stats}>
        <Stat value={words.length} label={t('quiz.statWords')} />
        <Stat value={languages.length} label={t('quiz.statLanguages')} />
        <Stat value={questions} label={t('quiz.statQuestions')} accent />
      </View>

      <Section header={t('quiz.wordsFrom')}>
        <Row
          title={t('quiz.allLanguages')}
          icon="globe-outline"
          iconColor={c.tint}
          value={String(words.length)}
          checked={!activeLanguage}
          onPress={() => setLanguage(null)}
        />
        {languages.map((l, i) => (
          <Row
            key={l.name}
            title={l.name}
            icon="language-outline"
            iconColor={LANGUAGE_COLORS[i % LANGUAGE_COLORS.length]}
            value={String(l.count)}
            checked={!!activeLanguage && sameLanguage(l.name, activeLanguage)}
            onPress={() => setLanguage(l.name)}
          />
        ))}
      </Section>

      <Section
        header={t('quiz.askMe')}
        footer={
          direction === 'word'
            ? t('quiz.dirWordHint')
            : t('quiz.dirMeaningHint')
        }
      >
        <View style={styles.control}>
          <SegmentedControl
            value={direction}
            onChange={setDirection}
            options={[
              { label: t('quiz.dirWord'), value: 'word' },
              { label: t('quiz.dirMeaning'), value: 'meaning' },
            ]}
          />
        </View>
      </Section>

      <Section header={t('quiz.questions')}>
        <View style={styles.control}>
          <SegmentedControl
            value={count}
            onChange={setCount}
            options={COUNTS.map((n) => ({ label: n === 0 ? t('quiz.all') : String(n), value: n }))}
          />
        </View>
      </Section>

      <Section header={t('quiz.timer')} footer={timer ? t('quiz.timerHint') : undefined}>
        <View style={styles.control}>
          <SegmentedControl
            value={timer}
            onChange={setTimer}
            options={TIMERS.map((s) => ({ label: s === 0 ? t('quiz.timerOff') : `${s}s`, value: s }))}
          />
        </View>
      </Section>

      <View style={{ marginHorizontal: 16 }}>
        <PrimaryButton title={t('quiz.start')} icon="play" onPress={start} disabled={!canStart} />
        {!canStart ? (
          <Text style={[type.footnote, { color: c.secondaryLabel, textAlign: 'center', marginTop: 10 }]}>
            {t('quiz.needsTwo', { language: activeLanguage ?? '' })}
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Stat({ value, label, accent }: { value: number; label: string; accent?: boolean }) {
  const c = useColors();
  return (
    <View style={[styles.stat, { backgroundColor: c.card }]}>
      <Text style={[type.title1, { color: accent ? c.tint : c.label }]}>{value}</Text>
      <Text style={[type.footnote, { color: c.secondaryLabel, marginTop: 2 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 10, marginHorizontal: 16, marginBottom: 28 },
  stat: { flex: 1, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 14, borderCurve: 'continuous' },
  control: { padding: 10 },
});
