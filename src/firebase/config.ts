import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';

const envConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID,
};

const useEnvConfig = Boolean(envConfig.apiKey && envConfig.projectId && envConfig.appId);

export const firebaseConfig = {
  apiKey: useEnvConfig ? envConfig.apiKey : appletConfig.apiKey,
  authDomain: useEnvConfig ? envConfig.authDomain : appletConfig.authDomain,
  projectId: useEnvConfig ? envConfig.projectId : appletConfig.projectId,
  storageBucket: useEnvConfig ? envConfig.storageBucket : appletConfig.storageBucket,
  messagingSenderId: useEnvConfig ? envConfig.messagingSenderId : appletConfig.messagingSenderId,
  appId: useEnvConfig ? envConfig.appId : appletConfig.appId,
  firestoreDatabaseId: useEnvConfig
    ? envConfig.firestoreDatabaseId || '(default)'
    : appletConfig.firestoreDatabaseId,
};

export const ADMIN_EMAIL = 'bhattjeevan09@gmail.com';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

let connectionChecked = false;
export async function testConnection(): Promise<boolean> {
  if (connectionChecked) return true;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore appears offline. Please check your Firebase configuration.');
    }
    return false;
  }
}

export default app;
