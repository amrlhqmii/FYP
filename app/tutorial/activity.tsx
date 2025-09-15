import React, { useContext, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, BackHandler } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '@/components/ui/ThemeContext';
import i18n from '../../components/localization/i18n';

export default function ActivityTutorialScreen() {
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

  const tutorialItems = [
    {
      title: i18n.t('start_button'),
      description: i18n.t('tutorial_start'),
    },
    {
      title: i18n.t('questions_title'),
      description: i18n.t('tutorial_question'),
    },
    {
      title: i18n.t('options'),
      description: i18n.t('tutorial_options'),
    },
    {
      title: i18n.t('feedback'),
      description: i18n.t('tutorial_feedback'),
    },
    {
      title: i18n.t('score'),
      description: i18n.t('tutorial_score'),
    },
    {
      title: i18n.t('restart_button'),
      description: i18n.t('tutorial_restart'),
    },
  ];

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/tutorial')}>
        <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
      </TouchableOpacity>

      <Text style={styles.title}>
        {i18n.t('aktiviti')} - {i18n.t('tutorial')}
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {tutorialItems.map((item, index) => (
          <View key={index} style={styles.box}>
            <Text style={styles.label}>{item.title}</Text>
            <Text style={styles.desc}>{item.description}</Text>
          </View>
        ))}

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/activity')}
        >
          <Text style={styles.buttonText}>{i18n.t('try_now')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: 80,
      paddingHorizontal: 20,
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
    },
    backArrow: {
      position: 'absolute',
      top: 50,
      left: 20,
      zIndex: 10,
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      color: isDark ? '#fff' : '#921A40',
      marginBottom: 20,
    },
    box: {
      marginBottom: 16,
      borderRadius: 12,
      padding: 16,
      backgroundColor: isDark ? '#2A2A2A' : '#FFCFCF',
    },
    label: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 6,
      color: isDark ? '#FDECEF' : '#921A40',
    },
    desc: {
      fontSize: 15,
      lineHeight: 22,
      color: isDark ? '#fff' : '#333',
    },
    button: {
      paddingVertical: 14,
      borderRadius: 20,
      width: '90%',
      alignItems: 'center',
      alignSelf: 'center',
      marginTop: 10,
      marginBottom: 20,
      backgroundColor: '#921A40',
    },
    buttonText: {
      color: '#FFFFFF',
      fontWeight: '900',
      fontSize: 16,
    },
  });
