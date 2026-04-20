import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAISHOrzqGoj2Tqtnzsvi6zsL9t45lLYnk',
  authDomain: 'medilink-ff9de.firebaseapp.com',
  projectId: 'medilink-ff9de',
  storageBucket: 'medilink-ff9de.firebasestorage.app',
  messagingSenderId: '468910078633',
  appId: '1:468910078633:web:4f3f08931b183bf5cb07b8',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);
