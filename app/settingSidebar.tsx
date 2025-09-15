import React, { useContext, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Pressable,
  Image,
  BackHandler,
} from 'react-native';
import { Ionicons, Feather, MaterialIcons } from '@expo/vector-icons';
import { ExternalPathString, RelativePathString, UnknownInputParams, useRouter } from 'expo-router';
import { ThemeContext } from '../components/ui/ThemeContext';
import i18n from '../components/localization/i18n';

const { width } = Dimensions.get('window');

export default function SettingSidebar({ visible, onClose }) {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';

  // Smooth slide-in animation for sidebar
  const translateX = useRef(new Animated.Value(width)).current;
  // Smooth fade-in animation for overlay backdrop
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  // Track whether user clicked a menu item to prevent accidental back navigation
  const navigatedByClick = useRef(false);

  useEffect(() => {
    // Run animations when visibility changes
    if (visible) {
      // Fade in overlay and slide in sidebar
      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Fade out overlay and slide out sidebar
      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: width,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  // Handle hardware back button
  useEffect(() => {
    if (!visible) return;

    const onBackPress = () => {
      if (!navigatedByClick.current) {
        onClose?.();
        return true;
      }
      navigatedByClick.current = false;
      return false;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [visible]);

  if (!visible) return null;

  const items = [
    { key: 'profile', route: '/profil', icon: <Ionicons name="person-outline" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'language', route: '/bahasa', icon: <Ionicons name="language-outline" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'paparan', route: '/display', icon: <Ionicons name="tablet-portrait-outline" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'notification', route: '/notification', icon: <Ionicons name="notifications-outline" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'help_support', route: '/help', icon: <Feather name="help-circle" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'about', route: '/about', icon: <Ionicons name="information-circle-outline" size={22} color={isDark ? '#FDECEF' : '#921A40'} /> },
    { key: 'privacy_security', route: '/privacy', icon: <MaterialIcons name="security" size={20} color={isDark ? '#FDECEF' : '#921A40'} /> },
  ];

  const handleItemPress = (route: string | { pathname: RelativePathString; params?: UnknownInputParams; } | { pathname: ExternalPathString; params?: UnknownInputParams; } | { pathname: `/about`; params?: UnknownInputParams; } | { pathname: `/activity`; params?: UnknownInputParams; } | { pathname: `/bahasa`; params?: UnknownInputParams; } | { pathname: `/choice`; params?: UnknownInputParams; } | { pathname: `/display`; params?: UnknownInputParams; } | { pathname: `/favorite`; params?: UnknownInputParams; } | { pathname: `/forgot-pw`; params?: UnknownInputParams; } | { pathname: `/getstarted`; params?: UnknownInputParams; } | { pathname: `/glosari`; params?: UnknownInputParams; } | { pathname: `/help`; params?: UnknownInputParams; } | { pathname: `/`; params?: UnknownInputParams; } | { pathname: `/inputAI`; params?: UnknownInputParams; } | { pathname: `/inputDefault`; params?: UnknownInputParams; } | { pathname: `/login`; params?: UnknownInputParams; } | { pathname: `/modal`; params?: UnknownInputParams; } | { pathname: `/notification`; params?: UnknownInputParams; } | { pathname: `/pilihan`; params?: UnknownInputParams; } | { pathname: `/privacy`; params?: UnknownInputParams; } | { pathname: `/profil`; params?: UnknownInputParams; } | { pathname: `/settingSidebar`; params?: UnknownInputParams; } | { pathname: `/signup`; params?: UnknownInputParams; } | { pathname: `/submitQuestion`; params?: UnknownInputParams; } | { pathname: `/translation`; params?: UnknownInputParams; } | { pathname: `/tutorial`; params?: UnknownInputParams; } | { pathname: `/welcome`; params?: UnknownInputParams; } | { pathname: `/_sitemap`; params?: UnknownInputParams; } | { pathname: `/tutorial/activity`; params?: UnknownInputParams; } | { pathname: `/tutorial/favorite`; params?: UnknownInputParams; } | { pathname: `/tutorial/glosari`; params?: UnknownInputParams; } | { pathname: `/tutorial/setting`; params?: UnknownInputParams; } | { pathname: `/tutorial/translation`; params?: UnknownInputParams; } | { pathname: `/+not-found`; params: UnknownInputParams & {}; }) => {
    navigatedByClick.current = true;
    onClose?.();
    setTimeout(() => router.push(route), 100);
  };

  return (
    <Animated.View 
      style={[
        styles.overlay,
        { opacity: overlayOpacity }
      ]}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />
      <Animated.View
        style={[
          styles.sidebar,
          {
            backgroundColor: isDark ? '#121212' : '#F5F5F5',
            transform: [{ translateX }],
          },
        ]}
      >
        <View style={styles.container}>
          <Image
            source={require('@/assets/images/kl-logo05.png')}
            style={styles.centerLogo}
            resizeMode="contain"
          />
          <Text style={[styles.title, { color: isDark ? '#FDECEF' : '#921A40' }]}>
            KelantanLingo
          </Text>

          {items.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.listItem}
              onPress={() => handleItemPress(item.route)}
            >
              <View style={styles.itemRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  <View style={{ marginRight: 10 }}>{item.icon}</View>
                  <Text
                    style={[
                      styles.listItemText,
                      { color: isDark ? '#FDECEF' : '#921A40' },
                    ]}
                  >
                    {i18n.t(item.key)}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={isDark ? '#FDECEF' : '#921A40'}
                    style={{ marginLeft: 'auto' }}
                  />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '115%',
    height: '100%',
    zIndex: 100,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  fullBackdrop: {
    width: '100%',
    height: '100%',
  },
  sidebar: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: '65%',
    height: '100%',
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },
  container: {
    marginTop: 40,
  },
  centerLogo: {
    alignSelf: 'center',
    width: 100,
    height: 100,
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 16,
  },
  listItem: {
    paddingVertical: 14,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listItemText: {
    fontSize: 20,
    fontWeight: '600',
  },
});