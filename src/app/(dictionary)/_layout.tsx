import { Stack } from 'expo-router';
import { useStackScreenOptions } from '@/lib/stackOptions';
import { useT } from '@/lib/i18n';

export default function DictionaryLayout() {
  const screenOptions = useStackScreenOptions();
  const t = useT();
  return (
    <Stack
      screenOptions={screenOptions}
    >
      <Stack.Screen
        name="index"
        options={{ title: t('tab.dictionary'), headerLargeTitleEnabled: true, headerTransparent: false }}
      />
      <Stack.Screen name="word/[id]" options={{ title: '', headerBackTitle: t('tab.dictionary') }} />
      <Stack.Screen
        name="edit"
        options={{ presentation: 'modal' }}
      />
    </Stack>
  );
}
