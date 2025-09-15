import { useState, useCallback, useContext, useRef, useEffect } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Text, View, Image, Modal, ActivityIndicator } from 'react-native';
import { Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AnimatedButtonRed from '../components/ui/AnimatedButtonRed';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import Toast from 'react-native-toast-message';
import { doc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile, signOut } from 'firebase/auth';
import { auth, db } from '../firebaseConfig'; 
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function SignupScreen() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const lastNameRef = useRef<TextInput>(null);
  const usernameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);
  const [verificationTimer, setVerificationTimer] = useState(null);

  const [pendingUserData, setPendingUserData] = useState(null);

  useFocusEffect(
    useCallback(() => {
      if (!showVerificationModal) {
        setFirstName('');
        setLastName('');
        setUsername('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setPendingUserData(null);
      }
    }, [showVerificationModal])
  );

  const handleRegister = async () => {
    if (loading) return; 
    if (password !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: i18n.t('error'),
        text2: i18n.t('passwords_not_match'),
        position: 'top',
        visibilityTime: 1500,
      });
      return;
    }

    setLoading(true); // Start loading

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      await updateProfile(firebaseUser, {
        displayName: `${firstName} ${lastName}`
      });

      const userData = {
        firstName,
        lastName,
        username,
        email,
        uid: firebaseUser.uid
      };
      setPendingUserData(userData);

      // Send email verification
      await sendEmailVerification(firebaseUser);
      
      // Store email for verification modal
      setVerificationEmail(email);
      
      // Show verification modal
      setShowVerificationModal(true);
      
      Toast.show({
        type: 'info',
        text1: i18n.t('verification_sent'),
        text2: i18n.t('check_email_verify'),
        position: 'top',
        visibilityTime: 2000,
      });

      startVerificationCheck(firebaseUser, userData);

    } catch (error: any) {
      console.log("Registration error:", error);

      let errorMessage = i18n.t('try_again');
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = i18n.t('email_in_use');
          break;
        case 'auth/invalid-email':
          errorMessage = i18n.t('invalid_email');
          break;
        case 'auth/weak-password':
          errorMessage = i18n.t('weak_password');
          break;
        case 'auth/operation-not-allowed':
          errorMessage = i18n.t('auth_not_enabled');
          break;
      }

      Toast.show({
        type: 'error',
        text1: i18n.t('register_failed'),
        text2: errorMessage,
        position: 'top',
        visibilityTime: 1500,
      });
    } finally {
      setLoading(false); 
    }
  };

  const startVerificationCheck = (user, userData) => {
    const timer = setInterval(async () => {
      try {
        await user.reload();
        if (user.emailVerified) {
          await completeRegistration(user, userData);
          clearInterval(timer);
          setVerificationTimer(null);
        }
      } catch (error) {
        console.log("Verification check error:", error);
      }
    }, 3000); 

    setVerificationTimer(timer);
  };

  const completeRegistration = async (firebaseUser, userData = null) => {
    try {
      setIsCheckingVerification(true);

      const userInfo = userData || pendingUserData || {
        firstName,
        lastName,
        username,
        email,
        uid: firebaseUser.uid
      };

      console.log("Saving user data to Firestore:", userInfo); // Debug log

      await setDoc(doc(db, "users", firebaseUser.uid), {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        first_name: userInfo.firstName,
        last_name: userInfo.lastName,
        username: userInfo.username,
        created_at: new Date().toISOString(),
        emailVerified: true
      });

      const storageUserData = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        name: `${userInfo.firstName} ${userInfo.lastName}`,
        username: userInfo.username,
        displayName: firebaseUser.displayName
      };

      await AsyncStorage.setItem('user', JSON.stringify(storageUserData));
      await AsyncStorage.setItem('isLoggedIn', 'true');
      await AsyncStorage.setItem('isFirstTime', 'false');

      setShowVerificationModal(false);
      setPendingUserData(null);

      Toast.show({
        type: 'success',
        text1: i18n.t('register_success'),
        text2: i18n.t('account_created'),
        position: 'top',
        visibilityTime: 1500,
      });

      // Sign out the user after successful registration
      await signOut(auth);
      
      // Navigate to login screen
      router.push('/login');
    } catch (error) {
      console.log("Complete registration error:", error);
      Toast.show({
        type: 'error',
        text1: i18n.t('error'),
        text2: i18n.t('registration_complete_failed'),
        position: 'top',
        visibilityTime: 1500,
      });
    } finally {
      setIsCheckingVerification(false);
    }
  };

  // Function to resend verification email
  const resendVerificationEmail = async () => {
    try {
      const user = auth.currentUser;
      if (user && !user.emailVerified) {
        await sendEmailVerification(user);
        Toast.show({
          type: 'success',
          text1: i18n.t('verification_resent'),
          text2: i18n.t('check_email_again'),
          position: 'top',
          visibilityTime: 1500,
        });
      }
    } catch (error) {
      console.log("Resend verification error:", error);
      Toast.show({
        type: 'error',
        text1: i18n.t('error'),
        text2: i18n.t('resend_failed'),
        position: 'top',
        visibilityTime: 1500,
      });
    }
  };

  // Function to manually check verification
  const checkVerificationStatus = async () => {
    try {
      setIsCheckingVerification(true);
      const user = auth.currentUser;
      if (user) {
        await user.reload();
        if (user.emailVerified) {
          await completeRegistration(user, pendingUserData);
        } else {
          Toast.show({
            type: 'info',
            text1: i18n.t('not_verified_yet'),
            text2: i18n.t('please_check_email'),
            position: 'top',
            visibilityTime: 1500,
          });
        }
      }
    } catch (error) {
      console.log("Manual verification check error:", error);
      Toast.show({
        type: 'error',
        text1: i18n.t('error'),
        text2: i18n.t('verification_check_failed'),
        position: 'top',
        visibilityTime: 1500,
      });
    } finally {
      setIsCheckingVerification(false);
    }
  };

  const handleModalClose = () => {
    if (verificationTimer) {
      clearInterval(verificationTimer);
      setVerificationTimer(null);
    }
    setShowVerificationModal(false);
    setPendingUserData(null);
    
    auth.signOut();
    
    Toast.show({
      type: 'info',
      text1: i18n.t('registration_cancelled'),
      text2: i18n.t('verify_later'),
      position: 'top',
      visibilityTime: 1500,
    });
  };

  useEffect(() => {
    return () => {
      if (verificationTimer) {
        clearInterval(verificationTimer);
      }
    };
  }, [verificationTimer]);

  return (
    <KeyboardAwareScrollView  
        extraScrollHeight={100}
        enableOnAndroid={true}
        extraHeight={80}
        contentContainerStyle={{flexGrow: 1}}
    > 
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={styles.container}>
            <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/choice')}>
              <Ionicons name="arrow-back" size={30} color="#FFFFFF" />
            </TouchableOpacity>

            <Image
              source={require('@/assets/images/kancil04.png')}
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

                <Text style={styles.title}>{i18n.t('sign_up')}</Text>
                <View style={styles.nameRow}>
                  <TextInput
                    placeholder={i18n.t('first_name')}
                    placeholderTextColor="#888"
                    value={firstName}
                    onChangeText={setFirstName}
                    style={[styles.input, styles.halfInput, loading && { opacity: 0.5 }]}
                    returnKeyType="next"
                    onSubmitEditing={() => lastNameRef.current?.focus()}
                    editable={!loading}
                  />
                  <TextInput
                    ref={lastNameRef}
                    placeholder={i18n.t('last_name')}
                    placeholderTextColor="#888"
                    value={lastName}
                    onChangeText={setLastName}
                    style={[styles.input, styles.halfInput, loading && { opacity: 0.5 }]}
                    returnKeyType="next"
                    onSubmitEditing={() => usernameRef.current?.focus()}
                    editable={!loading}
                  />
                </View>

                <TextInput
                  ref={usernameRef}
                  placeholder={i18n.t('username')}
                  placeholderTextColor="#888"
                  value={username}
                  onChangeText={setUsername}
                  style={[styles.input, loading && { opacity: 0.5 }]}
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                  editable={!loading}
                  autoCapitalize="none"
                />

                <TextInput
                  ref={emailRef}
                  placeholder={i18n.t('email')}
                  placeholderTextColor="#888"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  style={[styles.input, loading && { opacity: 0.5 }]}
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  editable={!loading}
                  autoCapitalize="none"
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
                    returnKeyType="next"
                    onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                    editable={!loading}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#666" />
                  </TouchableOpacity>
                </View>

                <View style={styles.passwordContainer}>
                  <TextInput
                    ref={confirmPasswordRef}
                    placeholder={i18n.t('confirm_password')}
                    placeholderTextColor="#888"
                    secureTextEntry={!showPassword}
                    style={[styles.passwordInput, loading && { opacity: 0.5 }]}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                      returnKeyType="done"
                    onSubmitEditing={handleRegister} 
                    editable={!loading}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#666" />
                  </TouchableOpacity>
                </View>

                <AnimatedButtonRed text={i18n.t('confirm_register')} onPress={handleRegister} loading={loading} />
                
              </View>
            </View>
          </View>
      </TouchableWithoutFeedback>
      <Modal
        visible={showVerificationModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleModalClose}
      >
        <View style={styles.verificationModalOverlay}>
          <View style={styles.verificationModalContainer}>
            <View style={styles.verificationModalContent}>
              {/* Email Icon */}
              <View style={styles.emailIconContainer}>
                <MaterialIcons name="email" size={60} color="#921A40" />
              </View>
              
              {/* Title */}
              <Text style={styles.verificationTitle}>
                {i18n.t('verify_your_email')}
              </Text>
              
              {/* Description */}
              <Text style={styles.verificationDescription}>
                {i18n.t('verification_sent_to')}
              </Text>
              
              {/* Email Display */}
              <Text style={styles.verificationEmail}>
                {verificationEmail}
              </Text>
              
              {/* Instructions */}
              <Text style={styles.verificationInstructions}>
                {i18n.t('click_link_in_email')}
              </Text>
              
              {/* Action Buttons */}
              <View style={styles.verificationActions}>
                <TouchableOpacity 
                  style={styles.resendButton}
                  onPress={resendVerificationEmail}
                >
                  <Text style={styles.resendButtonText}>
                    {i18n.t('resend_email')}
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.checkButton, isCheckingVerification && styles.disabledButton]}
                  onPress={checkVerificationStatus}
                  disabled={isCheckingVerification}
                >
                  {isCheckingVerification ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.checkButtonText}>
                      {i18n.t('i_verified')}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
              
              {/* Close Button */}
              <TouchableOpacity 
                style={styles.closeVerificationButton}
                onPress={handleModalClose}
              >
                <Text style={styles.closeVerificationButtonText}>
                  {i18n.t('tutup')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAwareScrollView>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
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
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
    marginBottom: 1,
  },
  halfInput: {
    width: '48%',
  },

  verificationModalOverlay: {
    flex: 1,
    position: 'absolute',
    top: 0,            // Cover entire screen from top
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
    zIndex: 99, 
  },
  
  verificationModalContainer: {
    backgroundColor: isDark ? '#1E1E1E' : '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 40,
    paddingHorizontal: 20,
    minHeight: '50%',
  },
  
  verificationModalContent: {
    alignItems: 'center',
  },
  
  emailIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: isDark ? '#1E1E1E' : '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  
  verificationTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: isDark ? '#fff' : '#921A40',
    marginBottom: 12,
    textAlign: 'center',
  },
  
  verificationDescription: {
    fontSize: 16,
    color: isDark ? '#fff' : '#921A40',
    textAlign: 'center',
    marginBottom: 8,
  },
  
  verificationEmail: {
    fontSize: 16,
    fontWeight: '600',
    color: '#921A40',
    textAlign: 'center',
    marginBottom: 16,
  },
  
  verificationInstructions: {
    fontSize: 14,
    color: isDark ? '#fff' : '#921A40',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  
  verificationActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  
  resendButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#921A40',
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  
  resendButtonText: {
    color: '#921A40',
    fontSize: 16,
    fontWeight: '600',
  },
  
  checkButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#921A40',
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  
  checkButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  
  disabledButton: {
    opacity: 0.6,
  },
  
  closeVerificationButton: {
    paddingVertical: 8,
  },
  
  closeVerificationButtonText: {
    color: '#888',
    fontSize: 14,
    textDecorationLine: 'underline',
  },

});
