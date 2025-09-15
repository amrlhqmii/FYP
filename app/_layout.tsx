import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useContext } from 'react';
import 'react-native-reanimated';
import Toast from 'react-native-toast-message'; 
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import toastConfig from '../components/ui/toastConfig'; 
import { ThemeProvider, ThemeContext } from '../components/ui/ThemeContext';
import { LanguageProvider } from '../components/localization/LanguageContext';

SplashScreen.preventAutoHideAsync();

function LayoutInner() {
  const { theme } = useContext(ThemeContext); 
  const isDark = theme === 'dark';

  return (
    <>
      <Stack screenOptions={{ animation: 'none', headerShown: false }} />
      <Toast config={toastConfig(isDark)} />
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) return null;

  return (
    <LanguageProvider>
      <ThemeProvider>
        <LayoutInner />
      </ThemeProvider>
    </LanguageProvider>
  );
}
