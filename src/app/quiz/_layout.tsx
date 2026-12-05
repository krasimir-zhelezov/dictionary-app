import { Stack } from 'expo-router';
import { useStackScreenOptions } from '@/lib/stackOptions';
import { useT } from '@/lib/i18n';

export default function QuizLayout() {
  const screenOptions = useStackScreenOptions();
  const t = useT();
  return (
    <Stack
      screenOptions={screenOptions}
    >
      <Stack.Screen name="index" options={{ title: t('tab.quiz'), headerLargeTitleEnabled: true }} />
      <Stack.Screen name="play" options={{ presentation: 'fullScreenModal', title: '' }} />
    </Stack>
  );
}
