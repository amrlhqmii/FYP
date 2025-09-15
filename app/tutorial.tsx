import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useContext } from 'react';
import { ThemeContext } from '../components/ui/ThemeContext';
import i18n from '../components/localization/i18n';
import { useRouter } from 'expo-router';

export default function TutorialScreen() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  const tutorialItems = [
    {
      icon: 'language',
      title: i18n.t('terjemahan'),
      description: i18n.t('tutorial_translation_desc'),
      route: '/tutorial/translation',
    },
    {
      icon: 'book',
      title: i18n.t('glosari_kata'),
      description: i18n.t('tutorial_glossary_desc'),
      route: '/tutorial/glosari',
    },
    {
      icon: 'heart',
      title: i18n.t('kesukaan'),
      description: i18n.t('tutorial_favorites_desc'),
      route: '/tutorial/favorite',
    },
    {
      icon: 'timer',
      title: i18n.t('aktiviti'),
      description: i18n.t('tutorial_activities_desc'),
      route: '/tutorial/activity',
    },
    {
      icon: 'settings',
      title: i18n.t('tetapan'),
      description: i18n.t('tutorial_settings_desc'),
      route: '/tutorial/setting',
    },
  ];

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/pilihan')}>
        <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('tips_title')}</Text>
      </View>

      {tutorialItems.map((item, index) => (
        <TouchableOpacity key={index} style={styles.section} onPress={() => router.push(item.route)}>
          <Ionicons name={item.icon as any} size={24} color={isDark ? '#fff' : '#921A40'} />
          <View style={styles.sectionContent}>
            <Text style={styles.sectionTitle}>{item.title}</Text>
            <Text style={styles.sectionText}>{item.description}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}


const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 24,
      paddingTop: 90,
      backgroundColor: isDark ? '#121212' : '#fff',
    },
    backArrow: {
      position: 'absolute',
      top: 60,
      left: 20,
      zIndex: 10,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      color: isDark ? '#fff' : '#921A40',
    },
    section: {
      flexDirection: 'row',
      marginBottom: 20,
      alignItems: 'flex-start',
      backgroundColor: isDark ? '#1e1e1e' : '#f5f5f5',
      padding: 12,
      borderRadius: 10,
    },
    sectionContent: {
      marginLeft: 12,
      flex: 1,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#000',
      marginBottom: 4,
    },
    sectionText: {
      fontSize: 14,
      color: isDark ? '#aaa' : '#555',
      lineHeight: 20,
    },
  });
