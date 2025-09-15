import React, { useContext, useState, useEffect } from 'react';
// import * as Device from 'expo-device';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Keyboard,
  TouchableWithoutFeedback,
  BackHandler,
  Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ThemeContext } from '../components/ui/ThemeContext';
import i18n from '../components/localization/i18n';
import * as Notifications from 'expo-notifications';


export default function NotificationScreen() {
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


  useEffect(() => {
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }
  }, []);

  useEffect(() => {
    const prepareNotifications = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to receive notifications was denied');
        return;
      }

      // Android channel setup
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.DEFAULT,
        });
      }
    };

    prepareNotifications();
  }, []);



  // const registerForPushNotificationsAsync = async () => {
  //   if (Device.isDevice) {
  //     const { status: existingStatus } = await Notifications.getPermissionsAsync();
  //     let finalStatus = existingStatus;
      
  //     if (existingStatus !== 'granted') {
  //       const { status } = await Notifications.requestPermissionsAsync();
  //       finalStatus = status;
  //     }

  //     if (finalStatus !== 'granted') {
  //       alert('Failed to get push token for push notification!');
  //       return;
  //     }

  //     // Optional: get token if you want to use with backend
  //     const tokenData = await Notifications.getExpoPushTokenAsync();
  //     console.log('Push token:', tokenData.data);
  //   } else {
  //     alert('Must use physical device for Push Notifications');
  //   }

  //   if (Platform.OS === 'android') {
  //     Notifications.setNotificationChannelAsync('default', {
  //       name: 'default',
  //       importance: Notifications.AndroidImportance.DEFAULT,
  //       vibrationPattern: [0, 250, 250, 250],
  //       lightColor: '#FF231F7C',
  //     });
  //   }
  // };

  // const handleAppNotificationToggle = async (value: boolean) => {
  //   setAppNotifications(value);

  //   if (value) {
  //     await registerForPushNotificationsAsync();

  //     await Notifications.scheduleNotificationAsync({
  //       content: {
  //         title: 'KelantanLingo!',
  //         body: 'Welcome to KelantanLingo!',
  //         sound: true,
  //       },
  //       trigger: null, // immediate
  //     });
  //   }
  // };

  const handleAppNotificationToggle = async (value: boolean) => {
    setAppNotifications(value);

    if (value) {
      // Show a local notification
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'KelantanLingo!',
          body: 'Welcome to KelantanLingo!',
          sound: true,
        },
        trigger: null, // Show immediately
      });

    }
  };

  const [appNotifications, setAppNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
              <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.push('/pilihan')}>
          <Ionicons name="arrow-back" size={24} color="#921A40" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{i18n.t('notification')}</Text>
        <View style={{ width: 24 }} /> 
      </View>

        <View style={styles.section}>
          <View style={styles.settingItem}>
            <Text style={styles.settingText}>{i18n.t('notifikasi_aplikasi')}</Text>
            <Switch
              value={appNotifications}
              onValueChange={setAppNotifications}
              trackColor={{ false: '#ccc', true: '#921A40' }}
              thumbColor={appNotifications ? '#fff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingText}>{i18n.t('notifikasi_emel')}</Text>
            <Switch
              value={appNotifications}
              onValueChange={handleAppNotificationToggle}
              trackColor={{ false: '#ccc', true: '#921A40' }}
              thumbColor={appNotifications ? '#fff' : '#f4f3f4'}
            />

          </View>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  backArrow: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 10,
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
   container: {
      flex: 1,
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
      paddingTop: 90,
      paddingHorizontal: 24,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      color: isDark ? '#fff' : '#921A40',
    },
    settingText: {
      fontSize: 16,
      color: isDark ? '#FFF' : '#333',
    },
  section: {
    marginTop: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    backgroundColor: isDark ? '#1E1E1E' : '#FFF',

  },
});
