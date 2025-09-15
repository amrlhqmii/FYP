import React, { useCallback, useState, useContext, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Keyboard, TouchableWithoutFeedback, BackHandler, GestureResponderEvent, ActivityIndicator, Modal, } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import AnimatedButtonRed from '../components/ui/AnimatedButtonRed02';
import { ThemeContext } from '../components/ui/ThemeContext';
import i18n from '../components/localization/i18n';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, auth, storage } from '../firebaseConfig'; // Adjust this import as needed
import { getAuth, signOut  } from 'firebase/auth';
import Toast from 'react-native-toast-message';
import axios from "axios";

export default function ProfilScreen() {
  const router = useRouter();

  useEffect(() => {
    const backAction = () => {
    router.push('/pilihan'); // Use replace to prevent going back further
    return true; // Prevent default back behavior
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(true); // Add loading state
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false); // Add modal state

  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);
  const auth = getAuth();

  const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dzitinheq/image/upload";
  const UPLOAD_PRESET = "profile_pictures";

  useFocusEffect(
    useCallback(() => {
      const loadUserData = async () => {
        try {
          setIsLoading(true);
          const currentUser = auth.currentUser;
          
          if (!currentUser) {
            throw new Error('No authenticated user');
          }

          // First try to get local data
          const userDataString = await AsyncStorage.getItem('user');
          if (userDataString) {
            const localData = JSON.parse(userDataString);
            setFirstName(localData.first_name || '');
            setLastName(localData.last_name || '');
            setUserEmail(localData.email || '');
            setUserName(localData.username || '');
          }

          // Then fetch from Firestore
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            const firestoreData = userDoc.data();
            setFirstName(firestoreData.first_name || firstName);
            setLastName(firestoreData.last_name || lastName);
            setUserEmail(firestoreData.email || userEmail);
            setUserName(firestoreData.username || userName);

            // Update local storage
            const updatedUser = {
              uid: currentUser.uid,
              ...firestoreData
            };
            await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
          }
        } catch (error) {
          console.error('Failed to load user data:', error);
          Alert.alert('Error', 'Failed to load profile data');
        } finally {
          setIsLoading(false);
        }
      };

      loadUserData();
    }, [])
  );

  // Show logout confirmation modal
  const showLogoutConfirmation = () => {
    setShowLogoutModal(true);
  };

  // Cancel logout
  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  // Confirm logout
  const confirmLogout = async () => {
    setShowLogoutModal(false);
    await handleLogout();
  };

  const handleLogout = async () => {
    try {
      // 1. Sign out from Firebase
      await signOut(auth);
      
      // 2. Clear all persisted auth state
      await auth.signOut(); // Additional signout to ensure persistence cleared
      
      // 3. Clear app-specific storage
      await AsyncStorage.multiRemove(['user', 'authToken']);
      
      // 4. Force clear Firebase's persisted auth state
      if (auth.persistence) {
        await auth.persistence.removeItem(auth.config.persistenceKey);
      }
      
      // 5. Set logout flag
      await AsyncStorage.setItem('loggedOut', 'true');

      // Show success message
      Toast.show({
        type: 'success',
        text1: i18n.t('logout_success'),
        text2: i18n.t('see_you_again'),
        position: 'top',
        visibilityTime: 1500,
      });

      // Navigate to login screen after delay
      setTimeout(() => {
        router.replace('/login'); // Or /choice if that's your entry point
        
        // Optional: Reset navigation stack completely
        // router.reset({ index: 0, routes: [{ name: 'login' }] });
      }, 1600);
    } catch (error) {
      console.error('Logout failed:', error);
      Toast.show({
        type: 'error',
        text1: i18n.t('logout_failed'),
        text2: error.message || i18n.t('try_again'),
        position: 'top',
        visibilityTime: 2000,
      });
    }
  };

  useEffect(() => {
    const fetchProfileImage = async () => {
      const userId = auth.currentUser?.uid;
      if (!userId) return;

      const userDoc = await getDoc(doc(db, "users", userId));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setProfileImage(userData.profileImage || null);
      }
    };

    fetchProfileImage();
  }, []);

  const pickImage = async () => {
    setIsLoading(true);
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        alert("Permission denied!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
        const uri = result.assets[0].uri;

        const file = {
          uri,
          type: "image/jpeg",
          name: `profile_${auth.currentUser.uid}_${Date.now()}.jpg`,
        };

        const formData = new FormData();
        formData.append("file", file as any);
        formData.append("upload_preset", UPLOAD_PRESET);
        formData.append("folder", "profile_pictures");

        const cloudinaryRes = await axios.post(CLOUDINARY_URL, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        const data = cloudinaryRes.data;

        if (data.secure_url) {
          const userId = auth.currentUser.uid;

          await updateDoc(doc(db, "users", userId), {
            profileImage: data.secure_url,
            profilePublicId: data.public_id,
          });

          setProfileImage(data.secure_url);
          console.log("✅ Uploaded and saved:", data.secure_url);

          Toast.show({
            type: 'success',
            text1: i18n.t('profile_picture_changed') || 'Profile Picture Changed',
            text2: i18n.t('picture_updated_successfully') || 'Your picture has been updated successfully',
            position: 'bottom',
            visibilityTime: 3000,
            bottomOffset: 100,
          });

        } else {
          console.log("Cloudinary error response:", data);
          throw new Error("Cloudinary did not return secure_url");
        }
      }
    } catch (error) {
      console.error("❌ FULL UPLOAD ERROR:", error);
      
      // Show error toast
      Toast.show({
        type: 'error',
        text1: i18n.t('upload_failed') || 'Upload Failed',
        text2: i18n.t('failed_to_update_picture') || 'Failed to update your profile picture',
        position: 'bottom',
        visibilityTime: 3000,
        bottomOffset: 100,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/pilihan')}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{i18n.t('profile')}</Text>
          <View style={{ width: 24 }} />
          <Text style={styles.welcomeText}>{i18n.t('selamat_datang')}</Text>
          <View style={styles.bottomCurve} />
        </View>

        <View style={styles.profileSection}>

          <View style={styles.profilePictureContainer}>
            <Image
              source={
                profileImage
                  ? { uri: profileImage } // ✅ Use image uploaded to Cloudinary (or Firebase)
                  : require('@/assets/images/profile-avatar-1.png') // 🔁 Default fallback avatar
              }
              style={styles.profilePicture}
            />


            <TouchableOpacity
              onPress={() => pickImage(setProfileImage)}
              style={styles.cameraIconContainer}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="camera" size={18} color="#fff" />
              )}
            </TouchableOpacity>
          </View>


          <View style={styles.usernameRow}>
              <Text style={styles.userName}>{firstName} {lastName}</Text>
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.mergedInfoSection}>
          <View style={styles.infoRow}>
            <MaterialIcons name="email" size={20} color="#921A40" style={styles.infoIcon} />
            <View>
              <Text style={styles.infoTitle}>{i18n.t('email')}</Text>
              <View style={styles.emailVerifiedRow}>
                <Text style={styles.infoText}>{userEmail}</Text>
                {auth?.currentUser?.emailVerified && (
                  <MaterialIcons name="verified" size={18} color="#3897f0" style={styles.verifiedIcon} />
                )}
              </View>
            </View>
          </View>


          <Image source={require('@/assets/images/line.png')} style={styles.divider} />

          <View style={[styles.infoRow, { marginTop: 16 }]}>
            <Ionicons name="person" size={20} color="#921A40" style={styles.infoIcon} />
            <View>
              <Text style={styles.infoTitle}>{i18n.t('username')}</Text>
              <Text style={styles.infoText}>{userName}</Text>
            </View>
          </View>

          <Image source={require('@/assets/images/line.png')} style={styles.divider} />

        </View>

        {/* Change the logout button to show confirmation */}
        <AnimatedButtonRed text={i18n.t('log_keluar')} onPress={showLogoutConfirmation} />

        {/* Logout Confirmation Modal */}
        <Modal
          visible={showLogoutModal}
          transparent={true}
          animationType="fade"
          onRequestClose={cancelLogout}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Ionicons name="log-out-outline" size={32} color="#921A40" />
                <Text style={styles.modalTitle}>
                  {i18n.t('confirm_logout') || 'Confirm Logout'}
                </Text>
              </View>
              
              <Text style={styles.modalMessage}>
                {i18n.t('logout_confirmation_message') || 'Are you sure you want to logout from your account?'}
              </Text>

              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={cancelLogout}
                >
                  <Text style={styles.cancelButtonText}>
                    {i18n.t('cancel') || 'Cancel'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.confirmButton} 
                  onPress={confirmLogout}
                >
                  <Text style={styles.confirmButtonText}>
                    {i18n.t('logout') || 'Logout'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

      </View>
    </TouchableWithoutFeedback>
    
  );
}


const getStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#121212' : '#F5F5F5',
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
  backArrow: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 10,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  profilePictureContainer: {
    position: 'relative',
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#921A40',
    borderRadius: 15,
    padding: 4,
    borderWidth: 2,
    borderColor: isDark ? '#1E1E1E' : '#FFFFFF',
    zIndex: 2,
  },
  editIcon: {
    marginLeft: 4,
    marginTop: 2,
  },

  headerContainer: {
    backgroundColor: '#921A40',
    width: '100%',
    height: 280,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
    paddingTop: 60,
    paddingBottom: 0,
    overflow: 'hidden',
  },
  bottomCurve: {
    position: 'absolute',
    bottom: -70,
    width: '200%',
    height: 100,
    backgroundColor: isDark ? '#121212' : '#F5F5F5',
    borderTopLeftRadius: 200,
    borderTopRightRadius: 200,
    alignSelf: 'center',
    transform: [{ scaleX: 1.5 }],
  },
  welcomeText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
    marginTop: 10,
  },
  profileSection: {
    alignItems: 'center',
    marginTop: -120,
    zIndex: 2,
    position: 'relative',
  },
  profilePicture: {
    width: 100,
    height: 100,
    borderRadius: 50,
    resizeMode: 'cover',
    borderWidth: 4,  
    borderColor: isDark ? '#1E1E1E' : '#FFFFFF',
    zIndex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDark ? '#FFFFFF' : '#921A40',
    marginTop: 10,
  },
  mergedInfoSection: {
    backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: isDark ? '#333' : '#E0E0E0',
    width: '80%',
    alignSelf: 'center',
    marginTop: -80,
    marginBottom: 20,
    paddingTop: 130,
  },
  emailVerifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6, // Or use marginLeft if gap not supported
  },

  verifiedIcon: {
    marginLeft: 6,
    marginTop: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  infoIcon: {
    marginTop: 4,
  },
  divider: {
    width: '100%',
    height: 4,
    marginVertical: 12,
    resizeMode: 'contain',
  },
  infoContainer: {
    width: '80%',
    alignSelf: 'center',
  },
  infoSection: {
    backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF',
    padding: 14,
    marginBottom: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: isDark ? '#333' : '#E0E0E0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#921A40',
  },
  infoText: {
    fontSize: 14,
    color: isDark ? '#DDD' : '#666',
    marginTop: 4,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoutButton: {
    backgroundColor: '#921A40',
    paddingVertical: 14,
    borderRadius: 20,
    marginTop: 40,
    width: '80%',
    alignItems: 'center',
    marginBottom: 16,
    alignSelf: 'center',
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 16,
  },
  arrowIcon: {
    marginLeft: 10,
  },

  // Modal styles
modalOverlay: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.6)', // Adjust opacity as needed (0.6 or 0.75)
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 9999,
},
  modalContainer: {
    backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '85%',
    maxWidth: 350,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: isDark ? '#FFFFFF' : '#921A40',
    marginTop: 8,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: isDark ? '#DDD' : '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: isDark ? '#333' : '#E0E0E0',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#666',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#921A40',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },

});