import { useState, useContext, useEffect, useRef   } from 'react';
import axios from 'axios';
import { StyleSheet, TextInput, TouchableOpacity, Text, View, Image, Linking, Alert, BackHandler, KeyboardAvoidingView, Platform  } from 'react-native';
import { Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Ionicons, FontAwesome  } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AnimatedButtonRed from '../components/ui/AnimatedButtonRed';
import AnimatedSocialButton from '../components/ui/AnimatedSocialButton';
import Toast from 'react-native-toast-message';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import { useRouter  } from 'expo-router';
import { getAuth, signInWithEmailAndPassword, signInWithCredential, GoogleAuthProvider, FacebookAuthProvider  } from 'firebase/auth';
import { getFirestore, collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
// import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
// import * as Facebook from 'expo-facebook';
import { auth, db } from '../firebaseConfig';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {

  // const [request, response, promptAsync] = Google.useAuthRequest({
  //   clientId: '673804671603-q5movbp0qbpt8ma25ur5nrr6snis20mt.apps.googleusercontent.com',
  //   androidClientId: '673804671603-2e30p0eqqgdh0egsbjspcrcqhr9vdlmc.apps.googleusercontent.com',
  // });

  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  const db = getFirestore();
  const auth = getAuth();
  const passwordRef = useRef<TextInput>(null);


  useEffect(() => {
    const backAction  = () => {
      router.push('/choice'); // replace instead of push to avoid stacking
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();

    
  }, []);

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return; // Prevent multiple presses
    setLoading(true); // Start loading

    try {
      let loginEmail = identifier.trim();
      const isEmail = loginEmail.includes('@');

      // Input validation before attempting login
      if (!identifier.trim()) {
        Toast.show({
          type: 'error',
          text1: i18n.t('login_failed'),
          text2: i18n.t('email_username_required'), // Add this to your i18n
          position: 'top',
          visibilityTime: 1500,
        });
        return;
      }

      if (!password.trim()) {
        Toast.show({
          type: 'error',
          text1: i18n.t('login_failed'),
          text2: i18n.t('password_required'), // Add this to your i18n
          position: 'top',
          visibilityTime: 1500,
        });
        return;
      }

      if (!isEmail) {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('username', '==', loginEmail));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          Toast.show({
            type: 'error',
            text1: i18n.t('login_failed'),
            text2: i18n.t('username_not_found'), // More specific than user_not_found
            position: 'top',
            visibilityTime: 1500,
          });
          return;
        }

        const userDoc = querySnapshot.docs[0];
        loginEmail = userDoc.data().email;
      }

      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, password);
      const firebaseUser = userCredential.user;

      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      const userData = userDoc.exists() ? userDoc.data() : {};

      const userObject = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        name:
          firebaseUser.displayName ||
          `${userData.first_name || ''} ${userData.last_name || ''}`.trim() ||
          loginEmail.split('@')[0],
        username: userData.username || '',
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
      };

      await AsyncStorage.setItem('user', JSON.stringify(userObject));

      Toast.show({
        type: 'success',
        text1: i18n.t('login_success'),
        text2: i18n.t('welcome_user', { name: userObject.name }),
        position: 'top',
        visibilityTime: 1500,
      });

      setIdentifier('');
      setPassword('');

      await AsyncStorage.setItem('user', JSON.stringify(userObject));
      await AsyncStorage.setItem('isLoggedIn', 'true');
      await AsyncStorage.setItem('isFirstTime', 'false');

      router.push('/pilihan');

    } catch (error: any) {
      console.log('Login error:', error);
      let errorMessage = i18n.t('try_again');

      // Enhanced error handling with more specific messages
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = isEmail ? 
            i18n.t('email_not_registered') : // "This email is not registered"
            i18n.t('username_not_found');    // "Username not found"
          break;
        
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          errorMessage = i18n.t('incorrect_password'); // "Incorrect password"
          break;
        
        case 'auth/invalid-email':
          errorMessage = i18n.t('invalid_email_format'); // "Invalid email format"
          break;
        
        case 'auth/user-disabled':
          errorMessage = i18n.t('account_disabled'); // "Your account has been disabled"
          break;
        
        case 'auth/too-many-requests':
          errorMessage = i18n.t('too_many_attempts'); // "Too many failed attempts. Please try again later"
          break;
        
        case 'auth/network-request-failed':
          errorMessage = i18n.t('network_error'); // "Network error. Please check your connection"
          break;
        
        case 'auth/weak-password':
          errorMessage = i18n.t('weak_password'); // "Password is too weak"
          break;
        
        case 'auth/email-already-in-use':
          errorMessage = i18n.t('email_in_use'); // "Email is already registered"
          break;
        
        default:
          // For any other errors, provide a generic message
          errorMessage = i18n.t('login_error_generic'); // "Login failed. Please try again"
          console.log('Unhandled auth error:', error.code, error.message);
          break;
      }

      Toast.show({
        type: 'error',
        text1: i18n.t('login_failed'),
        text2: errorMessage,
        position: 'top',
        visibilityTime: 2000, // Slightly longer for error messages
      });
    } finally {
      setLoading(false); // Always stop loading
    }
  };

  // useEffect(() => {
  //   if (response?.type === 'success') {
  //     const { id_token } = response.authentication!;
  //     const credential = GoogleAuthProvider.credential(id_token);
  //     signInWithCredential(auth, credential)
  //       .then((result) => {
  //         // Success
  //         const user = result.user;
  //         Toast.show({
  //           type: 'success',
  //           text1: i18n.t('login_success'),
  //           text2: i18n.t('welcome_user', { name: user.displayName }),
  //         });
  //       })
  //       .catch((error) => {
  //         console.error(error);
  //         Toast.show({
  //           type: 'error',
  //           text1: i18n.t('login_failed'),
  //           text2: error.message,
  //         });
  //       });
  //   }
  // }, [response]);

  // const handleGoogleLogin = () => {
  //   promptAsync({ useProxy: true });
  // };


  // const handleFacebookLogin = async () => {
  //   try {
  //     await Facebook.initializeAsync({
  //       appId: '682417961269961',
  //     });

  //     const result = await Facebook.logInWithReadPermissionsAsync({
  //       permissions: ['public_profile', 'email'],
  //     });

  //     if (result.type === 'success') {
  //       // Create Firebase credential with Facebook access token
  //       const credential = FacebookAuthProvider.credential(result.token);
  //       const userCredential = await signInWithCredential(auth, credential);

  //       // Optional: Save to AsyncStorage, fetch more user info, etc.
  //       const user = userCredential.user;
  //       Toast.show({
  //         type: 'success',
  //         text1: i18n.t('login_success'),
  //         text2: i18n.t('welcome_user'),
  //       });
  //     } else {
  //       Toast.show({
  //         type: 'info',
  //         text1: i18n.t('login_cancelled'),
  //         text2: i18n.t('user_cancelled'),
  //       });
  //     }
  //   } catch (error: any) {
  //     console.error('Facebook login error:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: i18n.t('login_failed'),
  //       text2: error.message || i18n.t('try_again'),
  //     });
  //   }
  // };

  const handleFacebookLogin = async () => {
      Toast.show({
        type: 'info',
        text1: i18n.t('login_failed'),
        text2: i18n.t('try_again'),
      });
  };

    const handleGoogleLogin = async () => {
      Toast.show({
        type: 'info',
        text1: i18n.t('login_failed'),
        text2: i18n.t('try_again'),
      });
  };

  return (
    <KeyboardAwareScrollView  
        extraScrollHeight={100} // (when scroll)to have extra height between keyboard and text input 
        enableOnAndroid={true}
        extraHeight={80} // make some height so the keyboard wont cover other component
        contentContainerStyle={{flexGrow: 1}} // make the scrollView full screen 
    > 
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={styles.container}>
          <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/choice')}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <Image
            source={require('@/assets/images/kancil06.png')}
            style={styles.centerTop}
            resizeMode="contain"
          />

          <View style={styles.inputAreaContainer}>
            <Image
              source={require('@/assets/images/kancil07.png')}
              style={styles.centerBottom}
              resizeMode="contain"
            />
            <View style={styles.inputArea}>
              <Text style={styles.title}>{i18n.t('log_masuk')}</Text>

              <TextInput
                placeholder={i18n.t('email_username')}
                placeholderTextColor="#888"
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
                editable={!loading}
                style={[styles.input, loading && { opacity: 0.5 }]}
                returnKeyType="next" 
                onSubmitEditing={() => passwordRef.current?.focus()}  
              />

              <View style={styles.passwordContainer}>
                <TextInput
                  ref={passwordRef}
                  placeholder={i18n.t('password')}
                  placeholderTextColor="#888"
                  secureTextEntry={!showPassword}
                  style={[styles.passwordInput, loading && { opacity: 0.5 }]}
                  value={password}
                  onChangeText={setPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin} // Trigger login when Enter is pressed
                  editable={!loading}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#666" />
                </TouchableOpacity>
              </View>

              <AnimatedButtonRed text={i18n.t('sahkan')} onPress={handleLogin} loading={loading}/>

              <View style={styles.forgotPasswordContainer}>
                <TouchableOpacity onPress={() => router.push('/forgot-pw')}>
                  <Text style={styles.forgotPasswordText}>{i18n.t('forgot_password')}</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.orContainer}>
                <View style={styles.line} />
                  <Text style={styles.orText}>{i18n.t('atau')}</Text>
                <View style={styles.line} />
              </View>

              <View style={styles.socialRow}>
                <AnimatedSocialButton
                  text="Google"
                  onPress={handleGoogleLogin}
                  icon={require('@/assets/images/google-icon.png')}
                  textStyle={{ color: '#4677D9' }} // Optional override
                />

                <AnimatedSocialButton
                  text="Facebook"
                  onPress={handleFacebookLogin}
                  icon={require('@/assets/images//facebook-icon.png')}
                  textStyle={{ color: '#1950C0' }} // Optional override
                />

              </View> 

              <View style={styles.agreementContainer}>
                <Text style={styles.agreementText}>
                  {i18n.t('terma1')}{' '}
                  <Text style={styles.link} onPress={() => Linking.openURL('https://kelantanlingo.netlify.app/')}>
                    {i18n.t('terma2')}
                  </Text>{' '}
                  {i18n.t('terma3')}{' '}
                  <Text style={styles.link} onPress={() => Linking.openURL('https://kelantanlingo.netlify.app/')}>
                    {i18n.t('terma4')}
                  </Text>
                </Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAwareScrollView>
  );
}


const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    backArrow: {
      position: 'absolute',
      top: 60,
      left: 20,
      zIndex: 10,
    },
    container: {
      flex: 1,
      backgroundColor: '#921A40',
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingTop: 46,
    },
    centerTop: {
      width: 120,
      height: 120,
      marginBottom: 16,
    },
    centerBottom: {
      width: 120,
      height: 120,
      justifyContent: 'flex-start',
      marginTop: -55,
    },
    inputAreaContainer: {
      flex: 1, // Takes remaining space
      width: '100%', // Full width (replaces left: 0, right: 0)
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      alignItems: 'center',
      paddingBottom: 32,
      minHeight: 400,
      marginTop: -32, // Adjust this to control spacing from top content
      marginBottom: -24, 
    },
    inputArea: {
      flex: 1, // Takes remaining space in container
      width: '100%', // Full width (replaces left: 0, right: 0)
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      padding: 24,
      paddingTop: -10, // Move the top spacing to paddingTop
      alignItems: 'center',
      paddingBottom: 50,
    },
    passwordContainer: {
      width: '90%',
      position: 'relative',
      marginBottom: 16,
    },
    passwordInput: {
      width: '100%',
      padding: 14,
      paddingRight: 44, // leave space for the eye icon
      borderWidth: 1,
      borderColor: isDark ? '#666' : '#AFAFAF',
      borderRadius: 22,
      backgroundColor: isDark ? '#333' : '#E2E2E2',
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
    },
    eyeIcon: {
      position: 'absolute',
      right: 16,
      top: '45%',
      transform: [{ translateY: -10 }],
      padding: 4,
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      marginBottom: 32,
      color: isDark ? '#fff' : '#921A40',
    },
    input: {
      width: '90%',
      padding: 14,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: isDark ? '#666' : '#AFAFAF',
      borderRadius: 20,
      backgroundColor: isDark ? '#333' : '#E2E2E2',
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
    },

    forgotPasswordContainer: {
      alignSelf: 'flex-end', // Aligns to right side
      marginTop: 10,          // Small gap from password input
      marginRight: 24,        // Adjust as needed
      marginBottom: -20,      // Space before next element
    },

    forgotPasswordText: {
      color: isDark ? '#ff5c8a' : '#921A40',
      fontSize: 12,
      fontWeight: '600',
    },

    orContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginVertical: 16,
      paddingHorizontal: 24,
      marginTop: 24,
    },
    line: {
      flex: 1,
      height: 1.5,
      backgroundColor: isDark ? '#555' : '#ccc',
    },
    orText: {
      marginHorizontal: 12,
      fontSize: 14,
      fontWeight: 'bold',
      color: isDark ? '#aaa' : '#666',
    },
    socialRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 10,
      paddingHorizontal: 14,
    },
    agreementText: {
      textAlign: 'center',
      fontSize: 12,
      color: isDark ? '#aaa' : '#666',
      paddingHorizontal: 20,
    },
    agreementContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 16,
      marginTop: 20,
    },
    link: {
      textDecorationLine: 'underline',
      color: isDark ? '#ff5c8a' : '#921A40',
      fontWeight: '600',
    },
  });