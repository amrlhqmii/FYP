import React, { useContext, useEffect }from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, BackHandler, Linking  } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';


export default function AboutScreen() {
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

  const openWebsite = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          i18n.t('error'),
          i18n.t('cannot_open_link'),
          [{ text: i18n.t('ok') }]
        );
      }
    } catch (error) {
      console.error('Error opening website:', error);
      Alert.alert(
        i18n.t('error'),
        i18n.t('failed_to_open_link'),
        [{ text: i18n.t('ok') }]
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.push('/pilihan')}>
          <Ionicons name="arrow-back" size={24} color="#921A40" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{i18n.t('tentang')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}  showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>KelantanLingo</Text>
        <Text style={styles.description}>{i18n.t('deskripsi_aplikasi')}</Text>

        <Text style={styles.sectionTitle}>{i18n.t('tujuan')}</Text>
        <Text style={styles.description}>{i18n.t('deskripsi_tujuan')}</Text>

        <Text style={styles.sectionTitle}>{i18n.t('versi')}</Text>
        <Text style={styles.description}>1.0.2</Text>

        <Text style={styles.sectionTitle}>{i18n.t('dibangunkan_oleh')}</Text>
        <Text style={styles.description}>KelantanLingo Development Team</Text>

        <Text style={styles.sectionTitle}>{i18n.t('hakcipta')}</Text>
        <Text style={styles.description}>{i18n.t('deskripsi_hakcipta')}</Text>

        <TouchableOpacity 
          style={styles.websiteCard} 
          onPress={() => openWebsite('https://kelantanlingo.netlify.app/')}
        >
          <View style={styles.websiteCardContent}>
            <MaterialIcons name="language" size={24} color={isDark ? '#921A40' : '#fff'} />
            <View style={styles.websiteTextContainer}>
              <Text style={styles.websiteTitle}>{i18n.t('kunjungi_website') || 'Visit Website'}</Text>
              <Text style={styles.websiteUrl}>www.kelantanlingo.com</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={isDark ? '#921A40' : '#fff'} />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'flex-start',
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
    linkText: {
      fontSize: 16,
      color: '#921A40',
      textDecorationLine: 'underline',
      marginBottom: 16,
    },

    websiteCard: {
      backgroundColor: isDark ? '#1E1E1E' : '#921A40',
      borderRadius: 12,
      padding: 16,
      marginTop: 20,
    },
    websiteCardContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    websiteTextContainer: {
      flex: 1,
      marginLeft: 12,
    },
    websiteTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: isDark ? '#fff' : '#fff',
      marginBottom: 2,
    },
    websiteUrl: {
      fontSize: 14,
      color: isDark ? '#921A40' : '#fff',
    },
  });