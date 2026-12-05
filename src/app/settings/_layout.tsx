import { Stack } from 'expo-router';
import { useStackScreenOptions } from '@/lib/stackOptions';
import { useT } from '@/lib/i18n';

export default function SettingsLayout() {
  const screenOptions = useStackScreenOptions();
  const t = useT();
  return (
    <Stack
      screenOptions={screenOptions}
    >
      <Stack.Screen name="index" options={{ title: t('tab.settings'), headerLargeTitleEnabled: true }} />
    </Stack>
  );
}
