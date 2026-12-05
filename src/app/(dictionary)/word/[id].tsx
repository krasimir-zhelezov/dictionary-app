import { Stack, router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState, HeaderButton, Row, Section } from '@/components/ui';
import { confirmDestructive } from '@/lib/platform';
import { type, useColors } from '@/lib/theme';
import { useI18n } from '@/lib/i18n';
import { sameLanguage, useWords } from '@/lib/words';

export default function WordDetailScreen() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { words, deleteWord } = useWords();
  const { t, dateLocale } = useI18n();
  const word = words.find((w) => w.id === id);

  if (!word) {
    return <EmptyState icon="alert-circle-outline" title={t('word.notFoundTitle')} message={t('word.notFoundMessage')} />;
  }

  const sameLang = words.filter((w) => w.id !== word.id && sameLanguage(w.language, word.language)).length;
  const added = new Date(word.createdAt).toLocaleDateString(dateLocale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const edit = () => router.push({ pathname: '/edit', params: { id: word.id } });
  const remove = () =>
    confirmDestructive(
      t('word.deleteTitle'),
      t('word.deleteMessage', { word: word.word }),
      t('common.delete'),
      t('common.cancel'),
      () => {
        router.back();
        deleteWord(word.id);
      },
    );

  return (
    <>
      <Stack.Screen options={{ headerRight: () => <HeaderButton title={t('word.edit')} onPress={edit} /> }} />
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

        <Section header={t('word.meaning')}>
          <Text style={[type.body, styles.meaning, { color: c.label }]} selectable>
            {word.meaning}
          </Text>
        </Section>

        <Section>
          <Row title={t('word.language')} value={word.language} />
          <Row title={t('word.otherWords')} value={String(sameLang)} />
          <Row title={t('word.added')} value={added} />
        </Section>

        <Section>
          <Row title={t('word.deleteTitle')} destructive onPress={remove} />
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
