import  React, { useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  BackHandler,
} from 'react-native';
import { FontAwesome5, Feather, MaterialIcons, FontAwesome, Ionicons } from '@expo/vector-icons';
import { useContext } from 'react';
import { ThemeContext } from '../../components/ui/ThemeContext';
import i18n from '../../components/localization/i18n';
import { useRouter } from 'expo-router';

export default function TutorialScreen() {
  const router = useRouter();
      
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  useEffect(() => {
    const backAction = () => {
    router.push('/pilihan'); // Use replace to prevent going back further
    return true; // Prevent default back behavior
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

    return (
    <View style={styles.container}>
        <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/tutorial')}>
          <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
        </TouchableOpacity>

        <View style={styles.header}>
        <Text style={styles.title}>
            {i18n.t('terjemahan')} - {i18n.t('tutorial')}
        </Text>
        </View>

        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Section 1: Language Switcher */}
        <View style={styles.languageDropdown}>
            <View style={styles.languageItem}>
            <Image source={require('@/assets/images/kelantan-circle.png')} style={styles.langIcon} />
            <Text style={styles.languageText}>{i18n.t('dialek_kelantan')}</Text>
            </View>
            <FontAwesome5
            name="exchange-alt"
            size={18}
            color={isDark ? '#fff' : '#921A40'}
            style={{ marginHorizontal: 14 }}
            />
            <View style={styles.languageItem}>
            <Text style={styles.languageText}>{i18n.t('bahasa_melayu')}</Text>
            <Image source={require('@/assets/images/malaysia-circle.png')} style={styles.langIcon} />
            </View>
        </View>

        <Text style={[styles.outputWord, { marginBottom: 16 }]}>
            1. {i18n.t('pilih_bahasa')} - {i18n.t('tutorial_pilih_bahasa_note')}
        </Text>

        {/* Section 2: Input Text */}
        <Text style={[styles.outputWord, { fontWeight: 'bold', marginBottom: 8 }]}>
            2. {i18n.t('taip_di_sini')}
        </Text>
        <View style={styles.inputContainer}>
            <TextInput
            multiline
            editable={false}
            style={styles.inputTextArea}
            value={i18n.t('contoh_input')}
            />
        </View>
        <Text style={styles.outputWord}>
            {i18n.t('tutorial_input_note')}
        </Text>

        {/* Translate Button */}
        <TouchableOpacity style={styles.button} disabled>
            <Text style={styles.buttonText}>{i18n.t('terjemah')}</Text>
        </TouchableOpacity>
        <Text style={[styles.outputWord, { marginTop: 8 }]}>
            {i18n.t('tutorial_translate_note')}
        </Text>

        {/* Section 3: Output Box */}
        <Text style={[styles.outputWord, { fontWeight: 'bold', marginTop: 24, marginBottom: 8 }]}>
            3. {i18n.t('terjemahan')}
        </Text>
        <View style={styles.outputContainer}>
            <TextInput
            multiline
            editable={false}
            style={styles.outputTextArea}
            value={i18n.t('contoh_output')}
            />
        </View>
        <Text style={styles.outputWord}>{i18n.t('tutorial_output_note')}</Text>

        {/* Icons Section */}
        <View style={[styles.languageDropdown, { justifyContent: 'space-around', marginTop: 24 }]}>
            <View style={styles.iconWithText}>
            <Feather name="volume-2" size={20} color="#921A40" />
            <Text style={[styles.languageText, { fontSize: 12, marginTop: 4 }]}>{i18n.t('play_audio')}</Text>
            </View>
            <View style={styles.iconWithText}>
            <Feather name="share" size={20} color="#921A40" />
            <Text style={[styles.languageText, { fontSize: 12, marginTop: 4 }]}>{i18n.t('share')}</Text>
            </View>
            <View style={styles.iconWithText}>
            <FontAwesome name="star-o" size={20} color="#921A40" />
            <Text style={[styles.languageText, { fontSize: 12, marginTop: 4 }]}>{i18n.t('favorite')}</Text>
            </View>
            <View style={styles.iconWithText}>
            <Feather name="copy" size={20} color="#921A40" />
            <Text style={[styles.languageText, { fontSize: 12, marginTop: 4 }]}>{i18n.t('copy')}</Text>
            </View>
            <View style={styles.iconWithText}>
            <MaterialIcons name="info-outline" size={20} color="#921A40" />
            <Text style={[styles.languageText, { fontSize: 12, marginTop: 4 }]}>{i18n.t('example')}</Text>
            </View>
        </View>
        <Text style={[styles.outputWord, { marginTop: 12 }]}>
            {i18n.t('tutorial_icons_note')}
        </Text>

        {/* Final CTA */}
        <TouchableOpacity
            style={[styles.button, { backgroundColor: '#921A40', marginTop: 20, opacity: 1 }]}
            onPress={() => router.push('/translation')}
        >
            <Text style={styles.buttonText}>{i18n.t('try_now')}</Text>
        </TouchableOpacity>
        </ScrollView>
    </View>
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
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      color: isDark ? '#fff' : '#921A40',
    },
    inputIconsLeft: {
      flexDirection: 'row',
      position: 'absolute',
      bottom: 10,
      left: 10,
      gap: 10,
    },
    container: {
      flex: 1,
      backgroundColor: isDark ? '#121212' : '#F5F5F5',
      padding: 24,
      paddingTop: 90,
    },
    scrollContainer: {

    },
    dialekKelantanKeMelayu: {
      width: '100%',
      alignItems: 'center',
    },
    melayuKeDialekKelantan: {
      width: '100%',
      alignItems: 'center',
    },
    outputWord: {
      fontSize: 16,
      margin: 4,
      color: isDark ? '#eee' : '#333',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    languageDropdown: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: isDark ? '#555' : '#AFAFAF',
      borderRadius: 20,
      paddingVertical: 8,
      backgroundColor: isDark ? '#333' : '#E2E2E2',
      width: '100%',
      marginBottom: 16,
    },
    languageItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    langIcon: {
      width: 35,
      height: 35,
      resizeMode: 'contain',
    },
    languageText: {
      color: isDark ? '#fff' : '#921A40',
      fontWeight: 'bold',
      fontSize: 16,
    },
    textArea: {
      width: '100%',
      padding: 14,
      borderWidth: 1,
      borderColor: isDark ? '#555' : '#AFAFAF',
      borderRadius: 10,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
      textAlignVertical: 'top',
      marginBottom: 16,
      backgroundColor: isDark ? '#333' : 'transparent',
    },
    inputContainer: {
      width: '100%',
      position: 'relative',
      marginBottom: 28,
    },
    inputTextArea: {
      height: 120,
      width: '100%',
      padding: 14,
      borderWidth: 1,
      borderColor: isDark ? '#555' : '#AFAFAF',
      borderRadius: 10,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
      textAlignVertical: 'top',
      backgroundColor: isDark ? '#2A2A2A' : '#D9D9D9',
    },
    outputTextArea: {
      height: 120,
      width: '100%',
      padding: 14,
      borderWidth: 1,
      borderColor: isDark ? '#555' : '#AFAFAF',
      borderRadius: 10,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
      textAlignVertical: 'top',
      backgroundColor: isDark ? '#2A2A2A' : '#D9D9D9',
      marginBottom: 0,
    },
    translateButton: {
      backgroundColor: isDark ? '#1e1e1e' : '#921A40',
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 8,
      position: 'absolute',
      bottom: 10,
      right: 10,
      zIndex: 2,
    },
    translateButtonText: {
      color: '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 12,
    },
    outputContainer: {
      width: '100%',
      position: 'relative',
      marginBottom: 16,
    },
    outputIcons: {
      flexDirection: 'row',
      position: 'absolute',
      bottom: 10,
      right: 10,
      gap: 10,
    },
    iconButton: {
      backgroundColor: isDark ? '#444' : '#FFF',
      padding: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: isDark ? '#666' : '#DDD',
    },
    button: {
      backgroundColor: '#921A40',
      paddingVertical: 14,
      borderRadius: 20,
      width: '90%',
      alignItems: 'center',
      marginTop: 8,
      alignSelf: 'center',
      opacity: 0.7,
    },
    buttonText: {
      color: '#FFFFFF',
      fontWeight: '900',
      fontSize: 16,
    },
    iconWithText: {
      alignItems: 'center',
    },
  });
