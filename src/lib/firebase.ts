import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const fallbackFirebaseConfig = {
  apiKey: 'AIzaSyCaVZBEOxsR-G4SZtC10ikPbhm6cYpfXgA',
  authDomain: 'ciclo-planner07.firebaseapp.com',
  projectId: 'ciclo-planner07',
  storageBucket: 'ciclo-planner07.firebasestorage.app',
  messagingSenderId: '234768754348',
  appId: '1:234768754348:web:83d52e3a2d06fcc63fe109',
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || fallbackFirebaseConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || fallbackFirebaseConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || fallbackFirebaseConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || fallbackFirebaseConfig.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || fallbackFirebaseConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || fallbackFirebaseConfig.appId,
}

function hasMinimumFirebaseConfig() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId)
}

let app: FirebaseApp

if (!hasMinimumFirebaseConfig()) {
  throw new Error(
    'Firebase configuration is missing. Configure the VITE_FIREBASE_* variables in the .env file.',
  )
}

app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
