import React, { useState, useContext, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, Linking, ScrollView, StyleSheet, BackHandler } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import i18n from '../components/localization/i18n';
import { ThemeContext } from '../components/ui/ThemeContext';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';

export default function SubmitQuestionScreen() {
  const router = useRouter();

  useEffect(() => {
    const backAction = () => {
    router.push('/help'); // Use replace to prevent going back further
    return true; // Prevent default back behavior
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);
  
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [question, setQuestion] = useState('');

// const handleSubmit = () => {
//   if (!name || !email || !question) {
//     Toast.show({
//       type: 'error',
//       text1: i18n.t('alert'),
//       text2: i18n.t('fill_all_fields'),
//       position: 'top',
//       visibilityTime: 2000,
//     });
//     return;
//   }

//   const subject = encodeURIComponent(i18n.t('user_question_subject'));
//   const body = encodeURIComponent(
//     `${i18n.t('name')}: ${name}\n${i18n.t('email')}: ${email}\n\n${i18n.t('question')}:\n${question}`
//   );
//   const mailtoUrl = `mailto:yen.mozawa@gmail.com?subject=${subject}&body=${body}`;

//   Linking.openURL(mailtoUrl)
//     .then(() => {
//       Toast.show({
//         type: 'success',
//         text1: i18n.t('question_sent'), // Add this key in your i18n files with value 'Question sent!'
//         position: 'top',
//         visibilityTime: 2000,
//       });
//     })
//     .catch(() => {
//       Toast.show({
//         type: 'error',
//         text1: i18n.t('error'),
//         text2: i18n.t('email_not_supported'),
//         position: 'top',
//         visibilityTime: 1500,
//       });
//     });
// };

    const handleSubmit = () => {
      if (!name || !email || !question) {
        Toast.show({
          type: 'error',
          text1: i18n.t('alert'),
          text2: i18n.t('fill_all_fields'),
          position: 'top',
          visibilityTime: 2000,
        });
        return;
      }

      // Simple email validation regex
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        Toast.show({
          type: 'error',
          text1: i18n.t('alert'),
          text2: i18n.t('invalid_email_format'),  // Add this key to your i18n files
          position: 'top',
          visibilityTime: 2000,
        });
        return;
      }

      Toast.show({
        type: 'success',
        text1: i18n.t('question_sent'),
        visibilityTime: 2000,
      });

      // Optionally clear fields or do other logic here
    };



  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: isDark ? '#121212' : '#fff' }]}>
      
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.push('/help')}>
          <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{i18n.t('submit_question')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <TextInput
        style={[styles.input, { backgroundColor: isDark ? '#222' : '#F0F0F0', color: isDark ? '#fff' : '#000' }]}
        placeholder={i18n.t('your_name')}
        placeholderTextColor="#888"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={[styles.input, { backgroundColor: isDark ? '#222' : '#F0F0F0', color: isDark ? '#fff' : '#000' }]}
        placeholder={i18n.t('your_email')}
        placeholderTextColor="#888"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={[styles.textArea, { backgroundColor: isDark ? '#222' : '#F0F0F0', color: isDark ? '#fff' : '#000' }]}
        placeholder={i18n.t('your_question')}
        placeholderTextColor="#888"
        multiline
        numberOfLines={6}
        value={question}
        onChangeText={setQuestion}
      />

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Ionicons name="send-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.submitButtonText}>{i18n.t('send')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#121212' : '#F5F5F5',
    paddingTop: 120,
    paddingHorizontal: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    zIndex: 10,
    marginBottom: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: isDark ? '#fff' : '#921A40',
  },
  input: {
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 15,
    fontSize: 16,
  },
  textArea: {
    height: 120,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    fontSize: 16,
    marginBottom: 20,
    textAlignVertical: 'top',

  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#921A40',
    padding: 14,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  }
});
