import { Stack, router, useLocalSearchParams } from 'expo-router';
import { ComponentRef, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { HeaderButton, Pill, Separator } from '@/components/ui';
import { haptic } from '@/lib/platform';
import { type, useColors } from '@/lib/theme';
import { useT } from '@/lib/i18n';
import { sameLanguage, useWords } from '@/lib/words';

export default function EditWordScreen() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { words, languages, addWord, updateWord } = useWords();
  const t = useT();
  const existing = id ? words.find((w) => w.id === id) : undefined;

  const [word, setWord] = useState(existing?.word ?? '');
  const [meaning, setMeaning] = useState(existing?.meaning ?? '');
  const [language, setLanguage] = useState(existing?.language ?? languages[0]?.name ?? '');
  const meaningRef = useRef<ComponentRef<typeof TextInput>>(null);
  const languageRef = useRef<ComponentRef<typeof TextInput>>(null);

  const valid = word.trim() && meaning.trim() && language.trim();
  const duplicate =
    !!valid &&
    words.some(
      (w) =>
        w.id !== existing?.id &&
        sameLanguage(w.language, language) &&
        w.word.trim().toLowerCase() === word.trim().toLowerCase(),
    );

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const save = () => {
    if (!valid) return;
    const input = { word, meaning, language };
    if (existing) updateWord(existing.id, input);
    else addWord(input);
    haptic.success();
    close();
  };

  const field = [type.body, styles.input, { color: c.label }];

  return (
    <>
      <Stack.Screen
        options={{
          title: existing ? t('edit.editTitle') : t('edit.newTitle'),
          headerLeft: () => <HeaderButton title={t('common.cancel')} onPress={close} />,
          headerRight: () => <HeaderButton title={existing ? t('common.done') : t('edit.add')} bold disabled={!valid} onPress={save} />,
        }}
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={{ backgroundColor: c.background }}
          contentContainerStyle={{ paddingTop: 20, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.label, { color: c.secondaryLabel }]}>{t('edit.word').toUpperCase()}</Text>
          <View style={[styles.card, { backgroundColor: c.card }]}>
            <TextInput
              value={word}
              onChangeText={setWord}
              placeholder={t('edit.wordPlaceholder')}
              placeholderTextColor={c.tertiaryLabel}
              style={[field, { fontWeight: '600' }]}
              autoFocus={!existing}
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => meaningRef.current?.focus()}
              submitBehavior="submit"
            />
          </View>
          {duplicate ? (
            <Text style={[styles.footer, { color: c.orange }]}>{t('edit.duplicate', { language: language.trim() })}</Text>
          ) : null}

          <Text style={[styles.label, { color: c.secondaryLabel }]}>{t('edit.meaning').toUpperCase()}</Text>
          <View style={[styles.card, { backgroundColor: c.card }]}>
            <TextInput
              ref={meaningRef}
              value={meaning}
              onChangeText={setMeaning}
              placeholder={t('edit.meaningPlaceholder')}
              placeholderTextColor={c.tertiaryLabel}
              style={[field, { minHeight: 88, textAlignVertical: 'top' }]}
              multiline
            />
          </View>

          <Text style={[styles.label, { color: c.secondaryLabel }]}>{t('edit.language').toUpperCase()}</Text>
          <View style={[styles.card, { backgroundColor: c.card }]}>
            <TextInput
              ref={languageRef}
              value={language}
              onChangeText={setLanguage}
              placeholder={t('edit.languagePlaceholder')}
              placeholderTextColor={c.tertiaryLabel}
              style={field}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={save}
            />
            {languages.length > 0 ? (
              <>
                <Separator inset={16} />
                <View style={styles.chips}>
                  {languages.map((l) => (
                    <Pill
                      key={l.name}
                      label={l.name}
                      active={sameLanguage(l.name, language)}
                      onPress={() => {
                        haptic.tap();
                        setLanguage(l.name);
                      }}
                    />
                  ))}
                </View>
              </>
            ) : null}
          </View>
          <Text style={[styles.footer, { color: c.secondaryLabel }]}>
            {languages.length > 0
              ? t('edit.languageHintExisting')
              : t('edit.languageHintNew')}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  label: { ...type.footnote, marginLeft: 32, marginBottom: 7, marginTop: 8 },
  footer: { ...type.footnote, marginHorizontal: 32, marginTop: 7 },
  card: { marginHorizontal: 16, borderRadius: 12, overflow: 'hidden', marginBottom: 20 },
  input: { paddingHorizontal: 16, paddingVertical: 12, minHeight: 44, outlineStyle: 'none' } as object,
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12 },
});
