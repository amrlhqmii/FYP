import React, { useContext, useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, BackHandler } from 'react-native';
import { Ionicons, Feather, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ThemeContext } from '../../components/ui/ThemeContext';
import i18n from '../../components/localization/i18n';

export default function SettingTutorialScreen() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  useEffect(() => {
    const backAction = () => {
    router.push('/pilihan'); // Use replace to prevent going back further
    return true; // Prevent default back behavior
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

  const [currentLang, setCurrentLang] = useState(i18n.locale);

  useEffect(() => {
    const interval = setInterval(() => {
      if (i18n.locale !== currentLang) {
        setCurrentLang(i18n.locale);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [currentLang]);

  const tutorialItems = [
    { key: 'profile', title: i18n.t('profile'), description: i18n.t('setting_tutorial_profile_desc') },
    { key: 'language', title: i18n.t('language'), description: i18n.t('setting_tutorial_language_desc') },
    { key: 'paparan', title: i18n.t('paparan'), description: i18n.t('setting_tutorial_display_desc') },
    { key: 'notification', title: i18n.t('notification'), description: i18n.t('setting_tutorial_notification_desc') },
    { key: 'help_support', title: i18n.t('help_support'), description: i18n.t('setting_tutorial_help_desc') },
    { key: 'about', title: i18n.t('about'), description: i18n.t('setting_tutorial_about_desc') },
    { key: 'privacy_security', title: i18n.t('privacy_security'), description: i18n.t('setting_tutorial_privacy_desc') },
  ];

  const items = [
    { key: 'profile', icon: <Ionicons name="person-outline" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'language', icon: <Ionicons name="language-outline" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'paparan', icon: <Ionicons name="tablet-portrait-outline" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'notification', icon: <Ionicons name="notifications-outline" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'help_support', icon: <Feather name="help-circle" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'about', icon: <Ionicons name="information-circle-outline" size={22} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'privacy_security', icon: <MaterialIcons name="security" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
  ];

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/tutorial')}>
        <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
      </TouchableOpacity>

      <Text style={styles.title}>
        {i18n.t('setting')} - {i18n.t('tutorial')}
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {tutorialItems.map((item, index) => {
          const iconItem = items.find(i => i.key === item.key);
          return (
            <View key={index} style={styles.box}>
              {iconItem?.icon}
              <View style={styles.textContainer}>
                <Text style={styles.label}>{item.title}</Text>
                <Text style={styles.desc}>{item.description}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: 90,
      paddingHorizontal: 24,
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
    },
    backArrow: {
      position: 'absolute',
      top: 60,
      left: 20,
      zIndex: 10,
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      marginBottom: 16,
      color: isDark ? '#fff' : '#921A40',
    },
    box: {
      borderRadius: 10,
      paddingVertical: 16,
      paddingHorizontal: 12,
      marginBottom: 16,
      backgroundColor: isDark ? '#2A2A2A' : '#FFCFCF',
      flexDirection: 'row',
      alignItems: 'center',
    },
    textContainer: {
      flex: 1,
      marginLeft: 12,
    },
    label: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 6,
      color: isDark ? '#FDECEF' : '#921A40',
    },
    desc: {
      fontSize: 15,
      lineHeight: 22,
      color: isDark ? '#fff' : '#333',
    },
  });
