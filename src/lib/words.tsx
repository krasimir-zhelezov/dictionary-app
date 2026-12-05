import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Word = {
  id: string;
  word: string;
  meaning: string;
  language: string;
  createdAt: number;
};

export type WordInput = Pick<Word, 'word' | 'meaning' | 'language'>;

export type Language = { name: string; count: number };

const STORAGE_KEY = 'lexicon.words.v1';

type WordsContextValue = {
  words: Word[];
  loaded: boolean;
  languages: Language[];
  addWord: (input: WordInput) => Word;
  updateWord: (id: string, input: WordInput) => void;
  deleteWord: (id: string) => void;
  deleteAllWords: () => void;
};

const WordsContext = createContext<WordsContextValue | null>(null);

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const sameLanguage = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function WordsProvider({ children }: { children: ReactNode }) {
  const [words, setWords] = useState<Word[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setWords(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(words)).catch(() => {});
  }, [words, loaded]);

  const languages = useMemo<Language[]>(() => {
    const map = new Map<string, Language>();
    for (const w of words) {
      const key = w.language.trim().toLowerCase();
      const entry = map.get(key);
      if (entry) entry.count += 1;
      else map.set(key, { name: w.language.trim(), count: 1 });
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [words]);

  // Reuse the casing of an existing language ("spanish" -> "Spanish").
  const normalize = useCallback(
    (input: WordInput): WordInput => {
      const existing = languages.find((l) => sameLanguage(l.name, input.language));
      return {
        word: input.word.trim(),
        meaning: input.meaning.trim(),
        language: existing?.name ?? input.language.trim(),
      };
    },
    [languages],
  );

  const addWord = useCallback(
    (input: WordInput) => {
      const word: Word = { id: newId(), createdAt: Date.now(), ...normalize(input) };
      setWords((prev) => [word, ...prev]);
      return word;
    },
    [normalize],
  );

  const updateWord = useCallback(
    (id: string, input: WordInput) => {
      const clean = normalize(input);
      setWords((prev) => prev.map((w) => (w.id === id ? { ...w, ...clean } : w)));
    },
    [normalize],
  );

  const deleteWord = useCallback((id: string) => {
    setWords((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const deleteAllWords = useCallback(() => {
    setWords([]);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({ words, loaded, languages, addWord, updateWord, deleteWord, deleteAllWords }),
    [words, loaded, languages, addWord, updateWord, deleteWord, deleteAllWords],
  );

  return <WordsContext.Provider value={value}>{children}</WordsContext.Provider>;
}

export function useWords() {
  const ctx = useContext(WordsContext);
  if (!ctx) throw new Error('useWords must be used inside WordsProvider');
  return ctx;
}

export type Direction = 'word' | 'meaning';
