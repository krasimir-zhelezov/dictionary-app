import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState, HeaderButton, PrimaryButton, Section } from '@/components/ui';
import { haptic, shuffle } from '@/lib/platform';
import { Colors, type, useColors } from '@/lib/theme';
import { Direction, sameLanguage, useWords, Word } from '@/lib/words';

type Question = { word: Word; prompt: string; options: string[]; answer: number };
type Answer = { question: Question; chosen: number };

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
  const c = useColors();
  const params = useLocalSearchParams<{ lang?: string; dir?: string; count?: string }>();
  const direction: Direction = params.dir === 'meaning' ? 'meaning' : 'word';
  const count = Number(params.count ?? 10) || 0;
  const { words } = useWords();
  const pool = params.lang ? words.filter((w) => sameLanguage(w.language, params.lang!)) : words;

  const [questions, setQuestions] = useState(() => buildQuiz(pool, direction, count));
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/quiz'));
  const finished = questions.length > 0 && answers.length === questions.length && chosen === null;
  const q = questions[index];

  const choose = (i: number) => {
    if (chosen !== null || !q) return;
    setChosen(i);
    setAnswers((prev) => [...prev, { question: q, chosen: i }]);
    if (i === q.answer) haptic.success();
    else haptic.error();
  };

  const next = () => {
    setChosen(null);
    if (index < questions.length - 1) setIndex(index + 1);
  };

  const restart = () => {
    setQuestions(buildQuiz(pool, direction, count));
    setIndex(0);
    setChosen(null);
    setAnswers([]);
  };

  if (questions.length < 1 || pool.length < 2) {
    return (
      <>
        <Stack.Screen options={{ headerLeft: () => <HeaderButton title="Close" onPress={close} /> }} />
        <EmptyState icon="alert-circle-outline" title="Can’t Start Quiz" message="This quiz needs at least two words." />
      </>
    );
  }

  if (finished) {
    return <Results answers={answers} direction={direction} onRestart={restart} onDone={close} />;
  }

  const answered = chosen !== null;
  const isLast = index === questions.length - 1;

  return (
    <>
      <Stack.Screen
        options={{
          title: `${index + 1} of ${questions.length}`,
          headerLeft: () => <HeaderButton title="End" onPress={close} />,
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
          <Text style={[type.footnote, { color: c.secondaryLabel, fontWeight: '600' }]}>
            {q.word.language.toUpperCase()} · {direction === 'word' ? 'WHAT DOES IT MEAN?' : 'WHICH WORD IS IT?'}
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
            <Text style={[type.headline, { textAlign: 'center', marginBottom: 14, color: chosen === q.answer ? c.green : c.red }]}>
              {chosen === q.answer ? 'Correct!' : 'Not quite'}
            </Text>
            <PrimaryButton title={isLast ? 'See Results' : 'Next'} onPress={next} />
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
  const correct = answers.filter((a) => a.chosen === a.question.answer).length;
  const pct = Math.round((correct / answers.length) * 100);
  const mistakes = answers.filter((a) => a.chosen !== a.question.answer);
  const color = pct >= 80 ? c.green : pct >= 50 ? c.orange : c.red;
  const headline = pct === 100 ? 'Perfect!' : pct >= 80 ? 'Great Job' : pct >= 50 ? 'Good Effort' : 'Keep Practicing';

  return (
    <>
      <Stack.Screen
        options={{ title: 'Results', headerLeft: () => <HeaderButton title="Done" bold onPress={onDone} /> }}
      />
      <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ paddingBottom: 48 }}>
        <View style={styles.resultHero}>
          <View style={[styles.ring, { borderColor: color }]}>
            <Text style={[type.largeTitle, { color: c.label }]}>{pct}%</Text>
          </View>
          <Text style={[type.title2, { color: c.label, marginTop: 18 }]}>{headline}</Text>
          <Text style={[type.body, { color: c.secondaryLabel, marginTop: 4 }]}>
            {correct} of {answers.length} correct
          </Text>
        </View>

        {mistakes.length > 0 ? (
          <Section header="Review">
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
          <PrimaryButton title="Try Again" icon="refresh" onPress={onRestart} />
          <PrimaryButton title="Done" variant="tinted" onPress={onDone} />
        </View>
        <Text style={[type.footnote, { color: c.tertiaryLabel, textAlign: 'center', marginTop: 16 }]}>
          {direction === 'word' ? 'Word → Meaning' : 'Meaning → Word'}
        </Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 20 },
  progress: { height: '100%', borderRadius: 3 },
  promptCard: {
    borderRadius: 20,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
    paddingVertical: 36,
    alignItems: 'center',
    marginBottom: 20,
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
