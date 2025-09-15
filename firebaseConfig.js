// firebaseConfig.js
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBHJwBjgyPN4ieSDaqvcxr308FMhuMFWUY",
  authDomain: "kelantanlingo.firebaseapp.com",
  projectId: "kelantanlingo",
  storageBucket: "kelantanlingo.firebasestorage.app",
  messagingSenderId: "577811530973",
  appId: "1:577811530973:web:193b232a0a4e9549c2c734",
  measurementId: "G-ZTP7DTYYM8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
