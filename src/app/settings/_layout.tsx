import { Stack } from 'expo-router';
import { useColors } from '@/lib/theme';
import { useT } from '@/lib/i18n';

export default function SettingsLayout() {
  const c = useColors();
  const t = useT();
  return (
    <Stack
      screenOptions={{
        headerTintColor: c.tint,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: c.background },
        headerTitleStyle: { color: c.label },
        headerLargeTitleStyle: { color: c.label },
        contentStyle: { backgroundColor: c.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: t('tab.settings'), headerLargeTitleEnabled: true }} />
    </Stack>
  );
}
