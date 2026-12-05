# Lexicon

A personal dictionary for React Native (Expo SDK 58, Expo Router) with an iOS-inspired look.

- **Dictionary**: add words with a meaning and a language. The list is sorted A–Z, can be filtered by language, and can be searched by word, meaning or language.
- **Quiz**: multiple-choice questions built only from your own words. You can quiz all languages or one, go Word → Meaning or Meaning → Word, and pick 5, 10, 20 or all questions. Wrong answers show up for review at the end. An optional timer (10, 20 or 30 seconds per question) ticks in its last 5 seconds. Sound effects play for right and wrong answers, time running out, and finishing a quiz.
- **Settings**: Light / Dark / Automatic appearance; sound effects on/off and volume; interface language (English, Español, 中文, Français, Русский, Български); export your words as CSV or JSON; erase all data.
- Words and settings are saved on the device with AsyncStorage. There is no server or account.

## Run

```bash
npm install
npx expo start
```

Press `i` for the iOS simulator, `a` for Android, or `w` for web. On iOS you get native tabs, large titles and the native header search bar. On web the search bar is a field inside the page.

## Structure

```
src/app/_layout.tsx            native tabs + WordsProvider
src/app/(dictionary)/          list + search, word detail, add/edit modal
src/app/quiz/                  quiz setup, quiz session + results
src/app/settings/              appearance, language, export, erase
src/lib/words.tsx              word store (context + AsyncStorage)
src/lib/i18n.tsx               translations for the six interface languages
src/lib/export.ts              CSV / JSON export (download on web, share sheet on phones)
src/lib/sound.tsx              quiz sound effects (expo-audio) and the on/off setting
scripts/generate-sounds.mjs    synthesizes assets/sounds/*.wav (run with node)
src/lib/theme.tsx              iOS system colors, text styles, light/dark preference
src/components/ui.tsx          grouped sections, rows, segmented control, buttons
```
