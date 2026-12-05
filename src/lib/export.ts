import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { Word } from './words';

export type ExportFormat = 'csv' | 'json';

const csvCell = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export function wordsToCsv(words: Word[]): string {
  const rows = [
    ['word', 'meaning', 'language', 'added'],
    ...words.map((w) => [w.word, w.meaning, w.language, new Date(w.createdAt).toISOString()]),
  ];
  // BOM so Excel reads Cyrillic / Chinese text as UTF-8.
  return '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export function wordsToJson(words: Word[]): string {
  return JSON.stringify(
    {
      app: 'Dictionary',
      version: 1,
      exportedAt: new Date().toISOString(),
      count: words.length,
      words: words.map((w) => ({
        word: w.word,
        meaning: w.meaning,
        language: w.language,
        addedAt: new Date(w.createdAt).toISOString(),
      })),
    },
    null,
    2,
  );
}

/** Downloads the file on web; on iOS/Android writes it to the cache and opens the share sheet. */
export async function exportWords(words: Word[], format: ExportFormat): Promise<void> {
  const content = format === 'csv' ? wordsToCsv(words) : wordsToJson(words);
  const date = new Date().toISOString().slice(0, 10);
  const filename = `dictionary-${date}.${format}`;
  const mimeType = format === 'csv' ? 'text/csv' : 'application/json';

  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  const file = new File(Paths.cache, filename);
  if (file.exists) file.delete();
  file.create();
  await file.write(content);

  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device.');
  await Sharing.shareAsync(file.uri, {
    mimeType,
    UTI: format === 'csv' ? 'public.comma-separated-values-text' : 'public.json',
    dialogTitle: filename,
  });
}
