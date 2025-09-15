import { Image, StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Keyboard, TouchableWithoutFeedback } from 'react-native';
import { useRouter } from 'expo-router';
import i18n from '../components/localization/i18n';


export default function GetStartedScreen() {
  const router = useRouter();
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        {/* Top-left waving flag */}
        {/* <Image
          source={require('@/assets/images/waving-flag.png')}
          style={styles.topLeftFlag}
        /> */}

        {/* Centered KL logo */}
        <Image
          source={require('@/assets/images/kl-logo05.png')}
          style={styles.centerLogo}
          resizeMode="contain"
        />

        {/* Title and Subtitle */}
        <Text style={styles.title}>KelantanLingo</Text>
        <Text style={styles.subtitle}>Speak For The Heritage</Text>

        {/* Buttons */}
        <TouchableOpacity style={styles.buttonPrimary} onPress={() => router.push('/signup')}>
          <Text style={styles.buttonTextPrimary}>GET STARTED</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.buttonSecondary} onPress={() => router.push('/login')}>
          <Text style={styles.buttonTextSecondary}>I ALREADY HAVE AN ACCOUNT</Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  topLeftFlag: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 200,
    height: 200,
    zIndex: 10,
  },
  centerLogo: {
    width: 200,
    height: 200,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 8,
    color: '#921A40',
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 40,
    color: '#AFAFAF',
  },
  buttonPrimary: {
    backgroundColor: '#921A40',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 20,
    marginBottom: 16,
    width: '90%',
    alignItems: 'center',
  },
  
  buttonSecondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#921A40',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 20,
    width: '90%',
    alignItems: 'center',
  },
  
  buttonTextPrimary: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 15,
  },
  
  buttonTextSecondary: {
    color: '#921A40',
    fontWeight: '900',
    fontSize: 15,
  },
  
});
