import { useContext, useEffect } from 'react';
import { Image, StyleSheet, View, Text  } from 'react-native';
import { Keyboard, TouchableWithoutFeedback } from 'react-native';
import { useRouter } from 'expo-router';
import AnimatedButtonRed from '../components/ui/AnimatedButtonRed';
import AnimatedButtonWhite from '../components/ui/AnimatedButtonWhite';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/firebaseConfig';


export default function ChoiceScreen() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  const handleLoginPress = () => {
    setTimeout(() => {
      router.push('/login');
    }, 50);
  };

  const handleSignupPress = () => {
    setTimeout(() => {
      router.push('/signup');
    }, 50);
  };

  useEffect(() => {
    const checkLogout = async () => {
      const loggedOut = await AsyncStorage.getItem('loggedOut');
      if (loggedOut === 'true') {
        await AsyncStorage.removeItem('loggedOut');
        // Ensure no auto-login happens
        return;
      }
      
      // Normal auth state check
      onAuthStateChanged(auth, (user) => {
        if (user) {
          router.replace('/pilihan');
        }
      });
    };

    checkLogout();
  }, []);


  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <View style={{ flexGrow: 1, alignItems: 'center',}}>

          {/* Centered KL logo */}
          <Image
            source={require('@/assets/images/kl-logo05.png')}
            style={styles.centerLogo}
            resizeMode="contain"
          />

          {/* Title and Subtitle */}
          <Text style={styles.title}>KelantanLingo</Text>
          <Text style={styles.subtitle}>Speak For The Heritage</Text>
        </View>

        {/* Buttons */}
        <AnimatedButtonRed text={i18n.t('get_started')} onPress={handleSignupPress} />
        <AnimatedButtonWhite text={i18n.t('i_already_have_an_account')}  onPress={handleLoginPress} />

      </View>
    </TouchableWithoutFeedback>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingTop: 46,
      paddingBottom: 80,
      padding: 24,
      paddingHorizontal: 24,
    },
    centerLogo: {
      width: 200,
      height: 200,
      marginBottom: 16,
      marginTop: 120,
    },
    title: {
      fontSize: 32,
      fontWeight: '900',
      marginBottom: 8,
      color: '#921A40', // Keep brand color
    },
    subtitle: {
      fontSize: 18,
      marginBottom: 20,
      color: isDark ? '#AAAAAA' : '#AFAFAF',
    },
  });