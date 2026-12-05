import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState, HeaderButton, PrimaryButton, Section } from '@/components/ui';
import { haptic, shuffle } from '@/lib/platform';
import { Colors, type, useColors } from '@/lib/theme';
import { useT } from '@/lib/i18n';
import { useSound } from '@/lib/sound';
import { Direction, sameLanguage, useWords, Word } from '@/lib/words';

type Question = { word: Word; prompt: string; options: string[]; answer: number };
/** chosen is -1 when the timer ran out. */
type Answer = { question: Question; chosen: number };

const TIME_UP = -1;
const TICK_FROM = 5; // start ticking in the last 5 seconds

const MAX_OPTIONS = 4;

function buildQuiz(pool: Word[], direction: Direction, count: number): Question[] {
  const show = (w: Word) => (direction === 'word' ? w.meaning : w.word);
  const picked = shuffle(pool).slice(0, count === 0 ? pool.length : count);

  return picked.map((word) => {
    const correct = show(word);
    // Prefer distractors from the same language, then fill from the rest of the pool.
    const others = pool.filter((w) => w.id !== word.id);
    const candidates = [
      ...shuffle(others.filter((w) => sameLanguage(w.language, word.language))),
      ...shuffle(others.filter((w) => !sameLanguage(w.language, word.language))),
    ];
    const seen = new Set([correct.trim().toLowerCase()]);
    const distractors: string[] = [];
    for (const w of candidates) {
      const text = show(w);
      const key = text.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      distractors.push(text);
      if (distractors.length === MAX_OPTIONS - 1) break;
    }
    const options = shuffle([correct, ...distractors]);
    return {
      word,
      prompt: direction === 'word' ? word.word : word.meaning,
      options,
      answer: options.indexOf(correct),
    };
  });
}

export default function QuizPlayScreen() {
  // Build the quiz only after saved words have loaded (e.g. when this page is opened directly).
  const { loaded } = useWords();
  return loaded ? <QuizSession /> : null;
}

function QuizSession() {
  const c = useColors();
  const params = useLocalSearchParams<{ lang?: string; dir?: string; count?: string; timer?: string }>();
  const direction: Direction = params.dir === 'meaning' ? 'meaning' : 'word';
  const count = Number(params.count ?? 10) || 0;
  const timer = Number(params.timer ?? 0) || 0; // seconds per question, 0 = off
  const { words } = useWords();
  const t = useT();
  const sound = useSound();
  const pool = params.lang ? words.filter((w) => sameLanguage(w.language, params.lang!)) : words;

  const [questions, setQuestions] = useState(() => buildQuiz(pool, direction, count));
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  // Timer: a deadline per question, and "now" refreshed by an interval while it runs.
  const [deadline, setDeadline] = useState(() => (timer ? Date.now() + timer * 1000 : 0));
  const [now, setNow] = useState(() => Date.now());

  const close = () => (router.canGoBack() ? router.back() : router.replace('/quiz'));
  const finished = questions.length > 0 && answers.length === questions.length && chosen === null;
  const q = questions[index];

  const answered = chosen !== null;

  const startClock = () => {
    const start = Date.now();
    setNow(start);
    setDeadline(timer ? start + timer * 1000 : 0);
  };

  const choose = (i: number) => {
    if (answered || !q) return;
    setChosen(i);
    setAnswers((prev) => [...prev, { question: q, chosen: i }]);
    if (i === q.answer) {
      haptic.success();
      sound.play('correct');
    } else {
      haptic.error();
      sound.play('wrong');
    }
  };

  // Count down, tick in the last seconds, and mark the question wrong when time runs out.
  useEffect(() => {
    if (!timer || answered || finished || !q) return;
    let lastSecond = -1;
    const id = setInterval(() => {
      const current = Date.now();
      const remaining = Math.ceil((deadline - current) / 1000);
      setNow(current);
      if (remaining <= 0) {
        clearInterval(id);
        setChosen(TIME_UP);
        setAnswers((prev) => [...prev, { question: q, chosen: TIME_UP }]);
        haptic.error();
        sound.play('timeup');
        return;
      }
      if (remaining !== lastSecond) {
        lastSecond = remaining;
        if (remaining <= TICK_FROM) sound.play(remaining <= 3 ? 'tock' : 'tick');
      }
    }, 100);
    return () => clearInterval(id);
  }, [timer, answered, finished, deadline, q, sound]);

  const next = () => {
    setChosen(null);
    if (index < questions.length - 1) {
      setIndex(index + 1);
      startClock();
    } else {
      sound.play('finish');
    }
  };

  const restart = () => {
    setQuestions(buildQuiz(pool, direction, count));
    setIndex(0);
    setChosen(null);
    setAnswers([]);
    startClock();
  };

  if (questions.length < 1 || pool.length < 2) {
    return (
      <>
        <Stack.Screen options={{ headerLeft: () => <HeaderButton title={t('common.close')} onPress={close} /> }} />
        <EmptyState
          icon="alert-circle-outline"
          title={t('play.cantStartTitle')}
          message={t('play.cantStartMessage')}
        />
      </>
    );
  }

  if (finished) {
    return <Results answers={answers} direction={direction} onRestart={restart} onDone={close} />;
  }

  const isLast = index === questions.length - 1;
  const remainingMs = timer ? Math.max(0, deadline - now) : 0;
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const urgent = timer > 0 && secondsLeft <= TICK_FROM;
  const timedOut = chosen === TIME_UP;

  return (
    <>
      <Stack.Screen
        options={{
          title: t('play.progress', { current: index + 1, total: questions.length }),
          headerLeft: () => <HeaderButton title={t('play.end')} onPress={close} />,
        }}
      />
      <ScrollView
        style={{ backgroundColor: c.background }}
        contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
      >
        <View style={[styles.track, { backgroundColor: c.fill }]}>
          <View
            style={[
              styles.progress,
              { backgroundColor: c.tint, width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` },
            ]}
          />
        </View>

        <View style={[styles.promptCard, { backgroundColor: c.card }]}>
          {timer ? (
            <>
              <View style={[styles.timerPill, { backgroundColor: urgent ? c.red : c.fill }]}>
                <Ionicons name="timer-outline" size={14} color={urgent ? '#FFFFFF' : c.secondaryLabel} />
                <Text
                  style={[
                    type.footnote,
                    styles.timerText,
                    { color: urgent ? '#FFFFFF' : c.secondaryLabel },
                  ]}
                >
                  {answered && !timedOut ? '–' : secondsLeft}
                </Text>
              </View>
              <View style={[styles.timeTrack, { backgroundColor: c.fill }]}>
                <View
                  style={[
                    styles.timeBar,
                    {
                      backgroundColor: urgent ? c.red : c.tint,
                      width: `${(remainingMs / (timer * 1000)) * 100}%`,
                    },
                  ]}
                />
              </View>
            </>
          ) : null}
          <Text style={[type.footnote, { color: c.secondaryLabel, fontWeight: '600' }]}>
            {q.word.language.toUpperCase()} · {(direction === 'word' ? t('play.whatMeans') : t('play.whichWord')).toUpperCase()}
          </Text>
          <Text
            style={[
              direction === 'word' ? type.largeTitle : type.title3,
              { color: c.label, textAlign: 'center', marginTop: 14 },
            ]}
          >
            {q.prompt}
          </Text>
        </View>

        <View style={{ gap: 10 }}>
          {q.options.map((option, i) => (
            <OptionButton
              key={`${index}-${i}`}
              label={option}
              state={!answered ? 'idle' : i === q.answer ? 'correct' : i === chosen ? 'wrong' : 'dim'}
              onPress={() => choose(i)}
              c={c}
            />
          ))}
        </View>

        {answered ? (
          <View style={{ marginTop: 24 }}>
            <Text
              style={[
                type.headline,
                { textAlign: 'center', marginBottom: 14, color: chosen === q.answer ? c.green : c.red },
              ]}
            >
              {chosen === q.answer ? t('play.correct') : timedOut ? t('play.timeUp') : t('play.wrong')}
            </Text>
            <PrimaryButton title={isLast ? t('play.seeResults') : t('play.next')} onPress={next} />
          </View>
        ) : null}
      </ScrollView>
    </>
  );
}

function OptionButton({
  label,
  state,
  onPress,
  c,
}: {
  label: string;
  state: 'idle' | 'correct' | 'wrong' | 'dim';
  onPress: () => void;
  c: Colors;
}) {
  const color = state === 'correct' ? c.green : state === 'wrong' ? c.red : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={state !== 'idle'}
      style={({ pressed }) => [
        styles.option,
        { backgroundColor: c.card, borderColor: color ?? 'transparent' },
        pressed && { backgroundColor: c.fill },
        state === 'dim' && { opacity: 0.45 },
      ]}
    >
      <Text style={[type.body, { color: c.label, flex: 1 }]}>{label}</Text>
      {color ? (
        <Ionicons name={state === 'correct' ? 'checkmark-circle' : 'close-circle'} size={24} color={color} />
      ) : null}
    </Pressable>
  );
}

function Results({
  answers,
  direction,
  onRestart,
  onDone,
}: {
  answers: Answer[];
  direction: Direction;
  onRestart: () => void;
  onDone: () => void;
}) {
  const c = useColors();
  const t = useT();
  const correct = answers.filter((a) => a.chosen === a.question.answer).length;
  const pct = Math.round((correct / answers.length) * 100);
  const mistakes = answers.filter((a) => a.chosen !== a.question.answer);
  const color = pct >= 80 ? c.green : pct >= 50 ? c.orange : c.red;
  const headline =
    pct === 100 ? t('play.perfect') : pct >= 80 ? t('play.great') : pct >= 50 ? t('play.good') : t('play.keep');

  return (
    <>
      <Stack.Screen
        options={{
          title: t('play.results'),
          headerLeft: () => <HeaderButton title={t('common.done')} bold onPress={onDone} />,
        }}
      />
      <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ paddingBottom: 48 }}>
        <View style={styles.resultHero}>
          <View style={[styles.ring, { borderColor: color }]}>
            <Text style={[type.largeTitle, { color: c.label }]}>{pct}%</Text>
          </View>
          <Text style={[type.title2, { color: c.label, marginTop: 18 }]}>{headline}</Text>
          <Text style={[type.body, { color: c.secondaryLabel, marginTop: 4 }]}>
            {t('play.score', { correct, total: answers.length })}
          </Text>
        </View>

        {mistakes.length > 0 ? (
          <Section header={t('play.review')}>
            {mistakes.map(({ question }) => (
              <View key={question.word.id} style={styles.review}>
                <Text style={[type.headline, { color: c.label }]}>{question.word.word}</Text>
                <Text style={[type.subhead, { color: c.secondaryLabel, marginTop: 2 }]}>{question.word.meaning}</Text>
                <Text style={[type.caption, { color: c.tertiaryLabel, marginTop: 4 }]}>{question.word.language}</Text>
              </View>
            ))}
          </Section>
        ) : null}

        <View style={{ marginHorizontal: 16, gap: 10 }}>
          <PrimaryButton title={t('play.tryAgain')} icon="refresh" onPress={onRestart} />
          <PrimaryButton title={t('common.done')} variant="tinted" onPress={onDone} />
        </View>
        <Text style={[type.footnote, { color: c.tertiaryLabel, textAlign: 'center', marginTop: 16 }]}>
          {direction === 'word' ? t('quiz.dirWord') : t('quiz.dirMeaning')}
        </Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 20 },
  progress: { height: '100%', borderRadius: 3 },
  timerPill: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  timerText: { fontWeight: '600', fontVariant: ['tabular-nums'], minWidth: 14, textAlign: 'center' },
  timeTrack: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 4 },
  timeBar: { height: '100%' },
  promptCard: {
    borderRadius: 20,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
    paddingVertical: 36,
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 2,
    gap: 10,
  },
  resultHero: { alignItems: 'center', paddingTop: 36, paddingBottom: 32 },
  ring: { width: 148, height: 148, borderRadius: 74, borderWidth: 10, alignItems: 'center', justifyContent: 'center' },
  review: { paddingHorizontal: 16, paddingVertical: 12 },
});
