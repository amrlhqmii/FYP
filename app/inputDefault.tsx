import React, { useState, useContext, useEffect  } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Text, View, Image, Keyboard, TouchableWithoutFeedback  } from 'react-native';
import { FontAwesome, Feather, MaterialIcons, FontAwesome5  } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { ToastAndroid, BackHandler  } from 'react-native';
import { Modal, Pressable } from 'react-native';
import { Audio } from 'expo-av';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import Toast from 'react-native-toast-message';
import { Share } from 'react-native';
import audioMap from '@/assets/audio/audioMap';
import Voice from '@react-native-voice/voice';
import translationData from '@/assets/data/translations';
import { getAuth } from 'firebase/auth';
import { collection, query, where, getDocs, addDoc, serverTimestamp  } from 'firebase/firestore';
import { db } from '@/firebaseConfig'; // adjust path to your firebase config

export default function TranslationScreen() {

	const { theme } = useContext(ThemeContext);
	const isDark = theme === 'dark';
	const styles = getStyles(isDark);

	const [isKelantanToMalay, setIsKelantanToMalay] = useState(true);
	const [modalInfoVisible, setModalInfoVisible] = useState(false); // to control modal
	const [modalStarVisible, setModalStarVisible] = useState(false);
	const [inputText, setInputText] = useState('');
	const [outputText, setOutputText] = useState('');
	const [sound, setSound] = useState<Audio.Sound | null>(null);
	const [showKelantanToMalay, setShowKelantanToMalay] = useState(true);
	const [showMalayToKelantan, setShowMelayuKeDialekKelantan] = useState(false);
	const [contohAyat, setContohAyat] = useState('');
	const [currentTranslation, setCurrentTranslation] = useState(null);
	const [isRecording, setIsRecording] = useState(false);

	useEffect(() => {
	Voice.onSpeechStart = () => console.log('Speech started');
	Voice.onSpeechEnd = () => console.log('Speech ended');
	Voice.onSpeechResults = (e) => {
		const spokenText = e.value?.[0] || '';
		setInputText(spokenText); // Update TextInput with voice result
	};

	return () => {
		Voice.destroy().then(Voice.removeAllListeners);
	};
	}, []);

	const startRecording = async () => {
		try {
			setIsRecording(true);
			await Voice.start('ms-MY'); // Bahasa Melayu
		} catch (error) {
			console.error('Voice start error:', error);
		}
	};

	const stopRecording = async () => {
		try {
			await Voice.stop();
			setIsRecording(false);
		} catch (error) {
			console.error('Voice stop error:', error);
		}
	};

	const handleMicPress = () => {
		if (isRecording) {
			stopRecording();
		} else {
			startRecording();
		}
	};

	const saveTranslationToFirestore = async (inputText, translatedText, direction) => {
		try {
			const q = query(
				collection(db, 'user_translations'),
				where('input_text', '==', inputText.trim()),
				where('translation_direction', '==', direction)
			);
			const snapshot = await getDocs(q);

			if (snapshot.empty) {
				await addDoc(collection(db, 'user_translations'), {
					input_text: inputText.trim(),
					translated_text: translatedText,
					translation_direction: direction,
					timestamp: serverTimestamp()
				});
				console.log('✅ Saved to Firestore');
			} else {
				console.log('ℹ️ Duplicate found — skipping Firestore save');
			}
		} catch (error) {
			console.error('❌ Failed to save to Firestore:', error);
		}
	};

	const handleTranslate = async () => {
		if (!inputText || typeof inputText !== 'string') {
			console.warn('Invalid inputText:', inputText);
			return;
		}

		const lowerInput = inputText.trim().toLowerCase();
		const allTranslations = Object.values(translationData).flat();

		// Reset star icon
		setIsFavorited(false);

		const isKM = showKelantanToMalay;
		const isMK = showMalayToKelantan;

		let matchedTranslation = null;

		// 1. Full sentence match first
		for (const entry of allTranslations) {
			const malay = entry.melayu_moden?.toLowerCase();
			const kelantan = entry.dialek_kelantan?.toLowerCase();

			if ((isKM && kelantan === lowerInput) || (isMK && malay === lowerInput)) {
				matchedTranslation = entry;
				break;
			}
		}

		if (matchedTranslation) {
			const result = isMK
				? `${matchedTranslation.dialek_kelantan}\n\n[${matchedTranslation.fonetik}]`
				: matchedTranslation.melayu_moden;

			setOutputText(result.toLowerCase());
			setCurrentTranslation(matchedTranslation);

			const direction = isKM ? 'Kelantan→Malay' : 'Malay→Kelantan';
			await saveTranslationToFirestore(inputText, result.toLowerCase(), direction);
			return;
		}

		const words = lowerInput.split(/\s+/);
		const translatedWords = [];
		let anyWordMatched = false;

		for (const word of words) {
			const entry = allTranslations.find((item) => {
				const malay = item.melayu_moden?.toLowerCase();
				const kelantan = item.dialek_kelantan?.toLowerCase();
				return isKM ? kelantan === word : malay === word;
			});

			if (entry) {
				const translatedWord = isMK ? entry.dialek_kelantan : entry.melayu_moden;
				translatedWords.push(translatedWord.toLowerCase());
				anyWordMatched = true;
			} else {
				translatedWords.push(word);
			}
		}

		if (anyWordMatched) {
			const translatedText = translatedWords.join(' ').toLowerCase();
			setOutputText(translatedText);
			setCurrentTranslation(null);

			const direction = isKM ? 'Kelantan→Malay' : 'Malay→Kelantan';
			await saveTranslationToFirestore(inputText, translatedText, direction);
			return;
		}

		// 3. No match found at all
		const direction = isKM ? 'Kelantan→Malay' : 'Malay→Kelantan';
		const fallbackText = i18n.t('tiada_terjemahan_dijumpai');

		setOutputText(fallbackText);
		setCurrentTranslation(null);

		await saveTranslationToFirestore(inputText, fallbackText, direction);
	};

	const handleContohAyat = () => {
		if (!inputText || typeof inputText !== 'string') {
			setContohAyat(i18n.t('tiada_contoh_ayat_dijumpai'));
			setModalInfoVisible(true);
			return;
		}

		const allWords = Object.values(translationData).flat();
		const words = inputText.split(' ').map(w => w.toLowerCase().trim());

		let ayat = '';
		const isKM = showKelantanToMalay; // Dialek Kelantan → Bahasa Melayu
		const isMK = showMalayToKelantan; // Bahasa Melayu → Dialek Kelantan

		for (const word of words) {
			const matchedEntry = allWords.find(entry => {
				const malay = entry?.melayu_moden?.toLowerCase();
				const kelantan = entry?.dialek_kelantan?.toLowerCase();
				return isKM ? kelantan === word : malay === word;
			});

			if (matchedEntry) {
				if (isMK && matchedEntry.contoh_ayat_dialek_kelantan) {
					ayat = matchedEntry.contoh_ayat_dialek_kelantan;
					break;
				}
				if (isKM && matchedEntry.contoh_ayat_melayu_moden) {
					ayat = matchedEntry.contoh_ayat_melayu_moden;
					break;
				}
			}
		}

		if (!ayat) {
			ayat = i18n.t('tiada_contoh_ayat_dijumpai');
		}


		setContohAyat(ayat);
		setModalInfoVisible(true);
	};

	const toggleLanguage = () => {
		setIsKelantanToMalay(!isKelantanToMalay);
		setShowKelantanToMalay(!showKelantanToMalay);
		setShowMelayuKeDialekKelantan(!showMalayToKelantan);
		setInputText('');
		setOutputText('');

	};

	const [isFavorited, setIsFavorited] = useState(false);
	useEffect(() => {
	setIsFavorited(false);
	}, [currentTranslation]);

	const handleAddFavorite = async () => {
		const auth = getAuth();
		const user = auth.currentUser;

		if (!user) {
			Toast.show({
			type: 'error',
			text1: i18n.t('please_login_first'),
			visibilityTime: 1500,
			});
			return;
		}

		if (!currentTranslation || !outputText.trim()) {
			Toast.show({
			type: 'error',
			text1: i18n.t('sentence_not_valid'),
			visibilityTime: 1500,
			});
			return;
		}

		const wordDialek = currentTranslation.dialek_kelantan?.trim() || '';
		const wordMelayu = currentTranslation.melayu_moden?.trim() || '';
		const fonetik = currentTranslation.fonetik || '';
		const contohKelantan = currentTranslation.contoh_ayat_dialek_kelantan || '';
		const contohMelayu = currentTranslation.contoh_ayat_melayu_moden || '';

		// Translation direction
		const favoritedFrom = showMalayToKelantan ? 'melayu_moden' : 'dialek_kelantan';
		const outputWord = outputText.trim().replace(/\[.*?\]/g, '').trim();

		// Validate: if it's a sentence and no phonetics or glossary match, block it
		const isSentence =
			outputText.trim().split(/\s+/).length > 2 || outputText.trim().length > 30;
		const matchesKnownWord =
			outputWord.toLowerCase() === wordDialek.toLowerCase() ||
			outputWord.toLowerCase() === wordMelayu.toLowerCase();
		const hasPhonetics = !!fonetik;

		if (isSentence && !matchesKnownWord && !hasPhonetics) {
			Toast.show({
			type: 'error',
			text1: i18n.t('sentence_not_valid'),
			visibilityTime: 1500,
			});
			return;
		}

		try {
			const favRef = collection(db, 'users', user.uid, 'favorites');
			const q = query(
			favRef,
			where('outputWord', '==', outputWord),
			where('favoritedFrom', '==', favoritedFrom)
			);
			const snapshot = await getDocs(q);

			if (!snapshot.empty) {
			Toast.show({
				type: 'info',
				text1: `${outputWord} ${i18n.t('already_in_favorites')}`,
				visibilityTime: 1500,
			});
			return;
			}

			await addDoc(favRef, {
			outputWord,
			favoritedFrom,
			melayu_moden: wordMelayu,
			dialek_kelantan: wordDialek,
			fonetik,
			contoh_ayat_dialek_kelantan: contohKelantan,
			contoh_ayat_melayu_moden: contohMelayu,
			createdAt: new Date().toISOString(),
			});

			Toast.show({
			type: 'success',
			text1: `${outputWord} ${i18n.t('added_to_favorites')}`,
			visibilityTime: 1500,
			});

			setIsFavorited(true);
		} catch (error) {
			console.error('Error adding favorite:', error);
			Toast.show({
			type: 'error',
			text1: i18n.t('add_favorite_failed'),
			visibilityTime: 1500,
			});
		}
	};

	const playSound = async () => {
		if (!currentTranslation || !currentTranslation.dialek_kelantan) {
			Toast.show({
				type: 'error',
				text1: i18n.t('audio_not_available'),
				visibilityTime: 1500,
			});
			return;
		}

		const originalWord = currentTranslation.dialek_kelantan;

		// Normalize apostrophes and remove other special characters
		const cleanedWord = originalWord
			.replace(/[’‘']/g, '')            // remove all apostrophes
			.replace(/[^a-zA-Z0-9\s]/g, '')   // remove other special chars
			.replace(/\s+/g, ' ')             // normalize spaces
			.trim();

		// Capitalize only the first word
		const parts = cleanedWord.split(' ');
		const formattedWord = parts
			.map((word, index) =>
				index === 0
					? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
					: word.toLowerCase()
			)
			.join(' ');

		console.log('Formatted audio key:', formattedWord);

		const soundFile = audioMap[formattedWord];

		if (!soundFile) {
			Toast.show({
				type: 'error',
				text1: i18n.t('audio_not_available'),
				visibilityTime: 1500,
			});
			return;
		}

		try {
			const { sound } = await Audio.Sound.createAsync(soundFile);
			setSound(sound);
			await sound.playAsync();
		} catch (error) {
			console.log('Error playing sound:', error);
			Toast.show({
				type: 'error',
				text1: i18n.t('audio_playback_error'),
				visibilityTime: 1500,
			});
		}
	};

	const handleShare = async () => {
		try {
			const result = await Share.share({
			message: i18n.t('share_message'),
			});

			if (result.action === Share.sharedAction) {
			if (result.activityType) {
				console.log('Shared with activity type:', result.activityType);
			} else {
				console.log('Shared successfully');
			}
			} else if (result.action === Share.dismissedAction) {
			console.log('Share dismissed');
			}
		} catch (error) {
			console.error('Error while sharing:', error);
		}
	};

	return (
		<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
			<View style={styles.container}>

  				<View style={styles.dialekKelantanKeMelayu}>
					<TouchableOpacity style={styles.languageDropdown} onPress={toggleLanguage}>
						{/* First Language */}
						<View style={{ flex: 1, alignItems: 'flex-start' }}>
							<View style={styles.languageItem}>
								<Image
									source={
										isKelantanToMalay
										? require('@/assets/images/kelantan-circle.png')
										: require('@/assets/images/malaysia-circle.png')
									}
									style={[styles.langIcon, { marginRight: 12 }]}
								/>
								<Text style={styles.languageText}>
									{isKelantanToMalay ? i18n.t('dk') : i18n.t('bm')}
								</Text>
							</View>
						</View>

						{/* Swap Icon */}
						<FontAwesome5
							name="arrows-alt-h"
							size={14}
							color={isDark ? '#fff' : '#921A40'}
							style={{ marginHorizontal: 10 }}
						/>

						{/* Second Language */}
						<View style={{ flex: 1, alignItems: 'flex-end' }}>
							<View style={styles.languageItem}>
								<Text style={styles.languageText}>
									{isKelantanToMalay ? i18n.t('bm') : i18n.t('dk')}
								</Text>
								<Image
									source={
										isKelantanToMalay
										? require('@/assets/images/malaysia-circle.png')
										: require('@/assets/images/kelantan-circle.png')
									}
									style={[styles.langIcon, { marginLeft: 12 }]}
								/>
							</View>
						</View>
					</TouchableOpacity>
				</View>

				{showKelantanToMalay && (
  					<View style={styles.dialekKelantanKeMelayu}>
						{/* Input */}
						<View style={styles.inputContainer}>
							<TextInput
							multiline
							placeholder={i18n.t('taip_di_sini')}
							placeholderTextColor={isDark ? '#aaa' : '#888'}
							style={styles.inputTextArea}
							value={inputText} // Use the state variable for value
							onChangeText={setInputText} // Update the state when the text changes
							/>
							<TouchableOpacity
							style={styles.translateButton}
							onPress={handleTranslate}
							>
							<Text style={styles.translateButtonText}>{i18n.t('terjemah')}</Text>
							</TouchableOpacity>
						</View>

						{/* Output Container */}
						<View style={styles.outputContainer}>
							<TextInput
								multiline
								placeholder={i18n.t('terjemahan_akan_dipaparkan_di_sini')}
								placeholderTextColor={isDark ? '#aaa' : '#888'}
								editable={false}
								style={styles.outputTextArea}
 								value={outputText}
								onChangeText={setOutputText} 
							/>
							<View style={styles.outputIcons}>
								<TouchableOpacity style={styles.iconButton} onPress={handleShare}>
									<Feather name="share" size={18} color={isDark ? '#fff' : '#921A40'} />
								</TouchableOpacity>


								{/* Save to favorites */}
								<TouchableOpacity style={styles.iconButton} onPress={handleAddFavorite}>
								<FontAwesome
									name={isFavorited ? 'star' : 'star-o'}
									size={18}
									color={isDark ? '#fff' : '#921A40'}
								/>
								</TouchableOpacity>

								<Modal
									animationType="fade"
									transparent={true}
									visible={modalStarVisible}
									onRequestClose={() => setModalStarVisible(false)}
								>
									<View style={styles.modalOverlayStar}>
										<View style={styles.modalContent}>
											<Text style={styles.modalText}>{i18n.t('ditambah_ke_kegemaran')}</Text>
										</View>
									</View>
								</Modal>

								{/* Copy to clipboard */}
								<TouchableOpacity
									style={styles.iconButton}
									onPress={async () => {
										await Clipboard.setStringAsync(outputText); // replace with your translated text variable
										ToastAndroid.show('Copied to clipboard!', ToastAndroid.SHORT);
									}}
								>
									<Feather name="copy" size={18} color={isDark ? '#fff' : '#921A40'} />
								</TouchableOpacity>
								{/* Info */}
								<TouchableOpacity style={styles.iconButton} onPress={handleContohAyat}>
									<MaterialIcons name="info-outline" size={18} color={isDark ? '#fff' : '#921A40'}/>
								</TouchableOpacity>
								<Modal
									transparent
									visible={modalInfoVisible}
									animationType="fade"
									onRequestClose={() => setModalInfoVisible(false)}>
									<View style={styles.modalOverlayInfo}>
										<View style={styles.modalContainer}>
											<View style={styles.modalHeader}>
												<Text style={styles.modalTitle}>{i18n.t('contoh_ayat')}</Text>
												<Pressable style={styles.closeButton} onPress={() => setModalInfoVisible(false)}>
													<Text style={styles.closeButtonText}>✕</Text>
												</Pressable>
											</View>
											<Text style={styles.modalText}>{contohAyat}</Text>
										</View>
									</View>
								</Modal>
							</View>
						</View>
					</View>
				)}

				{showMalayToKelantan && (
  					<View style={styles.melayuKeDialekKelantan}>
						{/* Input */}
						<View style={styles.inputContainer}>
							<TextInput
							multiline
							placeholder={i18n.t('taip_di_sini')}
							placeholderTextColor={isDark ? '#aaa' : '#888'}
							style={styles.inputTextArea}
							value={inputText}
							onChangeText={setInputText}
							/>
{/* 
							<View style={styles.inputIconsLeft}>
								<TouchableOpacity style={styles.iconButton} onPress={handleMicPress}>
								<Feather name="mic" size={18} color={isDark ? '#fff' : '#921A40'} />
								</TouchableOpacity>
							</View> */}

							<TouchableOpacity
								style={styles.translateButton}
								onPress={handleTranslate}
								>
								<Text style={styles.translateButtonText}>{i18n.t('terjemah')}</Text>
							</TouchableOpacity>
						</View>

						{/* Output Container */}
						<View style={styles.outputContainer}>
							<TextInput
								multiline
								placeholder={i18n.t('terjemahan_akan_dipaparkan_di_sini')}
								placeholderTextColor={isDark ? '#aaa' : '#888'}
								editable={false}
								style={styles.outputTextArea}
 								value={outputText}
								onChangeText={setOutputText} // Update the state when the text changes

							/>
							<View style={styles.outputIcons}>
								{/* Speaker Icon */}
								<TouchableOpacity style={styles.iconButton} onPress={playSound}>
									<Feather name="volume-2" size={18} color={isDark ? '#fff' : '#921A40'} />
								</TouchableOpacity>
								{/* Share */}
								<TouchableOpacity style={styles.iconButton} onPress={handleShare}>
									<Feather name="share" size={18} color={isDark ? '#fff' : '#921A40'} />
								</TouchableOpacity>

								{/* Save to favorites */}
								<TouchableOpacity style={styles.iconButton} onPress={handleAddFavorite}>
								<FontAwesome
									name={isFavorited ? 'star' : 'star-o'}
									size={18}
									color={isDark ? '#fff' : '#921A40'}
								/>
								</TouchableOpacity>


								<Modal
									animationType="fade"
									transparent={true}
									visible={modalStarVisible}
									onRequestClose={() => setModalStarVisible(false)}
								>
									<View style={styles.modalOverlayStar}>
									<View style={styles.modalContent}>
										<Text style={styles.modalText}>{i18n.t('ditambah_ke_kegemaran')}</Text>
									</View>
									</View>
								</Modal>

								{/* Copy to clipboard */}
								<TouchableOpacity
									style={styles.iconButton}
									onPress={async () => {
										await Clipboard.setStringAsync(outputText); // replace with your translated text variable
										ToastAndroid.show('Copied to clipboard!', ToastAndroid.SHORT);
									}}
								>
									<Feather name="copy" size={18} color={isDark ? '#fff' : '#921A40'} />
								</TouchableOpacity>
								{/* Info */}
								<TouchableOpacity style={styles.iconButton} onPress={handleContohAyat}>
									<MaterialIcons name="info-outline" size={18} color={isDark ? '#fff' : '#921A40'} />
								</TouchableOpacity>
								<Modal
									transparent
									visible={modalInfoVisible}
									animationType="fade"
									onRequestClose={() => setModalInfoVisible(false)}>
									<View style={styles.modalOverlayInfo}>
										<View style={styles.modalContainer}>
											<View style={styles.modalHeader}>
												<Text style={styles.modalTitle}>{i18n.t('contoh_ayat')}</Text>
												<Pressable style={styles.closeButton} onPress={() => setModalInfoVisible(false)}>
													<Text style={styles.closeButtonText}>✕</Text>
												</Pressable>
											</View>
											<Text style={styles.modalText}>{contohAyat}</Text>
										</View>
									</View>
								</Modal>
							</View>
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
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between', 
		marginBottom: 20,
		paddingHorizontal: 1, 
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
		paddingHorizontal: 12,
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
	  marginTop: 6,
    },
	languageText: {
		fontSize: 15,
		color: isDark ? '#fff' : '#000',
		flexShrink: 1,
		textAlign: 'center', 
		textAlignVertical: 'center', 
		includeFontPadding: false, 
		lineHeight: 16, 
	},
    textArea: {
      width: '100%',
      padding: 14,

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
      height: 250,
      width: '100%',
      padding: 14,

      borderRadius: 10,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
      textAlignVertical: 'top',
      backgroundColor: isDark ? '#2A2A2A' : '#D9D9D9',
    },
    outputTextArea: {
      height: 250,
      width: '100%',
      padding: 14,
      borderRadius: 10,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
      textAlignVertical: 'top',
      backgroundColor: isDark ? '#2A2A2A' : '#D9D9D9',
      marginBottom: 0,
    },
	toggleContainer: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
		marginLeft: 'auto', // Push to right of header
		},
		toggleLabel: {
		color: '#921A40',
		fontSize: 14,
		marginRight: 4,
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

    },
    button: {
      backgroundColor: '#921A40',
      paddingVertical: 14,
      borderRadius: 20,
      width: '90%',
      alignItems: 'center',
      marginTop: 8,
    },
    buttonText: {
      color: '#FFFFFF',
      fontWeight: '900',
      fontSize: 16,
    },
    backgroundWau: {
      position: 'absolute',
      bottom: -30,
      left: 0,
      width: 1000,
      height: 1000,
      resizeMode: 'contain',
      zIndex: -1,
      opacity: 0.8,
    },
    modalOverlayInfo: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalOverlayStar: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContainer: {
      backgroundColor: '#921A40',
      padding: 14,
      borderRadius: 20,
      width: '80%',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    modalHeader: {
      width: '95%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    modalTitle: {
      color: '#FFF',
      fontSize: 16,
      fontWeight: 'bold',
    },
    closeButton: {
      backgroundColor: '#FFF',
      width: 20,
      height: 20,
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
    },
    closeButtonText: {
      color: '#921A40',
      fontSize: 14,
      fontWeight: 'bold',
      lineHeight: 16,
    },
    exampleText: {
      color: '#FFF',
      fontSize: 14,
      textAlign: 'left',
      lineHeight: 20,
    },
    modalContent: {
      backgroundColor: isDark ? '#333' : '#fff',
      padding: 20,
      borderRadius: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    modalText: {
      fontSize: 16,
      color: isDark ? '#fff' : '#FFF',
      textAlign: 'left',
    },
  });