import { Image, StyleSheet, View, Text, TouchableOpacity, ScrollView, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect  } from 'expo-router';
import { useState, useContext, useCallback  } from 'react';
import { ThemeContext } from '../components/ui/ThemeContext';
import i18n from '../components/localization/i18n';
import SettingSidebar from './settingSidebar';
import { BackHandler } from 'react-native';

export default function PilihanScreen() {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';

  const styles = getStyles(isDark);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => true; // disable back

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => subscription.remove(); // ✅ Proper cleanup
    }, [])
  );

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{i18n.t('menu')}</Text>
          <TouchableOpacity style={styles.settingsButton} onPress={() => setSidebarVisible(true)}>
            <Ionicons name="menu" size={28} color={isDark ? '#fff' : '#921A40'} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.menuContainer}>

            <TouchableOpacity style={styles.menuSquare} onPress={() => router.push('/translation')}>
              <Ionicons name="language" size={30} color="#F5F5F5" />
              <Text style={styles.menuSquareText}>{i18n.t('terjemahan')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuSquare} onPress={() => router.push('/glosari')}>
              <Ionicons name="book" size={30} color="#F5F5F5" />
              <Text style={styles.menuSquareText}>{i18n.t('glosari_kata')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuSquare} onPress={() => router.push('/favorite')}>
              <Ionicons name="heart" size={30} color="#F5F5F5" />
              <Text style={styles.menuSquareText}>{i18n.t('kesukaan')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuSquare} onPress={() => router.push('/activity')}>
              <Ionicons name="timer" size={30} color="#F5F5F5" />
              <Text style={styles.menuSquareText}>{i18n.t('aktiviti')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.tipsCard} onPress={() => router.push('/tutorial')}>
              <View style={styles.tipsContent}>
                <Ionicons name="school-outline" size={32} color={isDark ? '#fff' : '#333'} />
                <View style={{ marginLeft: 12 }}>
                  <Text style={styles.tipsTitle}>{i18n.t('tips_title')}</Text>
                  <Text style={styles.tipsSubtitle}>{i18n.t('tips_desc')}</Text>
                </View>
              </View>
            </TouchableOpacity>

          </View>
        </ScrollView>

        {sidebarVisible && (
          <SettingSidebar visible={sidebarVisible} onClose={() => setSidebarVisible(false)} />
        )}
      </View>
    </TouchableWithoutFeedback>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#121212' : '#F5F5F5',
    paddingTop: 50,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 150,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: isDark ? '#fff' : '#921A40',
  },
  settingsButton: {
    padding: 8,
  },
  scrollContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  menuContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 8,
  },
  menuSquare: {
    width: '47%',
    aspectRatio: 1,
    backgroundColor: '#921A40',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  menuSquareText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#FDECEF',
    textAlign: 'center',
  },
  disabledSquare: {
    backgroundColor: isDark ? '#444' : '#EEE',
  },
  disabledSquareText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#AAA',
    textAlign: 'center',
  },
  noteText: {
    width: '100%',
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  headerRow: {
    top: 40,
    left: 95,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  centerLogo: {
    left: -35,
    width: 200,
    height: 200,
    marginBottom: 16,
    marginTop: 150,
  },
  tipsCard: {
  backgroundColor: isDark ? '#1E1E1E' : '#F0F0F0',
  padding: 16,
  borderRadius: 16,
  marginTop: 16,
  marginBottom: 30,
  shadowColor: '#000',
  shadowOpacity: 0.1,
  shadowRadius: 4,
  elevation: 2,
  width: '100%',
  },
  tipsContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: isDark ? '#fff' : '#000',
  },
  tipsSubtitle: {
    fontSize: 13,
    color: isDark ? '#aaa' : '#555',
    marginTop: 4,
    maxWidth: 220,
  },
});

