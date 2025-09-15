import React, { useRef, useContext, useEffect } from 'react';
import {
  Text,
  TouchableWithoutFeedback,
  Animated,
  View,
  StyleSheet,
} from 'react-native';
import { ThemeContext } from './ThemeContext';

interface Props {
  text: string;
  onPress?: () => Promise<void> | void;
  loading?: boolean;
}

const AnimatedButtonRed: React.FC<Props> = ({ text, onPress, loading = false }) => {
  const animation = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  const handlePressIn = () => {
    if (loading) return;
    Animated.timing(animation, {
      toValue: 1,
      duration: 50,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = async () => {
    if (loading) return;

    Animated.timing(animation, {
      toValue: 0,
      duration: 50,
      useNativeDriver: true,
    }).start();

    if (onPress) await onPress();
  };

  // 🔁 Spin animation for loader
  useEffect(() => {
    if (loading) {
      Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      spinAnim.stopAnimation();
      spinAnim.setValue(0);
    }
  }, [loading]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const translateY = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [-5, 0],
  });

  return (
    <TouchableWithoutFeedback
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={loading}
    >
      <View style={styles.outerButton}>
        <Animated.View style={[styles.innerButton, { transform: [{ translateY }] }]}>
          {loading ? (
            <Animated.View style={[styles.loader, { transform: [{ rotate: spin }] }]} />
          ) : (
            <Text style={styles.buttonText}>{text}</Text>
          )}
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default AnimatedButtonRed;


const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    outerButton: {
      borderRadius: 20,
      backgroundColor: isDark ? '#921A40' : '#921A40',
      padding: 2,
      width: '90%',
      alignSelf: 'center',
      marginTop: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 5,
    },
    innerButton: {
      borderRadius: 20,
      backgroundColor: isDark ? '#c75b7a' : '#c75b7a',
      borderWidth: 1,
      borderColor: isDark ? '#921A40' : '#921A40',
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
    },
    buttonText: {
      color: '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 15,
    },
    loader: {
      width: 20,
      height: 20,
      borderWidth: 2,
      borderRadius: 10,
      borderColor: '#fff',
      borderTopColor: 'transparent',
    },

    buttonText: {
      color: isDark ? '#FFFFFF' : '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 15,
    },
  });
