// types/expo-firebase-auth.d.ts
declare module 'expo-firebase-auth' {
  import { FirebaseAuthTypes } from '@react-native-firebase/auth';

  export function getAuth(app?: FirebaseCore.FirebaseApp): FirebaseAuthTypes.Module;
  export function signInWithEmailAndPassword(
    auth: FirebaseAuthTypes.Module,
    email: string,
    password: string
  ): Promise<FirebaseAuthTypes.UserCredential>;
  // Add other methods you use
}