import React, { useRef, useContext } from 'react';
import {
  Text,
  TouchableWithoutFeedback,
  Animated,
  View,
  StyleSheet,
  Image,
  ImageSourcePropType,
} from 'react-native';
import { ThemeContext } from './ThemeContext';

interface Props {
  text: string;
  onPress?: () => void;
  icon: ImageSourcePropType;
  textStyle?: object;
}

const AnimatedSocialButton: React.FC<Props> = ({ text, onPress, icon, textStyle }) => {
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
          <View style={styles.content}>
            <Image source={icon} style={styles.icon} resizeMode="contain" />
            <Text style={[styles.buttonText, textStyle]}>{text}</Text>
          </View>
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default AnimatedSocialButton;

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
  outerButton: {
    borderRadius: 20,
    backgroundColor: isDark ? '#444' : '#b8b8b8',
    padding: 2,
    flex: 1,
    marginHorizontal: 10,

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
    backgroundColor: isDark ? '#1e1e1e' : '#ffffff',
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: isDark ? '#555' : '#b8b8b8',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  buttonText: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: 16,
  },
});
