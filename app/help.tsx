import React, { useContext, useEffect }from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, BackHandler } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';

export default function HelpScreen() {
  const router = useRouter();

  useEffect(() => {
    const backAction = () => {
    router.push('/pilihan'); // Use replace to prevent going back further
    return true; // Prevent default back behavior
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.push('/pilihan')}>
          <Ionicons name="arrow-back" size={24} color="#921A40" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{i18n.t('help_support')}</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>{i18n.t('soalan_lazim')}</Text>

        <View style={styles.faqItem}>
          <Text style={styles.question}>{i18n.t('bagaimana_cara_menggunakan_fungsi_terjemahan')}</Text>
          <Text style={styles.answer}>{i18n.t('jawapan_terjemahan')}</Text>
        </View>

        <View style={styles.faqItem}>
          <Text style={styles.question}>{i18n.t('bagaimana_menyimpan_perkataan_kegemaran')}</Text>
          <Text style={styles.answer}>{i18n.t('jawapan_kesukaan')}</Text>
        </View>

        <View style={styles.faqItem}>
          <Text style={styles.question}>{i18n.t('masalah_audio')}</Text>
          <Text style={styles.answer}>{i18n.t('jawapan_audio')}</Text>
        </View>

        <TouchableOpacity style={styles.button} onPress={() => router.push('/submitQuestion')}>
          <Ionicons name="help-circle-outline" size={24} color="#fff" style={styles.icon} />
          <Text style={styles.buttonText}>{i18n.t('hantar_soalan')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
container: {
      flex: 1,
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
      paddingTop: 90,
      paddingHorizontal: 24,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'absolute',
      top: 60,
      left: 0,
      right: 0,
      paddingHorizontal: 24,
      zIndex: 10,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#921A40',
    },
    content: {
      marginTop: 10,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 16,
      color: isDark ? '#fff' : '#333',
    },
    faqItem: {
      marginBottom: 20,
      backgroundColor: isDark ? '#1E1E1E' : '#fff',
      padding: 16,
      borderRadius: 12,
      elevation: 1,
    },
    question: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 8,
      color: '#921A40',
    },
    answer: {
      fontSize: 15,
      color: isDark ? '#ccc' : '#333',
    },
    button: {
      flexDirection: 'row',
      backgroundColor: '#921A40',
      paddingVertical: 14,
      paddingHorizontal: 24,
      borderRadius: 10,
      alignItems: 'center',
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
      marginBottom: 30,
    },
    icon: {
      marginRight: 10,
    },
    buttonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
  });
