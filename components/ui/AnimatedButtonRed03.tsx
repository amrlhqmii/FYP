import React, { useRef, useContext } from 'react';
import {
  Text,
  TouchableWithoutFeedback,
  Animated,
  View,
  StyleSheet,
} from 'react-native';
import { ThemeContext } from './ThemeContext'; // Adjust this path if needed

interface Props {
  text: string;
  onPress?: () => void;
}

const AnimatedButton: React.FC<Props> = ({ text, onPress }) => {
  const animation = useRef(new Animated.Value(0)).current;
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  const handlePressIn = () => {
    Animated.timing(animation, {
      toValue: 1,
      duration: 50,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(animation, {
      toValue: 0,
      duration: 50,
      useNativeDriver: true,
    }).start(() => {
      if (onPress) onPress();
    });
  };

  const translateY = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [-5, 0],
  });

  return (
    <TouchableWithoutFeedback onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <View style={styles.outerButton}>
        <Animated.View style={[styles.innerButton, { transform: [{ translateY }] }]}>
          <Text style={styles.buttonText}>{text}</Text>
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default AnimatedButton;

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    outerButton: {
      borderRadius: 20,
      backgroundColor: isDark ? '#921A40' : '#921A40',
      padding: 2,
      width: '100%',
      alignSelf: 'center',
      marginTop: 30,

      // Shadow for iOS
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,

      // Elevation for Android
      elevation: 5,
    },

    innerButton: {
      borderRadius: 20,
      backgroundColor: isDark ? '#c75b7a' : '#c75b7a',
      borderWidth: 1,
      borderColor: isDark ? '#921A40' : '#921A40',
      paddingVertical: 14,
      alignItems: 'center',
    },

    buttonText: {
      color: isDark ? '#FFFFFF' : '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 15,
    },
  });
