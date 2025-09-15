import { useState, useContext, useEffect  } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Text, View, Image, Linking, Alert, BackHandler  } from 'react-native';
import { Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Ionicons} from '@expo/vector-icons';
import AnimatedButtonRed from '../components/ui/AnimatedButtonRed';
import Toast from 'react-native-toast-message';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import { useRouter  } from 'expo-router';
import { getAuth, sendPasswordResetEmail} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { auth } from '../firebaseConfig'; // update path to match your config

WebBrowser.maybeCompleteAuthSession();

export default function ForgotPasswordScreen() {

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: '673804671603-q5movbp0qbpt8ma25ur5nrr6snis20mt.apps.googleusercontent.com',
    androidClientId: '673804671603-2e30p0eqqgdh0egsbjspcrcqhr9vdlmc.apps.googleusercontent.com',
  });

  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);
  
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [sentEmail, setSentEmail] = useState('');

  const db = getFirestore();
  const auth = getAuth();

  useEffect(() => {
    const backAction  = () => {
      router.push('/login'); // replace instead of push to avoid stacking
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();

    
  }, []);

  const [identifier, setIdentifier] = useState('');

    const handleForgotPassword = async () => {

        const email = identifier.trim();
        await sendPasswordResetEmail(auth, email);
            setSentEmail(email); 
            setShowConfirmation(true); 

        if (!email.includes('@')) {
            Toast.show({
            type: 'error',
            text1: i18n.t('invalid_email'),
            text2: i18n.t('please_enter_valid_email'),
            });
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email);
            Toast.show({
            type: 'success',
            text1: i18n.t('email_sent'),
            text2: i18n.t('reset_instructions_sent'),
            });
            setIdentifier(''); // Optional: clear the field
        } catch (error) {
            console.log('Password reset error:', error);
            let errorMessage = i18n.t('try_again');

            switch (error.code) {
            case 'auth/user-not-found':
                errorMessage = i18n.t('user_not_found');
                break;
            case 'auth/invalid-email':
                errorMessage = i18n.t('invalid_email');
                break;
            }

            Toast.show({
            type: 'error',
            text1: i18n.t('reset_failed'),
            text2: errorMessage,
            });
        }
    };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/login')}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <Image
          source={require('@/assets/images/kancil08.png')}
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
                <Text style={styles.title}>{i18n.t('lupa_kata_laluan')}</Text>

                <TextInput
                placeholder={i18n.t('email')}
                placeholderTextColor="#888"
                style={styles.input}
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
                />

                <View style={styles.agreementContainer}>
                    <Text style={styles.agreementText}>
                        {i18n.t('fp1')}
                    </Text>
                </View>
                
                <AnimatedButtonRed text={i18n.t('seterusnya')} onPress={handleForgotPassword} />

            </View>
        </View>
        {showConfirmation && (
            <View style={styles.popupOverlay}>
                <View style={styles.popupContainer}>
                <Text style={styles.popupTitle}>{i18n.t('check_email')}</Text>
                <Text style={styles.popupText}>
                    {i18n.t('email_sent_to', { email: sentEmail })}
                </Text>
                <Text style={styles.popupSubtext}>
                    {i18n.t('check_spam')}
                </Text>
                <AnimatedButtonRed
                text="OKAY"
                onPress={() => {
                    setShowConfirmation(false);
                    router.push('/login');
                }}
                />
                </View>
            </View>
            )}
      </View>
    </TouchableWithoutFeedback>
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
    container: {
      flex: 1,
      backgroundColor: '#921A40',
      alignItems: 'center',
      justifyContent: 'flex-start',
      padding: 24,
      paddingTop: 46,
      position: 'relative',
    },
    inputAreaContainer: {
      position: 'absolute',
      top: 150,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF',
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      alignItems: 'center',
    },
    inputArea: {
      position: 'absolute',
      top: 70,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF',
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      padding: 24,
      paddingTop: 0,
      alignItems: 'center',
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


    agreementText: {
      alignItems: 'flex-start',
      fontSize: 12,
      color: isDark ? '#aaa' : '#666',
    },
    agreementContainer: {
        width: '90%',               
        alignSelf: 'flex-start',   
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: -8,
        marginBottom: 30,              
        paddingHorizontal: 20,       
    },

popupOverlay: {
  position: 'absolute',
  top: 0,            // Cover entire screen from top
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.6)',  // Dark semi-transparent overlay
  justifyContent: 'flex-end',
  alignItems: 'center',
  zIndex: 99,        // Make sure it's above all other content
},

popupContainer: {
  backgroundColor: isDark ? '#1E1E1E' : '#fff',
  borderRadius: 20,
  width: '100%',
  padding: 24,
  alignItems: 'center',
},

popupTitle: {
  fontSize: 20,
  fontWeight: 'bold',
  color: isDark ? '#fff' : '#921A40',
  marginBottom: 8,
},

popupText: {
  fontSize: 16,
  textAlign: 'center',
  color: isDark ? '#fff' : '#000',
},

popupSubtext: {
  fontSize: 14,
  textAlign: 'center',
  marginTop: 8,
  marginBottom: 20,
  color: isDark ? '#aaa' : '#666',
},

popupButton: {
  marginTop: 20,
  backgroundColor: '#921A40',
  paddingHorizontal: 32,
  paddingVertical: 12,
  borderRadius: 30,
},

popupButtonText: {
  color: '#fff',
  fontSize: 16,
  fontWeight: 'bold',
},

  });