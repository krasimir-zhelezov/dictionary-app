import type { ComponentProps } from 'react';
import { Platform } from 'react-native';
import type { Stack } from 'expo-router';
import { useColors } from './theme';

type StackOptions = NonNullable<ComponentProps<typeof Stack>['screenOptions']>;

// On web the tab switcher floats over the top of the header (it ends at 64px),
// so the header is taller there to leave a gap between the switcher and the content.
const WEB_HEADER_HEIGHT = 80;

/** Shared header look for every tab's stack. */
export function useStackScreenOptions(): StackOptions {
  const c = useColors();
  return {
    headerTintColor: c.tint,
    headerShadowVisible: false,
    // Without an opaque header, iOS leaves the large title blank on tabs that open later.
    headerTransparent: false,
    headerStyle:
      Platform.OS === 'web'
        ? ({ backgroundColor: c.background, height: WEB_HEADER_HEIGHT } as { backgroundColor: string })
        : { backgroundColor: c.background },
    headerTitleStyle: { color: c.label },
    headerLargeTitleStyle: { color: c.label },
    contentStyle: { backgroundColor: c.background },
  };
}
