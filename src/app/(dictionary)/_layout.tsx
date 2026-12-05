import { Stack } from 'expo-router';
import { useColors } from '@/lib/theme';
import { useT } from '@/lib/i18n';

export default function DictionaryLayout() {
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
      <Stack.Screen
        name="index"
        options={{ title: t('tab.dictionary'), headerLargeTitleEnabled: true, headerTransparent: false }}
      />
      <Stack.Screen name="word/[id]" options={{ title: '', headerBackTitle: t('tab.dictionary') }} />
      <Stack.Screen
        name="edit"
        options={{ presentation: 'modal', headerStyle: { backgroundColor: c.background } }}
      />
    </Stack>
  );
}
