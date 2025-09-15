import React, { useContext, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  BackHandler,
} from 'react-native';
import { Ionicons, FontAwesome5, Feather } from '@expo/vector-icons';
import { ThemeContext } from '../../components/ui/ThemeContext';
import i18n from '../../components/localization/i18n';
import { useRouter } from 'expo-router';

export default function GlosariTutorial() {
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

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/tutorial')}>
        <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
      </TouchableOpacity>

      <Text style={styles.title}>
        {i18n.t('glosari_kata')} - {i18n.t('tutorial')}
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Section 1: What is Glosari */}
        <Text style={styles.sectionTitle}>1. {i18n.t('apa_itu_glosari')}</Text>
        <Text style={styles.sectionText}>
          {i18n.t('tutorial_glosari_desc')} {/* Example: "Glosari membolehkan anda mencari maksud sesuatu perkataan dalam dialek Kelantan." */}
        </Text>

        {/* Section 2: Alphabet List */}
        <Text style={styles.sectionTitle}>2. {i18n.t('pilih_abjad')}</Text>
        <Text style={styles.sectionText}>
          {i18n.t('tutorial_pilih_abjad')} {/* Example: "Tekan mana-mana abjad (A-Z) untuk melihat senarai perkataan bermula dengan abjad tersebut." */}
        </Text>
        <Image
          source={
            theme === 'dark'
              ? require('@/assets/images/glosari01.png')  // For dark mode
              : require('@/assets/images/glosari02.png')  // For light mode
          }
          style={styles.image}
        />
        {/* Section 3: Word Actions */}
        <Text style={styles.sectionTitle}>3. {i18n.t('interaksi_perkataan')}</Text>
        <Text style={styles.sectionText}>
          {i18n.t('tutorial_interaksi_perkataan')} {/* Example: "Setiap perkataan boleh dimainkan, disalin atau ditandai sebagai kegemaran." */}
        </Text>

        <View style={styles.iconRow}>
          <View style={styles.iconItem}>
            <Feather name="volume-2" size={20} color="#921A40" />
            <Text style={styles.iconText}>{i18n.t('play_audio')}</Text>
          </View>
          <View style={styles.iconItem}>
            <Ionicons name="information-circle-outline" size={20} color="#921A40" />
            <Text style={styles.iconText}>{i18n.t('information')}</Text>
          </View>
        </View>

        {/* Final CTA */}
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#921A40' }]}
          onPress={() => router.push('/glosari')}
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
      padding: 24,
      paddingTop: 90,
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
      color: isDark ? '#fff' : '#921A40',
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#921A40',
      marginTop: 16,
      marginBottom: 4,
    },
    sectionText: {
      fontSize: 16,
      color: isDark ? '#eee' : '#333',
      marginBottom: 12,
    },
    image: {
      width: '100%',
      height: 160,
      resizeMode: 'contain',
      marginBottom: 16,
      marginTop: 8,
    },
    iconRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginVertical: 16,
    },
    iconItem: {
      alignItems: 'center',
    },
    iconText: {
      fontSize: 12,
      color: isDark ? '#fff' : '#921A40',
      marginTop: 4,
    },
    button: {
      paddingVertical: 14,
      borderRadius: 20,
      width: '90%',
      alignItems: 'center',
      alignSelf: 'center',
      marginTop: 20,
    },
    buttonText: {
      color: '#FFFFFF',
      fontWeight: '900',
      fontSize: 16,
    },
  });
