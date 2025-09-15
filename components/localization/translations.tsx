import i18n from 'i18n-js';
import { I18nManager } from 'react-native';
import en from './en.json';
import bm from './bm.json';
import dk from './dk.json';

i18n.translations = { en, bm, dk };
i18n.fallbacks = true;

// Optionally load saved locale from AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

export const loadLocale = async () => {
  const savedLocale = await AsyncStorage.getItem('appLanguage');
  if (savedLocale) {
    i18n.locale = savedLocale;
  }
};

export default i18n;

