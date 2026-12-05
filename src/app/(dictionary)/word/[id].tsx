import { Stack, router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState, HeaderButton, Row, Section } from '@/components/ui';
import { confirmDestructive } from '@/lib/platform';
import { type, useColors } from '@/lib/theme';
import { sameLanguage, useWords } from '@/lib/words';

export default function WordDetailScreen() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { words, deleteWord } = useWords();
  const word = words.find((w) => w.id === id);

  if (!word) {
    return <EmptyState icon="alert-circle-outline" title="Word Not Found" message="It may have been deleted." />;
  }

  const sameLang = words.filter((w) => w.id !== word.id && sameLanguage(w.language, word.language)).length;
  const added = new Date(word.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const edit = () => router.push({ pathname: '/edit', params: { id: word.id } });
  const remove = () =>
    confirmDestructive('Delete Word', `“${word.word}” will be removed from your dictionary.`, 'Delete', () => {
      router.back();
      deleteWord(word.id);
    });

  return (
    <>
      <Stack.Screen options={{ headerRight: () => <HeaderButton title="Edit" onPress={edit} /> }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: c.background }}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.hero}>
          <View style={[styles.badge, { backgroundColor: c.fill }]}>
            <Text style={[type.footnote, { fontWeight: '600', color: c.secondaryLabel }]}>{word.language}</Text>
          </View>
          <Text style={[type.largeTitle, { color: c.label, textAlign: 'center' }]} selectable>
            {word.word}
          </Text>
        </View>

        <Section header="Meaning">
          <Text style={[type.body, styles.meaning, { color: c.label }]} selectable>
            {word.meaning}
          </Text>
        </Section>

        <Section>
          <Row title="Language" value={word.language} />
          <Row title="Other words in this language" value={String(sameLang)} />
          <Row title="Added" value={added} />
        </Section>

        <Section>
          <Row title="Delete Word" destructive onPress={remove} />
        </Section>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 12, paddingBottom: 28, gap: 10 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  meaning: { paddingHorizontal: 16, paddingVertical: 14, lineHeight: 24 },
});
