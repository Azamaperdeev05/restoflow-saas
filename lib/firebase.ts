// Force Vercel cache bust and rebuild to apply updated environment variables
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const hasConfig = !!import.meta.env.VITE_FIREBASE_API_KEY;

if (!hasConfig) {
  console.warn(
    '🚨 [RestoFlow Setup Alert]: Firebase credentials are not configured in your .env file!\n' +
    'Please set VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID, etc. in your .env file to connect to your Firebase project.'
  );
}

// Fallback to valid-formatted dummy values if not configured, to prevent initialization crash
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDummyKeyFormatToPreventCrash_123456',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'restoflow-placeholder.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'restoflow-placeholder',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'restoflow-placeholder.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1234567890',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1234567890:web:1234567890',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
