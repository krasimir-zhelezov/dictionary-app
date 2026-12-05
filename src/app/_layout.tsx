import { NativeTabs } from 'expo-router/native-tabs';
import { StatusBar } from 'expo-status-bar';
import { WordsProvider } from '@/lib/words';
import { useColors } from '@/lib/theme';

export default function RootLayout() {
  const c = useColors();
  return (
    <WordsProvider>
      <StatusBar style="auto" />
      <NativeTabs tintColor={c.tint} minimizeBehavior="onScrollDown">
        <NativeTabs.Trigger name="(dictionary)">
          <NativeTabs.Trigger.Label>Dictionary</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="quiz">
          <NativeTabs.Trigger.Label>Quiz</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'brain.head.profile', selected: 'brain.head.profile.fill' }} md="psychology" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </WordsProvider>
  );
}
