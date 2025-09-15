import React, { useState, useRef, useContext, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  findNodeHandle,
  UIManager,
  Modal,
  BackHandler,
  Keyboard,
  TouchableWithoutFeedback
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import glossaryData from '@/assets/data/translations'; // Directly using preprocessed data
import audioMap from '@/assets/audio/audioMap';

export default function GlossaryScreen() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  const scrollRef = useRef<ScrollView>(null);
  const sectionRefs = useRef<Record<string, View | null>>({});
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedWord, setSelectedWord] = useState<GlossaryItem | null>(null);

  const alphabetKeys = Object.keys(glossaryData).sort();

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      router.push('/pilihan');
      return true;
    });

    return () => backHandler.remove();
  }, [router]);

  const scrollToLetter = (letter: string) => {
    setSelectedLetter(letter);
    const ref = sectionRefs.current[letter];

    if (ref && scrollRef.current) {
      const scrollHandle = findNodeHandle(scrollRef.current);
      const sectionHandle = findNodeHandle(ref);

      if (scrollHandle && sectionHandle) {
        UIManager.measureLayout(
          sectionHandle,
          scrollHandle,
          (error) => console.warn('measureLayout error:', error),
          (x, y) => {
            scrollRef.current?.scrollTo({ y, animated: true });
          }
        );
      }
    }
  };

  const speakWord = async (dialekWord: string) => {
    if (!dialekWord) return;
    const audioFile = audioMap[dialekWord]; // Use raw word as-is

    if (audioFile) {
      try {
        const { sound } = await Audio.Sound.createAsync(audioFile);
        await sound.playAsync();
      } catch (error) {
        console.error('Error playing sound:', error);
      }
    } else {
      console.warn('Audio not found for:', dialekWord);
    }
  };

  const openWordDetails = (word: GlossaryItem) => {
    setSelectedWord(word);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedWord(null);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <TouchableOpacity 
          style={styles.backArrow} 
          onPress={() => router.push('/pilihan')}
        >
          <Ionicons 
            name="arrow-back" 
            size={24} 
            color={isDark ? '#fff' : '#921A40'} 
          />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>{i18n.t('glosari_kata')}</Text>
        </View>

        <View style={styles.flexRow}>
          {/* Alphabet Navigation */}
          <View style={styles.alphabetNav}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {alphabetKeys.map((letter) => (
                <TouchableOpacity
                  key={letter}
                  onPress={() => scrollToLetter(letter)}
                  style={[
                    styles.alphabetButton,
                    selectedLetter === letter && styles.selectedAlphabetButton
                  ]}
                >
                  <Text style={styles.alphabetText}>{letter}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Glossary Content */}
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
            style={styles.glossaryContent}
          >
            {alphabetKeys.map((letter) => (
              <View
                key={letter}
                ref={(ref) => (sectionRefs.current[letter] = ref)}
                style={styles.letterSection}
              >
                <Text style={styles.letterHeader}>{letter}</Text>
                
                {glossaryData[letter].map((item, index) => (
                  <View key={index} style={styles.wordCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.wordText}>{item.dialek_kelantan}</Text>
                      <Text style={styles.phoneticText}>[{item.fonetik}]</Text>
                      <Text style={styles.meaningText}>{item.melayu_moden}</Text>
                    </View>
                    
                    <View style={styles.iconRow}>
                      <TouchableOpacity 
                        style={styles.iconButton} 
                        onPress={() => speakWord(item.dialek_kelantan)}
                      >
                        <Ionicons name="volume-high" size={20} color="#fff" />
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        style={styles.iconButton} 
                        onPress={() => openWordDetails(item)}
                      >
                        <Ionicons 
                          name="information-circle-outline" 
                          size={20} 
                          color="#fff" 
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Word Detail Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={modalVisible}
          onRequestClose={closeModal}
        >
          <View style={styles.modalOverlay}>
            <View style={[
              styles.modalContent, 
              { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
            ]}>
              {selectedWord && (
                <>
                  <Text style={styles.modalTitle}>
                    {selectedWord.dialek_kelantan}
                  </Text>
                  
                  <Text style={styles.modalLabel}>
                    {i18n.t('contoh_ayat_dialek_kelantan')}
                  </Text>
                  <View style={styles.modalBox}>
                    <Text style={styles.modalBoxText}>
                      {selectedWord.contoh_ayat_dialek_kelantan}
                    </Text>
                  </View>
                  
                  <Text style={styles.modalLabel}>
                    {i18n.t('maksud_ayat')}
                  </Text>
                  <View style={styles.modalBox}>
                    <Text style={styles.modalBoxText}>
                      {selectedWord.contoh_ayat_melayu_moden}
                    </Text>
                  </View>
                </>
              )}
              
              <TouchableOpacity 
                onPress={closeModal} 
                style={styles.modalTutupButton}
              >
                <Text style={styles.modalTutupText}>
                  {i18n.t('tutup')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </TouchableWithoutFeedback>
  );
}

// Type definitions
type GlossaryItem = {
  dialek_kelantan: string;
  fonetik: string;
  melayu_moden: string;
  contoh_ayat_dialek_kelantan: string;
  contoh_ayat_melayu_moden: string;
};

// Styles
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
    flexRow: {
      flex: 1,
      flexDirection: 'row',
    },
    alphabetNav: {
      width: 30,
      alignItems: 'center',
      backgroundColor: isDark ? '#333' : '#f4d9d0',
      borderTopLeftRadius: 10,
    },
    alphabetButton: {
      marginVertical: 6,
      borderRadius: 6,
      width: 24,
      alignItems: 'center',
      paddingVertical: 1,
    },
    selectedAlphabetButton: {
      backgroundColor: '#d9abab',
    },
    alphabetText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#921A40',
    },
    glossaryContent: {
      flex: 1,
      backgroundColor: isDark ? '#1e1e1e' : '#f4d9d0',
      borderTopRightRadius: 10,
    },
    contentContainer: {
      paddingHorizontal: 12,
      paddingVertical: 3,
    },
    letterSection: {
      marginBottom: 24,
    },
    letterHeader: {
      fontSize: 20,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#921A40',
      marginBottom: 8,
    },
    wordCard: {
      backgroundColor: isDark ? '#333' : '#f5f5f5',
      borderRadius: 10,
      padding: 12,
      marginBottom: 10,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    wordText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#921A40',
    },
    phoneticText: {
      fontSize: 14,
      color: '#888',
    },
    meaningText: {
      fontSize: 14,
      fontStyle: 'italic',
      color: isDark ? '#ccc' : '#000',
    },
    iconRow: {
      flexDirection: 'row',
      gap: 12,
      marginLeft: 8,
    },
    iconButton: {
      backgroundColor: '#921A40',
      padding: 6,
      borderRadius: 20,
    },
    modalOverlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    modalContent: {
      padding: 20,
      borderRadius: 10,
      width: '80%',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#921A40',
      textAlign: 'center',
      marginBottom: 16,
    },
    modalLabel: {
      fontSize: 16,
      textAlign: 'center',
      color: '#921A40',
      marginBottom: 4,
      fontWeight: 'bold',
    },
    modalBox: {
      backgroundColor: '#921A40',
      borderRadius: 10,
      padding: 8,
      marginBottom: 10,
    },
    modalBoxText: {
      fontSize: 14,
      textAlign: 'center',
      marginBottom: 8,
      color: '#fff',
      fontWeight: 'bold',
    },
    modalTutupButton: {
      backgroundColor: '#921A40',
      padding: 10,
      borderRadius: 6,
      alignSelf: 'center',
    },
    modalTutupText: {
      color: 'white',
      fontWeight: 'bold',
    },
  });