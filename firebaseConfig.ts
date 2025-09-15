import { initializeApp, getApp } from 'firebase/app';
import { 
  initializeAuth, 
  getAuth, 
  getReactNativePersistence 
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getStorage } from 'firebase/storage';


const firebaseConfig = {
  apiKey: "AIzaSyDaN1pGszWT8Sm2nv9XhiQZAnnrxLXfOJQ",
  authDomain: "kelantanlingo-ef7df.firebaseapp.com",
  projectId: "kelantanlingo-ef7df",
  storageBucket: "kelantanlingo-ef7df.firebasestorage.app",
  messagingSenderId: "673804671603",
  appId: "1:673804671603:android:7e11e3fcd9059a1f72e806"
};

// Initialize Firebase app
let app;
try {
  app = initializeApp(firebaseConfig);
} catch (error) {
  app = getApp(); // Use existing app if already initialized
}

// Initialize Auth with singleton pattern
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch (error) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app); // Use existing auth instance
  } else {
    throw error; // Re-throw other errors
  }
}

// Initialize Firestore
const db = getFirestore(app);
const storage = getStorage(app); // Initialize storage

export { auth, db, app, storage };