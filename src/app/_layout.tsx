import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AppSheetsProvider } from '@/components/app-sheets';
import AppTabs from '@/components/app-tabs';
import { CommunityProvider } from '@/state/community-context';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <CommunityProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <AppSheetsProvider>
          <AppTabs />
        </AppSheetsProvider>
      </ThemeProvider>
    </CommunityProvider>
  );
}
