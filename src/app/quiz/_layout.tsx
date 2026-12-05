import { Stack } from 'expo-router';
import { useColors } from '@/lib/theme';

export default function QuizLayout() {
  const c = useColors();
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
      <Stack.Screen name="index" options={{ title: 'Quiz', headerLargeTitleEnabled: true }} />
      <Stack.Screen name="play" options={{ presentation: 'fullScreenModal', title: '' }} />
    </Stack>
  );
}
