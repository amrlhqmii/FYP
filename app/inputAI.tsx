import React, { useState, useContext, useEffect, useRef  } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Text, View, Image, Keyboard, TouchableWithoutFeedback, Platform, Animated  } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { FontAwesome5 } from '@expo/vector-icons'; // Make sure to import FontAwesome5
import * as Clipboard from 'expo-clipboard';
import { ToastAndroid, BackHandler  } from 'react-native';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import { Share } from 'react-native';
import { collection, query, where, getDocs, addDoc, serverTimestamp  } from 'firebase/firestore';
import { db } from '@/firebaseConfig'; // adjust path to your firebase config
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';

export default function TranslationScreen() {

	const { theme } = useContext(ThemeContext);
	const isDark = theme === 'dark';
	const styles = getStyles(isDark);

	const [isKelantanToMalay, setIsKelantanToMalay] = useState(true);
	const [inputText, setInputText] = useState('');
	const [outputText, setOutputText] = useState('');
	const [showKelantanToMalay, setShowKelantanToMalay] = useState(true);
	const [showMalayToKelantan, setShowMelayuKeDialekKelantan] = useState(false);


	const saveTranslationToFirestore = async (inputText: string, translatedText: string, direction: unknown) => {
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

	const [animatedOutput, setAnimatedOutput] = useState('');
	const loopIntervalRef = useRef<NodeJS.Timeout | null>(null);
	const loopTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const [loading, setLoading] = useState(false);

	const startBusyLoop = () => {
		let index = 0;
		let currentText = '';
		const fullText = 'Translating...';
		const typingSpeed = 300; // Faster typing (was 500ms)
		const maxLoops = 1; // Only one loop

		const typeLoop = () => {
			currentText = '';
			index = 0;

			loopIntervalRef.current = setInterval(() => {
				currentText += fullText[index];
				setAnimatedOutput(currentText);
				index++;

				if (index >= fullText.length) {
					clearInterval(loopIntervalRef.current!);

					// Clear output box after 1 second (was 2s)
					setTimeout(() => {
						setAnimatedOutput('');
					}, 1000);
				}
			}, typingSpeed);
		};

		typeLoop();
	};

	const stopBusyLoop = () => {
		if (loopIntervalRef.current) {
			clearInterval(loopIntervalRef.current);
			loopIntervalRef.current = null;
		}
		if (loopTimeoutRef.current) {
			clearTimeout(loopTimeoutRef.current);
			loopTimeoutRef.current = null;
		}
		setAnimatedOutput(''); // Clear the animated text
	};

	const LoadingDots = ({ color = isDark ? '#fff' : '#000' }) => {
		const dot1 = useRef(new Animated.Value(0)).current;
		const dot2 = useRef(new Animated.Value(0)).current;
		const dot3 = useRef(new Animated.Value(0)).current;
		const dot4 = useRef(new Animated.Value(0)).current;

		useEffect(() => {
			const animateDot = (dot: Animated.Value, delay: number) => {
			Animated.loop(
				Animated.sequence([
				Animated.timing(dot, { toValue: 1, duration: 300, delay, useNativeDriver: true }),
				Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
				])
			).start();
			};

			animateDot(dot1, 0);
			animateDot(dot2, 150);
			animateDot(dot3, 300);
			animateDot(dot4, 450);
		}, []);

		const dots = [dot1, dot2, dot3, dot4];
		const gradientColors = ['#22d3ee', '#a855f7', '#fb923c']; // Match your app's gradient

		return (
			<View style={styles.loaderContainer}>
			{dots.map((dot, index) => (
				<Animated.View
				key={index}
				style={[
					styles.loaderDotContainer,
					{ transform: [{ scale: dot }] },
				]}
				>
				<MaskedView
					maskElement={
					<View style={styles.loaderDot} />
					}
				>
					<LinearGradient
					colors={gradientColors}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 1 }}
					style={styles.loaderDot}
					/>
				</MaskedView>
				</Animated.View>
			))}
			</View>
		);
	};

	const { KelantanLingoML } = NativeModules;
	const handleAITranslate = async () => {
		if (!inputText || typeof inputText !== 'string') {
			console.warn('Invalid inputText:', inputText);
			return;
		}

		try {
			setLoading(true);

			let translatedText = '';
			const direction = isKelantanToMalay ? 'kelantan_to_malay' : 'malay_to_kelantan';

			try {
				translatedText = await KelantanLingoML.translateWithAI(inputText, isKelantanToMalay);
				console.log("Translation via TFLite:", translatedText);

				await saveTranslationToFirestore(inputText, translatedText, direction);
				setOutputText(translatedText);

			} catch (nativeError) {
				console.warn('TFLite translation failed, falling back to glossary:', nativeError);

				const result = await response.json();
				translatedText = result?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';

				if (translatedText) {
					setOutputText(translatedText);
				} else {
					console.warn('No translation received from glossary');
				}
				// 🔒 Always save to Firestore (for cloud translation)
				await saveTranslationToFirestore(inputText, translatedText, direction);
			}

		} catch (error) {
			console.error('Overall AI Translation error:', error);
			const direction = isKelantanToMalay ? 'kelantan_to_malay' : 'malay_to_kelantan';
			await saveTranslationToFirestore(inputText, '', direction); // Save even on error
		} finally {
			setLoading(false);
		}
	};


	const toggleLanguage = () => {
		setIsKelantanToMalay(!isKelantanToMalay);
		setShowKelantanToMalay(!showKelantanToMalay);
		setShowMelayuKeDialekKelantan(!showMalayToKelantan);
		setInputText('');
		setOutputText('');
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
					<LinearGradient
					colors={['#22d3ee', '#a855f7', '#fb923c']}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={styles.languageDropdownGradient}
					>
					<TouchableOpacity style={styles.languageDropdownInner} onPress={toggleLanguage}>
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
						<View style={styles.iconWrapper}>
							{/* Gradient-filled icon */}
							<MaskedView
								maskElement={
								<FontAwesome5
									name="arrows-alt-h"
									size={18}
									color="black"
									style={{ backgroundColor: 'transparent' }}
								/>
								}
							>
								<LinearGradient
								colors={['#22d3ee', '#a855f7', '#fb923c']}
								start={{ x: 0, y: 0 }}
								end={{ x: 1, y: 1 }}
								>
								<FontAwesome5
									name="arrows-alt-h"
									size={18}
									color="transparent"
								/>
								</LinearGradient>
							</MaskedView>
						</View>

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
					</LinearGradient>

				</View>

				{showKelantanToMalay && (
				<View style={styles.dialekKelantanKeMelayu}>
					
					{/* Input with Gradient Border + Glow */}
					<LinearGradient
					colors={['#22d3ee', '#a855f7', '#fb923c']}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={styles.gradientBorder}
					>
					<View style={styles.innerInputWrapper}>
						<TextInput
						multiline
						placeholder={i18n.t('taip_di_sini')}
						placeholderTextColor={isDark ? '#aaa' : '#888'}
						style={styles.inputTextArea}
						value={inputText}
						onChangeText={setInputText}
						/>
						<TouchableOpacity
						style={styles.translateButton}
						onPress={handleAITranslate}
						>
						<Text style={styles.translateButtonText}>
							{i18n.t('terjemah')}
						</Text>
						</TouchableOpacity>
					</View>
					</LinearGradient>

					{/* Output with Gradient Border + Glow */}
					<LinearGradient
					colors={['#22d3ee', '#a855f7', '#fb923c']}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={styles.gradientBorder}
					>
					<View style={styles.innerInputWrapper}>
						{loading ? (
							<LoadingDots />
						) : (
						<TextInput
						multiline
						placeholder={i18n.t('terjemahan_AI_akan_dipaparkan_di_sini')}
						placeholderTextColor={isDark ? '#aaa' : '#888'}
						editable={false}
						style={styles.outputTextArea}
						value={loading ? '' : outputText}
						onChangeText={setOutputText}
						/>
						)}
						<View style={styles.outputIcons}>
						<TouchableOpacity style={styles.iconButton} onPress={handleShare}>
							<Feather
							name="share"
							size={18}
							color={isDark ? '#fff' : '#921A40'}
							/>
						</TouchableOpacity>
						<TouchableOpacity
							style={styles.iconButton}
							onPress={async () => {
							await Clipboard.setStringAsync(outputText);
							ToastAndroid.show('Copied to clipboard!', ToastAndroid.SHORT);
							}}
						>
							<Feather
							name="copy"
							size={18}
							color={isDark ? '#fff' : '#921A40'}
							/>
						</TouchableOpacity>
						</View>
					</View>
					</LinearGradient>
				</View>
				)}

				{showMalayToKelantan && (
  					<View style={styles.melayuKeDialekKelantan}>
						{/* Input */}
						<LinearGradient
						colors={['#22d3ee', '#a855f7', '#fb923c']}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 0 }}
						style={styles.gradientBorder}
						>
							<View style={styles.innerInputWrapper}>
								<TextInput
								multiline
								placeholder={i18n.t('taip_di_sini')}
								placeholderTextColor={isDark ? '#aaa' : '#888'}
								style={styles.inputTextArea}
								value={inputText}
								onChangeText={setInputText}
								/>

								<TouchableOpacity
								style={styles.translateButton}
								onPress={handleAITranslate}
								>
								<Text style={styles.translateButtonText}>
									{i18n.t('terjemah')}
								</Text>
								</TouchableOpacity>
							</View>
						</LinearGradient>


						{/* Output Container */}
						<LinearGradient
						colors={['#22d3ee', '#a855f7', '#fb923c']}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 0 }}
						style={styles.gradientBorder}
						>
						<View style={styles.innerInputWrapper}>
							{loading ? (
								<LoadingDots />
							) : (
							<TextInput
							multiline
							placeholder={i18n.t('terjemahan_AI_akan_dipaparkan_di_sini')}
							placeholderTextColor={isDark ? '#aaa' : '#888'}
							editable={false}
							style={styles.outputTextArea}
							value={loading ? '' : outputText}
							onChangeText={setOutputText}
							/>
							)}
							<View style={styles.outputIcons}>
							<TouchableOpacity style={styles.iconButton} onPress={handleShare}>
								<Feather name="share" size={18} color={isDark ? '#fff' : '#921A40'} />
							</TouchableOpacity>

							<TouchableOpacity
								style={styles.iconButton}
								onPress={async () => {
								await Clipboard.setStringAsync(outputText);
								ToastAndroid.show('Copied to clipboard!', ToastAndroid.SHORT);
								}}
							>
								<Feather name="copy" size={18} color={isDark ? '#fff' : '#921A40'} />
							</TouchableOpacity>
							</View>
						</View>
						</LinearGradient>

					</View>
				)}
				<MaskedView
				maskElement={
					<Text style={[styles.footerText, { backgroundColor: 'transparent' }]}>
						{i18n.t('AI_by_mesolitica')}
					</Text>
				}
				>
					<LinearGradient
						colors={['#22d3ee', '#a855f7', '#fb923c']} // Matching button gradient
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 0 }}
					>
						<Text style={[styles.footerText, { opacity: 0 }]}>
						{i18n.t('AI_by_mesolitica')}
						</Text>
					</LinearGradient>
				</MaskedView>
			</View>
		</TouchableWithoutFeedback>
		
	);
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({

	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between', // 🔥 pushes content to far left and far right
		marginBottom: 20,
		paddingHorizontal: 1, // optional spacing
	},
	languageDropdownGradient: {
	borderRadius: 20,
	padding: 2,
	marginBottom: 16,
	width: '100%',
	shadowColor: '#a855f7',
	shadowOffset: { width: 0, height: 0 },
	shadowOpacity: 0.7,
	shadowRadius: 10,
	elevation: 8, // Android glow
	},

	languageDropdownInner: {
	flexDirection: 'row',
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: 18,
	paddingVertical: 8,
	paddingHorizontal: 12,
	backgroundColor: isDark ? '#202020' : '#FFFFFF',
	width: '100%',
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
	footerText: {
		textAlign: 'center',
		fontSize: 12,
		fontWeight: 'bold',
		marginBottom: 10,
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
	  iconWrapper: {
    marginHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  glow: {
    ...Platform.select({
      ios: {
        shadowColor: '#a855f7',
        shadowOpacity: 0.8,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 0 },
      },
      android: {
        elevation: 10,
      },
    }),
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#a855f730', // Slightly transparent to simulate glow
  },
  loaderContainer: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  height: 250, // Match your output box height
	},
	loaderDotContainer: {
	marginHorizontal: 4,
	},
	loaderDot: {
	width: 14,
	height: 14,
	borderRadius: 7,
	backgroundColor: 'black', // This will be masked by the gradient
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
	  justifyContent: 'center', 
	  minHeight: 18,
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
      borderWidth: 1,
      borderColor: isDark ? '#555' : '#AFAFAF',
      borderRadius: 10,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
      textAlignVertical: 'top',
      marginBottom: 16,
      backgroundColor: isDark ? '#202020' : 'transparent',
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
      borderWidth: 1,
      borderColor: isDark ? '#555' : '#AFAFAF',
      borderRadius: 10,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
      textAlignVertical: 'top',
      backgroundColor: isDark ? '#202020' : '#D9D9D9',
    },
	gradientBorder: {
  padding: 2,
  borderRadius: 12,
  marginBottom: 28,
  width: '100%',
  shadowColor: '#a855f7',
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.7,
  shadowRadius: 10,
  elevation: 8, // Android glow
},

innerInputWrapper: {
  borderRadius: 10,
  overflow: 'hidden',
  backgroundColor: isDark ? '#202020' : '#fff',
},
    outputTextArea: {
      height: 250,
      width: '100%',
      padding: 14,
      borderWidth: 1,
      borderColor: isDark ? '#555' : '#AFAFAF',
      borderRadius: 10,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
      textAlignVertical: 'top',
      backgroundColor: isDark ? '#202020' : '#D9D9D9',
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
      backgroundColor: isDark ? '#444' : '#921A40',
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
	gradientButton: {
		borderRadius: 8,
		padding: 2,
		alignSelf: 'flex-end',
		shadowColor: '#a855f7',
		shadowOffset: { width: 0, height: 0 },
		shadowOpacity: 0.7,
		shadowRadius: 8,
		elevation: 6,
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