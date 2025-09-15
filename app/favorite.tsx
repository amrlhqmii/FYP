import { useState, useContext, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, BackHandler, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import { Audio } from 'expo-av';
import audioMap from '@/assets/audio/audioMap';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { db } from '../firebaseConfig'; // ✅ adjust path to your Firebase config

export default function FavouriteScreen() {
  const router = useRouter();
  const auth = getAuth();
  const user = auth.currentUser;
  const [favorites, setFavorites] = useState({});
  const [selectedWord, setSelectedWord] = useState(null);
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [wordToDelete, setWordToDelete] = useState(null);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  useEffect(() => {
    const backAction = () => {
      router.push('/pilihan');
      return true;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, []);

  const fetchFavoritesFromFirebase = async () => {
    if (!user) return;

    try {
      const favColRef = collection(db, 'users', user.uid, 'favorites');
      const snapshot = await getDocs(favColRef);

      const organized = {};

      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        const firstLetter = data.dialek_kelantan?.charAt(0)?.toUpperCase() || 'Lain';
        if (!organized[firstLetter]) {
          organized[firstLetter] = [];
        }
        organized[firstLetter].push({ ...data, id: docSnap.id });
      });

      setFavorites(organized);
    } catch (error) {
      console.error('Failed to load favorites from Firebase:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchFavoritesFromFirebase();
    }, [])
  );

  const handleDeletePress = (letter, index) => {
    const wordToDeleteData = favorites[letter][index];
    setWordToDelete({ letter, index, word: wordToDeleteData });
    setDeleteConfirmVisible(true);
  };

  const confirmDelete = async () => {
    if (!user || !wordToDelete) return;

    try {
      const wordRef = doc(db, 'users', user.uid, 'favorites', wordToDelete.word.id);
      await deleteDoc(wordRef);

      const updatedFavorites = { ...favorites };
      updatedFavorites[wordToDelete.letter].splice(wordToDelete.index, 1);
      if (updatedFavorites[wordToDelete.letter].length === 0) {
        delete updatedFavorites[wordToDelete.letter];
      }
      setFavorites(updatedFavorites);
      
      setDeleteConfirmVisible(false);
      setWordToDelete(null);
    } catch (error) {
      console.error('Error deleting favorite:', error);
      setDeleteConfirmVisible(false);
      setWordToDelete(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmVisible(false);
    setWordToDelete(null);
  };

  const isEmpty = Object.keys(favorites).length === 0;

  const speakWord = async (word) => {
    const kelantanWord = word.dialek_kelantan;
    if (!kelantanWord) return;

    const formattedWord = kelantanWord.charAt(0).toUpperCase() + kelantanWord.slice(1);
    const audioFile = audioMap[formattedWord];

    if (audioFile) {
      try {
        const { sound } = await Audio.Sound.createAsync(audioFile);
        await sound.playAsync();
      } catch (error) {
        console.error('Error playing sound:', error);
      }
    } else {
      console.warn('Audio file not found for:', formattedWord);
    }
  };

  const getDisplayText = (word) => {
    return word.favoritedFrom === 'melayu_moden'
      ? word.melayu_moden
      : word.dialek_kelantan;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/pilihan')}>
        <Ionicons name="arrow-back" size={24} color={isDark ? '#FFF' : '#921A40'} />
      </TouchableOpacity>

      <Text style={styles.title}>{i18n.t('perkataan_kesukaan')}</Text>

      {isEmpty ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{i18n.t('tiada_perkataan_kesukaan_yang_di_tambah')}</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {Object.keys(favorites).map((letter) =>
            favorites[letter].map((word, index) => {
              const displayText = getDisplayText(word);

              return (
                <View key={`${letter}-${index}`} style={styles.wordContainer}>
                  <Text style={styles.wordText}>{displayText}</Text>

                  <View style={styles.wordButtons}>
                    <TouchableOpacity
                      onPress={() => {
                        setSelectedWord(word);
                        setInfoModalVisible(true);
                      }}
                      style={styles.squareButton}
                    >
                      <Ionicons name="information-circle" size={20} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => speakWord(word)} style={styles.squareButton}>
                      <Ionicons name="volume-high" size={20} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeletePress(letter, index)} style={styles.squareButton}>
                      <Ionicons name="trash" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmVisible && wordToDelete && (
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModalContent, { backgroundColor: isDark ? '#1e1e1e' : '#fff' }]}>
            <View style={styles.confirmIconContainer}>
              <Ionicons name="warning" size={48} color="#921A40" />
            </View>
            
            <Text style={styles.confirmTitle}>
              {i18n.t('padam_perkataan') || 'Padam Perkataan'}
            </Text>
            
            <Text style={styles.confirmMessage}>
              {i18n.t('adakah_anda_pasti_mahu_memadamkan') || 'Adakah anda pasti mahu memadamkan'} 
              <Text style={styles.wordToDeleteText}> "{getDisplayText(wordToDelete.word)}"</Text>
              {i18n.t('daripada_senarai_kesukaan') || ' daripada senarai kesukaan?'}
            </Text>
            
            <View style={styles.confirmButtons}>
              <TouchableOpacity onPress={cancelDelete} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>{i18n.t('batal') || 'Batal'}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity onPress={confirmDelete} style={styles.deleteButton}>
                <Text style={styles.deleteButtonText}>{i18n.t('padam') || 'Padam'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Info Modal */}
      {infoModalVisible && selectedWord && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1e1e1e' : '#fff' }]}>
            <>
              {/* Modal Title */}
              <Text style={styles.modalTitle}>
                {selectedWord.favoritedFrom === 'melayu_moden'
                  ? selectedWord.melayu_moden
                  : selectedWord.dialek_kelantan || selectedWord.melayu_moden || selectedWord}
              </Text>

              {/* Terjemahan */}
              {selectedWord.favoritedFrom === 'melayu_moden' ? (
                // If favorite is melayu_moden, show dialek_kelantan as terjemahan
                selectedWord.dialek_kelantan && (
                  <>
                    <Text style={styles.modalLabel}>{i18n.t('terjemahan')}:</Text>
                    <View style={styles.modalBox}>
                      <Text style={styles.modalBoxText}>{selectedWord.dialek_kelantan}</Text>
                    </View>
                  </>
                )
              ) : (
                // Otherwise, show melayu_moden as terjemahan (current logic)
                selectedWord.melayu_moden && (
                  <>
                    <Text style={styles.modalLabel}>{i18n.t('terjemahan')}:</Text>
                    <View style={styles.modalBox}>
                      <Text style={styles.modalBoxText}>{selectedWord.melayu_moden}</Text>
                    </View>
                  </>
                )
              )}

              {/* Fonetik (same for both cases) */}
              {selectedWord.fonetik && (
                <>
                  <Text style={styles.modalLabel}>{i18n.t('fonetik')}</Text>
                  <View style={styles.modalBox}>
                    <Text style={styles.modalBoxText}>[{selectedWord.fonetik}]</Text>
                  </View>
                </>
              )}

              {/* Contoh Ayat & Maksud swap based on favoritedFrom */}
              {selectedWord.favoritedFrom === 'melayu_moden' ? (
                <>
                  {/* Contoh Ayat = contoh_ayat_melayu_moden */}
                  {selectedWord.contoh_ayat_melayu_moden && (
                    <>
                      <Text style={styles.modalLabel}>{i18n.t('contoh_ayat_dialek_kelantan')}</Text>
                      <View style={styles.modalBox}>
                        <Text style={styles.modalBoxText}>{selectedWord.contoh_ayat_melayu_moden}</Text>
                      </View>
                    </>
                  )}
                  {/* Maksud = contoh_ayat_dialek_kelantan */}
                  {selectedWord.contoh_ayat_dialek_kelantan && (
                    <>
                      <Text style={styles.modalLabel}>{i18n.t('maksud_ayat')}</Text>
                      <View style={styles.modalBox}>
                        <Text style={styles.modalBoxText}>{selectedWord.contoh_ayat_dialek_kelantan}</Text>
                      </View>
                    </>
                  )}
                </>
              ) : (
                <>
                  {/* Original order for dialek_kelantan favorites */}
                  {selectedWord.contoh_ayat_dialek_kelantan && (
                    <>
                      <Text style={styles.modalLabel}>{i18n.t('contoh_ayat_dialek_kelantan')}</Text>
                      <View style={styles.modalBox}>
                        <Text style={styles.modalBoxText}>{selectedWord.contoh_ayat_dialek_kelantan}</Text>
                      </View>
                    </>
                  )}
                  {selectedWord.contoh_ayat_melayu_moden && (
                    <>
                      <Text style={styles.modalLabel}>{i18n.t('maksud_ayat')}</Text>
                      <View style={styles.modalBox}>
                        <Text style={styles.modalBoxText}>{selectedWord.contoh_ayat_melayu_moden}</Text>
                      </View>
                    </>
                  )}
                </>
              )}
            </>

            <TouchableOpacity onPress={() => setInfoModalVisible(false)} style={styles.modalTutupButton}>
              <Text style={styles.modalTutupText}>{i18n.t('tutup')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
      paddingTop: 90,
      paddingHorizontal: 24,
    },
    backArrow: {
      position: 'absolute',
      top: 60,
      left: 20,
      zIndex: 10,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      paddingTop: 150,
    },
    emptyText: {
      fontSize: 16,
      color: isDark ? '#CCC' : '#888',
      fontStyle: 'italic',
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      color: isDark ? '#FFF' : '#921A40',
      marginBottom: 8,
    },
    wordContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: isDark ? '#2A2A2A' : '#FFCFCF',
      borderRadius: 10,
      padding: 10,
      marginBottom: 8,
      marginTop: 8,
    },
    wordText: {
      fontSize: 16,
      color: isDark ? '#EEE' : '#333',
      flex: 1,
    },
    wordButtons: {
      flexDirection: 'row',
      gap: 10,
      marginLeft: 10,
    },
    squareButton: {
      backgroundColor: '#921A40',
      width: 36,
      height: 36,
      borderRadius: 6,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    },
    
    // Delete Confirmation Modal Styles
    confirmModalContent: {
      backgroundColor: '#FFF',
      padding: 24,
      borderRadius: 16,
      width: '85%',
      maxWidth: 320,
      alignItems: 'center',
      elevation: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
    },
    confirmIconContainer: {
      marginBottom: 16,
    },
    confirmTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#921A40',
      marginBottom: 12,
      textAlign: 'center',
    },
    confirmMessage: {
      fontSize: 16,
      color: '#666',
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: 24,
    },
    wordToDeleteText: {
      fontWeight: 'bold',
      color: '#921A40',
    },
    confirmButtons: {
      flexDirection: 'row',
      gap: 12,
      width: '100%',
    },
    cancelButton: {
      flex: 1,
      backgroundColor: '#E5E5E5',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      alignItems: 'center',
    },
    cancelButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#666',
    },
    deleteButton: {
      flex: 1,
      backgroundColor: '#921A40',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      alignItems: 'center',
    },
    deleteButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFF',
    },

    // Info Modal Styles (existing)
    modalContent: {
      backgroundColor: '#FFF',
      padding: 20,
      borderRadius: 10,
      width: '80%',
      alignItems: 'center',
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 6,
      color: '#921A40',
    },
    modalLabel: {
      fontSize: 16,
      fontWeight: '600',
      color: '#921A40',
      marginBottom: 4,
      alignSelf: 'flex-start',
    },
    modalBox: {
      backgroundColor: isDark ? '#2c2c2c' : '#f2f2f2',
      borderRadius: 6,
      padding: 10,
      marginBottom: 12,
      alignSelf: 'stretch',
    },
    modalBoxText: {
      fontSize: 15,
      color: isDark ? '#fff' : '#333',
    },
    modalTutupButton: {
      backgroundColor: '#921A40',
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: 6,
      marginTop: 10,
    },
    modalTutupText: {
      color: '#fff',
      fontWeight: 'bold',
      textAlign: 'center',
    },
    closeButton: {
      backgroundColor: '#921A40',
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 5,
      marginTop: 20,
    },
    closeButtonText: {
      color: '#fff',
      fontWeight: 'bold',
    },
  });