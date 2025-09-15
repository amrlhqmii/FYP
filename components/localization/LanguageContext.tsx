import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from './i18n';

const LanguageContext = createContext({
  language: 'bm',
  setLanguage: async (lang: string) => {},
});

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState('bm');

  useEffect(() => {
    const loadLanguage = async () => {
      const storedLang = await AsyncStorage.getItem('appLanguage');
      const lang = storedLang || 'bm';
      i18n.locale = lang;
      setLanguageState(lang);
    };
    loadLanguage();
  }, []);

  const setLanguage = async (lang: string) => {
    i18n.locale = lang;
    await AsyncStorage.setItem('appLanguage', lang);
    setLanguageState(lang); // 🔄 trigger re-render
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
