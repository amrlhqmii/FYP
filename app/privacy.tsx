import React, { useContext, useEffect }from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, BackHandler } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';


export default function PrivacyScreen() {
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
        <Text style={styles.headerTitle}>{i18n.t('privasi_dan_sekuriti')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>{i18n.t('dasar_privasi')}</Text>
        <Text style={styles.description}>{i18n.t('deskripsi_privasi')}</Text>

        <Text style={styles.sectionTitle}>{i18n.t('data_dikumpul')}</Text>
        <Text style={styles.description}>- {i18n.t('nama_pengguna')}</Text>
        <Text style={styles.description}>- {i18n.t('bahasa_pilihan')}</Text>
        <Text style={styles.description}>- {i18n.t('kata_kegemaran')}</Text>
        <Text style={styles.description}>- {i18n.t('aktiviti_penggunaan')}</Text>
        <Text style={styles.description}>- {i18n.t('penterjemahan')}</Text>

        <Text style={styles.sectionTitle}>{i18n.t('keselamatan_data')}</Text>
        <Text style={styles.description}>{i18n.t('deskripsi_keselamatan')}</Text>

        <Text style={styles.sectionTitle}>{i18n.t('akses_kawalan')}</Text>
        <Text style={styles.description}>{i18n.t('deskripsi_akses')}</Text>

        <Text style={styles.sectionTitle}>{i18n.t('perubahan_polis')}</Text>
        <Text style={styles.description}>{i18n.t('deskripsi_perubahan')}</Text>

        <Text style={styles.sectionTitle}>{i18n.t('hubungi_kami')}</Text>
        <Text style={styles.description}>{i18n.t('deskripsi_hubungi')}</Text>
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
      marginTop: 20,
      marginBottom: 8,
      color: isDark ? '#fff' : '#333',
    },
    description: {
      fontSize: 15,
      color: isDark ? '#ccc' : '#555',
      lineHeight: 22,
      marginBottom: 8,
    },
  });