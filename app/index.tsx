import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Easing,
  Image,
  Text,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeAuth, getReactNativePersistence, onAuthStateChanged, getAuth } from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import { ThemeContext } from '../components/ui/ThemeContext';
import * as Sentry from 'sentry-expo';
import { activateKeepAwakeAsync } from 'expo-keep-awake';
import { auth } from '../firebaseConfig';

export default function AppStart() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDarkMode = theme === 'dark';
  const styles = getStyles(isDarkMode);
  const [progress] = useState(new Animated.Value(0));
  const [status, setStatus] = useState<'loading' | 'authenticated' | 'unauthenticated' | 'error'>('loading');
  const [networkStatus, setNetworkStatus] = useState<'online' | 'offline' | 'checking'>('checking');

  // Enhanced navigation handler with state management
  const handleNavigation = async () => {
    try {
      const user = await new Promise((resolve, reject) => {
        const unsubscribe = onAuthStateChanged(auth, 
          (user) => {
            unsubscribe();
            resolve(user);
          },
          (error) => {
            unsubscribe();
            reject(error);
          }
        );
      });

      if (user) {
        setStatus('authenticated');
        router.replace('/pilihan');
      } else {
        setStatus('unauthenticated');
        router.replace('/choice');
      }
    } catch (error) {
      console.error('Auth state check failed:', error);
      Sentry.Native.captureException(error);
      setStatus('error');
      router.replace('/choice');
    }
  };

  // Comprehensive network check
  const checkNetworkStatus = async () => {
    try {
      setNetworkStatus('checking');
      const netState = await NetInfo.fetch();
      const isConnected = netState.isConnected && netState.isInternetReachable;
      
      setNetworkStatus(isConnected ? 'online' : 'offline');
      
      // Adjust animation speed based on network quality
      const speed = isConnected ? Math.min(netState.details?.downlink || 1, 10) : 0.5;
      const duration = 3000 / speed;

      Animated.timing(progress, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start(handleNavigation);

    } catch (error) {
      console.error('Network check failed:', error);
      Sentry.Native.captureException(error);
      setNetworkStatus('offline');
      // Proceed with default duration
      Animated.timing(progress, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start(handleNavigation);
    }
  };

  // Initialize app with all required checks
  const initializeAppAsync = async () => {
    try {
      await activateKeepAwakeAsync();
      await checkNetworkStatus();
      
      // Optional: Verify AsyncStorage is working
      await AsyncStorage.setItem('__healthcheck__', 'ok');
      await AsyncStorage.removeItem('__healthcheck__');
      
    } catch (error) {
      console.error('Initialization error:', error);
      Sentry.Native.captureException(error);
      setStatus('error');
      router.replace('/choice');
    }
  };

  useEffect(() => {
    initializeAppAsync();
  }, []);

  const widthInterpolated = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  if (status === 'error') {
    return (
      <View style={styles.container}>
        <Image source={require('@/assets/images/kl-logo05.png')} style={styles.logo} />
        <Text style={styles.errorText}>Initialization Error</Text>
        <Text style={styles.errorSubtext}>
          {networkStatus === 'offline' 
            ? 'No internet connection. Trying offline mode...' 
            : 'Please restart the app'}
        </Text>
        <ActivityIndicator size="large" color="#921A40" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image 
        source={require('@/assets/images/kl-logo05.png')} 
        style={styles.logo} 
      />
      <Text style={styles.text}>
        {networkStatus === 'checking' 
          ? 'Checking network...' 
          : networkStatus === 'offline'
            ? 'Using offline mode...'
            : 'Preparing your experience...'}
      </Text>
      <View style={styles.barBackground}>
        <Animated.View style={[styles.barForeground, { width: widthInterpolated }]} />
      </View>
    </View>
  );
}

const getStyles = (isDarkMode: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDarkMode ? '#121212' : '#F5F5F5',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
    },
    barBackground: {
      width: '100%',
      height: 10,
      backgroundColor: isDarkMode ? '#333' : '#E0E0E0',
      borderRadius: 5,
      overflow: 'hidden',
    },
    barForeground: {
      height: 10,
      backgroundColor: '#921A40',
      borderRadius: 5,
    },
    text: {
      fontSize: 18,
      color: isDarkMode ? '#EEE' : '#555',
      marginBottom: 20,
      textAlign: 'center',
    },
    logo: {
      width: 120,
      height: 120,
      resizeMode: 'contain',
      marginBottom: 20,
    },
    errorText: {
      fontSize: 20,
      color: '#921A40',
      fontWeight: 'bold',
      marginBottom: 10,
    },
    errorSubtext: {
      fontSize: 16,
      color: isDarkMode ? '#CCC' : '#666',
      marginBottom: 20,
      textAlign: 'center',
    },
  });