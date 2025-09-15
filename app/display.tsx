import React, { useContext, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, BackHandler } from 'react-native';
import { ThemeContext } from '../components/ui/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import i18n from '../components/localization/i18n';

export default function DisplayScreen() {
  const router = useRouter();

  useEffect(() => {
    const backAction = () => {
    router.push('/pilihan'); // Use replace to prevent going back further
    return true; // Prevent default back behavior
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

  const { mode, setMode, theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';

  const styles = getStyles(isDark); 

  const Option = ({ label, value }: { label: string; value: 'light' | 'dark' | 'system' }) => (
    <TouchableOpacity
      style={[styles.option, mode === value && styles.selectedOption]}
      onPress={() => setMode(value)}
    >
      <Text style={styles.optionText}>{label}</Text>
      {mode === value && <Ionicons name="checkmark" size={20} color={isDark ? '#fff' : '#921A40'} />}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.push('/pilihan')}>
          <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{i18n.t('paparan')}</Text>
        <View style={{ width: 24 }} />
      </View>
      <View style={styles.optionContainer}>
        <Option label={i18n.t('terang')} value="light" />
        <Option label={i18n.t('gelap')} value="dark" />
        <Option label={i18n.t('ikut_sistem')} value="system" />
      </View>
    </View>
  );
};

// ✅ Dynamic styles generator based on theme
const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 24,
      backgroundColor: isDark ? '#121212' : '#fff',
      paddingTop: 90,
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
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
      marginVertical: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: isDark ? '#555' : '#ccc',
      backgroundColor: isDark ? '#1e1e1e' : '#fff',
    },
    selectedOption: {
      borderColor: '#921A40',
      backgroundColor: isDark ? '#2c2c2c' : '#f9ecef',
    },
    optionContainer: {
      paddingTop: 20,
    },
    optionText: {
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
    },
  });
