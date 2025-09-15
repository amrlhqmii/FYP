import React, { useContext, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, BackHandler } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import i18n from '../components/localization/i18n';
import { useLanguage } from '../components/localization/LanguageContext';
import Toast from 'react-native-toast-message';
import { ThemeContext } from '../components/ui/ThemeContext';
import AnimatedButtonRed from '../components/ui/AnimatedButtonRed03';


export default function BahasaScreen() {
  const router = useRouter();

  useEffect(() => {
    const backAction = () => {
    router.push('/pilihan'); // Use replace to prevent going back further
    return true; // Prevent default back behavior
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

  const getInitialLanguage = () => {
    switch (i18n.locale) {
      case 'en':
        return 'English';
      case 'dk':
        return 'Dialek Kelantan';
      default:
        return 'Bahasa Melayu';
    }
  };

  const [selectedLanguage, setSelectedLanguage] = useState<string>(getInitialLanguage());
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  const { setLanguage } = useLanguage();

  const handleSaveLanguage = async () => {
    try {
      let localeCode = 'bm';
      if (selectedLanguage === 'English') localeCode = 'en';
      else if (selectedLanguage === 'Dialek Kelantan') localeCode = 'dk';

      await setLanguage(localeCode);

      Toast.show({
        type: 'success',
        text1: i18n.t('language_saved'),
        visibilityTime: 1500,

      });

      router.push('/pilihan');
    } catch (error) {
      console.error('Failed to save language:', error);
    }
  };

  const languages = ['Bahasa Melayu', 'English'];
  // const languages = ['Bahasa Melayu', 'English', 'Dialek Kelantan'];


  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/pilihan')}>
          <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{i18n.t('language')}</Text>
        <View style={{ width: 24 }} />
        {/* <TouchableOpacity style={styles.saveButton} onPress={handleSaveLanguage}>
          <Text style={[styles.saveButtonText, { color: isDark ? '#fff' : '#921A40' }]}>
              {i18n.t('save')}
          </Text>
        </TouchableOpacity> */}
      </View>

      <View style={styles.menuContainer}>
        <Text style={styles.subtitle}>{i18n.t('language_prompt')}</Text>

        {languages.map((language) => (
          <View key={language} style={styles.settingItem}>
            <Text style={styles.settingText}>{language}</Text>
            <TouchableOpacity onPress={() => setSelectedLanguage(language)}>
              <Ionicons
                name={selectedLanguage === language ? 'checkmark-circle' : 'ellipse-outline'}
                size={24}
                color={selectedLanguage === language ? '#fff' : (isDark ? '#921A40' : '#ccc')}
              />
            </TouchableOpacity>
          </View>
        ))}
      </View>
      
      <AnimatedButtonRed text={i18n.t('SAVE')} onPress={handleSaveLanguage} />

    </View>
  );
}


const getStyles = (isDark: boolean) => StyleSheet.create({
  container: {
      flex: 1,
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
      paddingTop: 120,
      paddingHorizontal: 24,
    },
    menuContainer: {
      backgroundColor: isDark ? '#1E1E1E' : '#921A40',
      borderRadius: 10,
      padding: 20,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#921A40',
      // left: 50,
      right: 10,

    },
    subtitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 16,
      color: '#fff',
    },
    settingText: {
      fontSize: 16,
      color: '#fff',
      fontWeight: 'bold',
    },
  headerRow: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  backArrow: {
    padding: 8,
  },
  // saveButton: {
  //   padding: 8,
  // },
  // saveButtonText: {
  //   fontSize: 16,
  //   fontWeight: 'bold',
  // },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
});
