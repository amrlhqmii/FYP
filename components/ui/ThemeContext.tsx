// context/ThemeContext.tsx
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextProps {
  theme: 'light' | 'dark';
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const ThemeContext = createContext<ThemeContextProps>({
  theme: 'light',
  mode: 'system',
  setMode: () => {},
});

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const loadTheme = async () => {
      const savedMode = await AsyncStorage.getItem('themeMode');
      const resolvedMode = (savedMode as ThemeMode) || 'system';
      setModeState(resolvedMode);
      const colorScheme = Appearance.getColorScheme();
      setTheme(resolvedMode === 'system' ? colorScheme || 'light' : resolvedMode);
    };
    loadTheme();
  }, []);

  const setMode = async (newMode: ThemeMode) => {
    setModeState(newMode);
    await AsyncStorage.setItem('themeMode', newMode);
    const colorScheme = Appearance.getColorScheme();
    setTheme(newMode === 'system' ? colorScheme || 'light' : newMode);
  };

  return (
    <ThemeContext.Provider value={{ theme, mode, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
};
