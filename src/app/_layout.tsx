import { NativeTabs } from 'expo-router/native-tabs';
import { StatusBar } from 'expo-status-bar';
import { WordsProvider } from '@/lib/words';
import { ThemeProvider, useColors, useTheme } from '@/lib/theme';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <WordsProvider>
        <Tabs />
      </WordsProvider>
    </ThemeProvider>
  );
}

function Tabs() {
  const c = useColors();
  const { scheme } = useTheme();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <NativeTabs tintColor={c.tint} minimizeBehavior="onScrollDown">
        <NativeTabs.Trigger name="(dictionary)">
          <NativeTabs.Trigger.Label>Dictionary</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="quiz">
          <NativeTabs.Trigger.Label>Quiz</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'brain.head.profile', selected: 'brain.head.profile.fill' }} md="psychology" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="settings">
          <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'gearshape', selected: 'gearshape.fill' }} md="settings" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </>
  );
}
