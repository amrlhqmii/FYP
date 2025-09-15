// app/welcome.tsx
import { Image, StyleSheet, View, Text, TouchableOpacity, FlatList, Dimensions, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { useRouter } from 'expo-router';
import React, { useState, useRef, useMemo, useContext } from 'react';
import i18n from '../components/localization/i18n';
import { useLanguage } from '../components/localization/LanguageContext';
import { ThemeContext } from '../components/ui/ThemeContext';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const flatListRef = useRef(null);
  const { language } = useLanguage();
  const { theme } = useContext(ThemeContext);
  const isDarkMode = theme === 'dark';
  const styles = getStyles(isDarkMode);

  const slides = useMemo(() => [
    {
      id: '1',
      title: i18n.t('translation_1_title'),
      description: i18n.t('translation_1_desc'),
      image: require('../assets/images/tips01.png'),
    },
    {
      id: '2',
      title: i18n.t('translation_2_title'),
      description: i18n.t('translation_2_desc'),
      image: require('../assets/images/tips02.png'),
    },
    {
      id: '3',
      title: i18n.t('translation_3_title'),
      description: i18n.t('translation_3_desc'),
      image: require('../assets/images/tips03.png'),
    },
    {
      id: '4',
      title: i18n.t('translation_4_title'),
      description: i18n.t('translation_4_desc'),
      image: require('../assets/images/tips04.png'),
    },
  ], [language]);

  const handleScroll = (event: { nativeEvent: { contentOffset: { x: number } } }) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentSlide(slideIndex);
  };

  const goToNextSlide = () => {
    if (currentSlide < slides.length - 1) {
      flatListRef.current.scrollToIndex({ index: currentSlide + 1 });
    }
  };

  const handleSkipOrDone = () => {
    router.push('/choice');
  };

  const renderSlide = ({ item }) => (
    <View style={styles.slide}>
      <Image source={item.image} style={styles.slideImage} resizeMode="contain" />
      <Text style={styles.slideTitle}>{item.title}</Text>
      <Text style={styles.slideDescription}>{item.description}</Text>
    </View>
  );

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <FlatList
          ref={flatListRef}
          data={slides}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
        />

        <View style={styles.dotsContainer}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor: currentSlide === index
                    ? '#921A40'
                    : isDarkMode ? '#888' : '#E0E0E0',
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.bottomButtons}>
          <TouchableOpacity onPress={goToNextSlide} disabled={currentSlide === slides.length - 1}>
            <Text style={[styles.navButton, currentSlide === slides.length - 1 && { opacity: 0.3 }]}>
              {i18n.t('next')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleSkipOrDone}>
            <Text style={styles.navButton}>
              {currentSlide === slides.length - 1 ? i18n.t('done') : i18n.t('skip')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const getStyles = (isDarkMode: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDarkMode ? '#121212' : '#F5F5F5',
      alignItems: 'center',
      justifyContent: 'center',
      paddingBottom: 40,
    },
    slide: {
      width,
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    slideImage: {
      width: 250,
      height: 250,
      marginTop: 250,
      tintColor: '#921A40',
    },
    slideTitle: {
      fontSize: 24,
      fontWeight: '900',
      marginTop: 20,
      color: '#921A40',
      textAlign: 'center',
    },
    slideDescription: {
      fontSize: 16,
      color: isDarkMode ? '#CCC' : '#666',
      marginTop: 10,
      textAlign: 'center',
      paddingHorizontal: 20,
    },
    dotsContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginVertical: 20,
    },
    dot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      marginHorizontal: 6,
    },
    bottomButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '90%',
      paddingHorizontal: 20,
    },
    navButton: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#921A40',
    },
  });
