import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyB1r6nuc7Y4cBJyJA5O1aeXXxknohBdLv8",
  authDomain: "tache-270be.firebaseapp.com",
  projectId: "tache-270be",
  storageBucket: "tache-270be.firebasestorage.app",
  messagingSenderId: "990475827871",
  appId: "1:990475827871:web:0199b25feb813eccefc0aa",
  measurementId: "G-01DBEZ9VWE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

export default app;