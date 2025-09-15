import { View, Text, ScrollView, TouchableOpacity, StyleSheet, BackHandler } from 'react-native';
import { Ionicons, FontAwesome  } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useContext, useEffect } from 'react';
import { ThemeContext } from '../../components/ui/ThemeContext';
import i18n from '../../components/localization/i18n';

export default function FavouriteTutorial() {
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

  const tutorialSteps = [
    {
      icon: 'star-o', // FontAwesome
      iconType: 'FontAwesome',
      text: i18n.t('1_pilih_perkataan_untuk_disimpan'),
    },
    {
      icon: 'star', // FontAwesome
      iconType: 'FontAwesome',
      text: i18n.t('2_tap_icon_bintang_untuk_tambah'),
    },
    {
      icon: 'heart', // Ionicons
      iconType: 'Ionicons',
      text: i18n.t('3_pergi_ke_tab_favorit'),
    },
    {
      icon: 'information-circle',
      iconType: 'Ionicons',
      text: i18n.t('4_tap_icon_info_untuk_lihat_butiran'),
    },
    {
      icon: 'volume-high',
      iconType: 'Ionicons',
      text: i18n.t('5_tap_icon_speaker_untuk_dengar_sebutan'),
    },
    {
      icon: 'trash',
      iconType: 'Ionicons',
      text: i18n.t('6_tap_icon_trash_untuk_padam'),
    },
  ];


  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/tutorial')}>
        <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
      </TouchableOpacity>

      <Text style={styles.title}>
        {i18n.t('kesukaan')} - {i18n.t('tutorial')}
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {tutorialSteps.map((step, index) => (
          <View key={index} style={styles.wordContainer}>
            {step.iconType === 'FontAwesome' ? (
              <FontAwesome name={step.icon as any} size={24} color={isDark ? '#fff' : '#921A40'} style={styles.icon} />
            ) : (
              <Ionicons name={step.icon as any} size={24} color={isDark ? '#fff' : '#921A40'} style={styles.icon} />
            )}
            <Text style={styles.wordText}>{step.text}</Text>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#921A40' }]}
          onPress={() => router.push('/favorite')}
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
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
      paddingTop: 90,
      paddingHorizontal: 24,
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
      color: isDark ? '#FFF' : '#921A40',
      marginBottom: 12,
    },
    wordContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#2A2A2A' : '#FFCFCF',
      borderRadius: 10,
      padding: 12,
      marginBottom: 10,
    },
    icon: {
      marginRight: 12,
    },
    wordText: {
      fontSize: 16,
      color: isDark ? '#EEE' : '#333',
      flex: 1,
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
