import React from 'react';
import { View, Text, Dimensions  } from 'react-native';
import { BaseToast, ToastConfig } from 'react-native-toast-message';

const toastConfig = (isDark: boolean): ToastConfig => {
  const backgroundColor = isDark ? '#1E1E1E' : '#FFFFFF';  // ✅ Dark bg for dark mode
  const textColor = isDark ? '#FFFFFF' : '#921A40';        // ✅ Light text on dark bg
  const shadowColor = '#000';

  return {
    success: ({ text1, text2 }) => (
      <View
        style={{
          position: 'absolute',
          top: Dimensions.get('window').height / 2 - 60,
          left: 20,
          right: 20,
          backgroundColor,
          borderRadius: 16,
          padding: 20,
          alignItems: 'center',
          shadowColor,
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 5,
          zIndex: 9999,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: textColor }}>{text1}</Text>
        <Text style={{ fontSize: 16, color: textColor, marginTop: 8 }}>{text2}</Text>
      </View>
    ),

    error: ({ text1, text2 }) => (
      <View
        style={{
          position: 'absolute',
          top: Dimensions.get('window').height / 2 - 60,
          left: 20,
          right: 20,
          backgroundColor,
          borderRadius: 16,
          padding: 20,
          alignItems: 'center',
          shadowColor,
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 5,
          zIndex: 9999,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: textColor }}>{text1}</Text>
        <Text style={{ fontSize: 16, color: textColor, marginTop: 8 }}>{text2}</Text>
      </View>
    ),

    info: ({ text1, text2 }) => (
      <View
        style={{
          position: 'absolute',
          top: Dimensions.get('window').height / 2 - 60,
          left: 20,
          right: 20,
          backgroundColor,
          borderRadius: 10,
          padding: 20,
          alignItems: 'center',
          shadowColor,
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 5,
          zIndex: 9999,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: textColor }}>{text1}</Text>
        <Text style={{ fontSize: 16, color: textColor, marginTop: 8 }}>{text2}</Text>
      </View>
    ),
  };
};

export default toastConfig;
