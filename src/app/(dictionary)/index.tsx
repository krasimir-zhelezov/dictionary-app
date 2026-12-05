import { Stack, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { EmptyState, HeaderButton, Pill, PrimaryButton, SearchField, Separator } from '@/components/ui';
import { type, useColors } from '@/lib/theme';
import { useT } from '@/lib/i18n';
import { sameLanguage, useWords, Word } from '@/lib/words';

export default function DictionaryScreen() {
  const c = useColors();
  const { words, languages, loaded } = useWords();
  const t = useT();
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<string | null>(null);

  const activeLanguage = language && languages.some((l) => sameLanguage(l.name, language)) ? language : null;

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = words.filter((w) => {
      if (activeLanguage && !sameLanguage(w.language, activeLanguage)) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.language.toLowerCase().includes(q)
      );
    });
    filtered.sort((a, b) => a.word.localeCompare(b.word, undefined, { sensitivity: 'base' }));
    const groups = new Map<string, Word[]>();
    for (const w of filtered) {
      const first = w.word.charAt(0).toUpperCase();
      const letter = /\p{L}/u.test(first) ? first : '#';
      if (!groups.has(letter)) groups.set(letter, []);
      groups.get(letter)!.push(w);
    }
    return [...groups.entries()].map(([title, data]) => ({ title, data }));
  }, [words, query, activeLanguage]);

  const openAdd = () => router.push('/edit');

  const header = (
    <View>
      {Platform.OS === 'web' ? <SearchField value={query} onChangeText={setQuery} placeholder={t('dict.searchPlaceholder')} /> : null}
      {languages.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          <Pill label={`${t('dict.all')} · ${words.length}`} active={!activeLanguage} onPress={() => setLanguage(null)} />
          {languages.map((l) => (
            <Pill
              key={l.name}
              label={`${l.name} · ${l.count}`}
              active={!!activeLanguage && sameLanguage(l.name, activeLanguage)}
              onPress={() => setLanguage(l.name)}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => <HeaderButton icon="add" onPress={openAdd} />,
          headerSearchBarOptions:
            Platform.OS === 'web'
              ? undefined
              : {
                  placeholder: t('dict.search'),
                  hideWhenScrolling: false,
                  autoCapitalize: 'none',
                  onChangeText: (e) => setQuery(e.nativeEvent.text),
                  onCancelButtonPress: () => setQuery(''),
                },
        }}
      />
      <SectionList
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: c.background }}
        contentContainerStyle={{ paddingBottom: 40, paddingTop: Platform.OS === 'web' ? 12 : 0 }}
        sections={sections}
        keyExtractor={(w) => w.id}
        stickySectionHeadersEnabled={false}
        initialNumToRender={40}
        ListHeaderComponent={header}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.sectionHeader, { color: c.secondaryLabel }]}>{section.title}</Text>
        )}
        renderItem={({ item, index, section }) => {
          const first = index === 0;
          const last = index === section.data.length - 1;
          return (
            <View
              style={[
                styles.card,
                { backgroundColor: c.card },
                first && styles.cardFirst,
                last && styles.cardLast,
              ]}
            >
              {!first ? <Separator inset={16} /> : null}
              <WordRow word={item} showLanguage={!activeLanguage} />
            </View>
          );
        }}
        ListEmptyComponent={
          !loaded ? undefined : words.length === 0 ? (
            <EmptyState
              icon="book-outline"
              title={t('dict.emptyTitle')}
              message={t('dict.emptyMessage')}
              action={<PrimaryButton title={t('dict.addWord')} icon="add" onPress={openAdd} />}
            />
          ) : (
            <EmptyState
              icon="search"
              title={t('dict.noResultsTitle')}
              message={t('dict.noResultsMessage', { query: query.trim() })}
            />
          )
        }
      />
    </>
  );
}

function WordRow({ word, showLanguage }: { word: Word; showLanguage: boolean }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/word/[id]', params: { id: word.id } })}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.fill }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[type.headline, { color: c.label }]} numberOfLines={1}>
          {word.word}
        </Text>
        <Text style={[type.subhead, { color: c.secondaryLabel, marginTop: 2 }]} numberOfLines={1}>
          {word.meaning}
        </Text>
      </View>
      {showLanguage ? (
        <Text style={[type.footnote, { color: c.secondaryLabel, marginLeft: 12 }]} numberOfLines={1}>
          {word.language}
        </Text>
      ) : null}
      <Ionicons name="chevron-forward" size={17} color={c.tertiaryLabel} style={{ marginLeft: 6 }} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chips: { paddingHorizontal: 16, gap: 8, paddingBottom: 8, paddingTop: 4 },
  sectionHeader: { ...type.footnote, fontWeight: '600', marginLeft: 32, marginTop: 18, marginBottom: 6 },
  card: { marginHorizontal: 16, overflow: 'hidden' },
  cardFirst: { borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  cardLast: { borderBottomLeftRadius: 12, borderBottomRightRadius: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 11 },
});
