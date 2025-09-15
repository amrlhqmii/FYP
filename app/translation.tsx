import React, { useState, useContext, useEffect, useRef  } from 'react';
import { StyleSheet, TouchableOpacity, Text, View, Keyboard, TouchableWithoutFeedback, Animated  } from 'react-native';
import { Ionicons, } from '@expo/vector-icons';
import { BackHandler  } from 'react-native';
import { useRouter } from 'expo-router';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import AnimatedButtonAI from '../components/ui/AnimatedButtonAI';
import InputAI from './inputAI';
import InputDefault from './inputDefault';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';

export default function TranslationScreen() {
	const router = useRouter();
	const [useAI, setUseAI] = useState(false);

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

	const AnimatedSwitcher = () => {
		const [visibleComponent, setVisibleComponent] = useState<'AI' | 'Default'>(
			useAI ? 'AI' : 'Default'
		);
		const opacity = useRef(new Animated.Value(1)).current;

		useEffect(() => {
			// Fade out current
			Animated.timing(opacity, {
				toValue: 0,
				duration: 300,
				useNativeDriver: true,
			}).start(() => {
				// Switch component
				setVisibleComponent(useAI ? 'AI' : 'Default');

				// Fade in new
				Animated.timing(opacity, {
					toValue: 1,
					duration: 300,
					useNativeDriver: true,
				}).start();
			});
		}, [useAI]);

		return (
			<Animated.View style={{ opacity }}>
				{visibleComponent === 'AI' ? <InputAI /> : <InputDefault />}
			</Animated.View>
		);
	};

	return (
		<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
			<View style={styles.container}>
				<TouchableOpacity style={styles.backArrow} onPress={() => router.push('/pilihan')}>
					<Ionicons name="arrow-back" size={24} color={isDark ? '#FFF' : '#921A40'} />
				</TouchableOpacity>
				<View style={styles.header}>

				{useAI ? (
					<View style={{ position: 'relative', alignItems: 'center' }}>
					{/* Glow Shadow Text Behind */}
					<Text
						style={[
						styles.title,
						{
							position: 'absolute',
							color: '#fff',
							opacity: 0.3,
							textShadowColor: '#a855f7',
							textShadowOffset: { width: 0, height: 0 },
							textShadowRadius: 12,
						},
						]}
					>
						{i18n.t('terjemahan_AI')}
					</Text>

					{/* Masked Gradient Text in Front */}
					<MaskedView
						maskElement={
						<Text style={[styles.title, { backgroundColor: 'transparent' }]}>
							{i18n.t('terjemahan_AI')}
						</Text>
						}
					>
						<LinearGradient
						colors={['#22d3ee', '#a855f7', '#fb923c']}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 0 }}
						>
						<Text style={[styles.title, { opacity: 0 }]}>{i18n.t('terjemahan_AI')}</Text>
						</LinearGradient>
					</MaskedView>
					</View>

					) : (
					<Text style={styles.title}>{i18n.t('terjemahan')}</Text>
				)}
				
					<AnimatedButtonAI
					text="AI"
					onPress={() => {
						setUseAI(prev => !prev);
					}}
					loading={false}
					isActive={useAI}
					/>
				</View>
				
				<AnimatedSwitcher />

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
		justifyContent: 'space-between', // 🔥 pushes content to far left and far right
		marginBottom: 20,
		paddingHorizontal: 1, // optional spacing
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
      justifyContent: 'flex-start',
      position: 'relative',
    },
  });