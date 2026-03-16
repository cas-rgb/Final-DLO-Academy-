import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from "firebase/analytics";
import { getVertexAI, getGenerativeModel } from "firebase/vertexai-preview";

// Updated Firebase configuration provided by user
const firebaseConfig = {
    apiKey: "AIzaSyDATmHlC_eC86UuHe1S7jJdlx8WA7hKoEQ",
    authDomain: "dlo-learning-academy-final.firebaseapp.com",
    projectId: "dlo-learning-academy-final",
    storageBucket: "dlo-learning-academy-final.firebasestorage.app",
    messagingSenderId: "57276518871",
    appId: "1:57276518871:web:07a0d52ef1f00cc4593b92",
    measurementId: "G-JKD96N8SBD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize services
const auth = getAuth(app);
const firestore = getFirestore(app);
const storage = getStorage(app);
const vertexAI = getVertexAI(app);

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

export { app, auth, firestore, storage, analytics, googleProvider, vertexAI, getGenerativeModel };
