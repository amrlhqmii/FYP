import React, { useRef, useContext, useEffect, useState } from 'react';
import {
  Text,
  TouchableWithoutFeedback,
  Animated,
  View,
  StyleSheet,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemeContext } from './ThemeContext';
import MaskedView from '@react-native-masked-view/masked-view';

interface Props {
  text?: string;
  onPress?: () => Promise<void> | void;
  loading?: boolean;
  isActive?: boolean;
  size?: number;
}

const AnimatedButtonAI: React.FC<Props> = ({
  text = 'AI',
  onPress,
  loading = false,
  isActive = false,
  size = 45,
}) => {
  const animation = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const fillScale = useRef(new Animated.Value(0)).current;
  const fillOpacity = useRef(new Animated.Value(0)).current;

  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark, size);

  // Glow animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
        Animated.timing(animation, {
          toValue: 0,
          duration: 800,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  // Spin for loader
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

  // Click Fill Effect
  const triggerFillEffect = () => {
    fillScale.setValue(0);
    fillOpacity.setValue(0.2);
    Animated.parallel([
      Animated.timing(fillScale, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(fillOpacity, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePress = async () => {
    if (loading) return;
    triggerFillEffect();
    if (onPress) await onPress();
  };

  const glowShadow = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 16],
  });

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <View style={styles.container}>
        {/* Glow Layer */}
        <Animated.View
          style={[
            styles.glow,
            {
              shadowRadius: glowShadow,
              shadowOpacity: 0.8,
              elevation: Platform.OS === 'android' ? glowShadow : 0,
            },
          ]}
        />

        {/* Border Gradient */}
        <LinearGradient
          colors={['#22d3ee', '#a855f7', '#fb923c']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientBorder}
        >
          {/* Inner Background */}
          <View style={styles.innerButton}>
            {/* Fill Effect */}
            <Animated.View
              style={[
                styles.fillOverlay,
                {
                  opacity: fillOpacity,
                  transform: [{ scale: fillScale }],
                },
              ]}
            />

            {/* Content */}
            <View style={styles.content}>
              {loading ? (
                <Animated.View
                  style={[
                    styles.loader,
                    {
                      transform: [{ rotate: spin }],
                      borderColor: '#fff',
                      borderTopColor: 'transparent',
                    },
                  ]}
                />
              ) : (
                <>
                  <MaskedView
                    maskElement={
                      <Text style={[styles.text, { backgroundColor: 'transparent' }]}>
                        {text}
                      </Text>
                    }
                  >
                    <LinearGradient
                      colors={['#22d3ee', '#a855f7', '#fb923c']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <Text style={[styles.text, { opacity: 0 }]}>{text}</Text>
                    </LinearGradient>
                  </MaskedView>
                </>
              )}
            </View>
          </View>
        </LinearGradient>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default AnimatedButtonAI;

// 🌀 Styles
const getStyles = (isDark: boolean, size: number) =>
  StyleSheet.create({
    container: {
      width: size,
      height: size,
      alignItems: 'center',
      justifyContent: 'center',
    },
    glow: {
      position: 'absolute',
      width: size + 12,
      height: size + 12,
      borderRadius: 12,
      backgroundColor: 'transparent',
      shadowColor: '#a855f7',
    },
    gradientBorder: {
      width: size,
      height: size,
      padding: 2,
      borderRadius: 12,
    },
    innerButton: {
      flex: 1,
      borderRadius: 10,
      backgroundColor: isDark ? '#0A0A0A' : '#f5f5f5',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    fillOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(168,85,247,0.3)',
      borderRadius: 12,
    },
    content: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    text: {
      fontSize: 16,
      fontWeight: 'bold',
      textTransform: 'uppercase',
    },
    loader: {
      width: size * 0.4,
      height: size * 0.4,
      borderWidth: 2,
      borderRadius: size * 0.2,
    },
  });
