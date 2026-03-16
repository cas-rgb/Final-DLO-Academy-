import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';

// IMPORTANT: Your Firebase project configuration goes here.
// For security, it is strongly recommended to use environment variables.
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "AIzaSyDM6iyITQN_HgcaVZR2szn6R02DwvfGPwU",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "dlo-learning-app-poc.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "dlo-learning-app-poc",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "dlo-learning-app-poc.appspot.com",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "628122278591",
  appId: process.env.FIREBASE_APP_ID || "1:628122278591:web:3c841fd9c05549269e840a"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const auth = getAuth(app);
const firestore = getFirestore(app);

// Re-enable offline persistence for a robust user experience.
enableIndexedDbPersistence(firestore)
  .catch((err) => {
    if (err.code == 'failed-precondition') {
      // This can happen if multiple tabs are open.
      console.warn('Firebase persistence failed. This is normal if you have multiple tabs of this app open.');
    } else if (err.code == 'unimplemented') {
      // The browser is not supported.
      console.warn('Firebase persistence is not supported in this browser.');
    }
  });


// Set up authentication providers
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// You can add other providers here as needed
// export const facebookProvider = new FacebookAuthProvider();
// export const appleProvider = new AppleAuthProvider();

export { app, auth, firestore, googleProvider };