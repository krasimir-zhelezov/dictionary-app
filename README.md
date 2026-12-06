# Dictionary

Have you ever searched for a dictionary app and found nothing that fits how *you* learn? This app is your own dictionary: you add the words you care about, with their meaning and language, and then quiz yourself on them.

Version 1.0.0 is a full rewrite of the [0.1.0 beta](https://github.com/krasimir-zhelezov/dictionary-app/releases/tag/v0.1.0) in React Native (Expo). It runs on **Android and iOS** (and in the browser), and has an iOS-inspired look.

<p align="center">
  <img src="docs/screenshots/dictionary.png" width="200" alt="Dictionary list">
  <img src="docs/screenshots/quiz-setup.png" width="200" alt="Quiz setup">
  <img src="docs/screenshots/quiz.png" width="200" alt="Quiz question">
  <img src="docs/screenshots/settings.png" width="200" alt="Settings">
</p>

## Download

Dictionary is available for Android and iOS. Get it from the [latest release](https://github.com/krasimir-zhelezov/dictionary-app/releases/latest):

* **Android:** download the APK and open it on your phone. Android will ask you to allow installing apps from your browser or file manager the first time. Requires Android 7.0 or newer.
* **iOS:** follow the iOS install steps in the release notes.

On Android, 1.0.0 has a new app ID (`dev.zhelezov.dictionary`), so it installs next to the 0.1.0 beta instead of replacing it. Words saved in the beta are not carried over.

## Features

* Add words with a meaning and a language; edit and delete them
* Search by word, meaning or language, and filter the list by language
* Quizzes built only from your own words
  * all languages or just one
  * Word → Meaning or Meaning → Word
  * 5, 10, 20 or all questions
  * optional 10, 20 or 30 second timer that ticks in its last seconds
  * sound effects for right and wrong answers, time running out and finishing
  * a review of the words you got wrong
* Light, dark or automatic appearance
* Interface in English, Español, 中文, Français, Русский and Български
* Export your words as CSV (opens in Excel, Numbers, Google Sheets) or JSON
* Erase all data
* Everything stays on your device. There is no account or server.

### Planned

* Import words from CSV or JSON
* Backup and sync between devices
* Connect to Google Keep

## Development

```bash
npm install
npx expo start
```

Press `w` for the web, or use a development build for Android or iOS (`npm run android`, `npm run ios`).

```bash
npx tsc --noEmit   # typecheck
npx expo lint      # lint
```

### Project structure

```
src/app/_layout.tsx            native tabs and app-wide providers
src/app/(dictionary)/          list and search, word detail, add/edit form
src/app/quiz/                  quiz setup, quiz session and results
src/app/settings/              appearance, sounds, language, export, erase
src/lib/words.tsx              word store (React context + AsyncStorage)
src/lib/i18n.tsx               translations for the six interface languages
src/lib/theme.tsx              iOS system colors, text styles, light/dark preference
src/lib/sound.tsx              quiz sound effects and volume
src/lib/export.ts              CSV / JSON export
src/components/ui.tsx          grouped sections, rows, segmented control, buttons
plugins/withReleaseSigning.js  signs Android release builds with your key
scripts/generate-sounds.mjs    synthesizes assets/sounds/*.wav
```
