export interface FirebaseRuntimeStatus {
  configured: boolean;
  mode: 'firebase' | 'demo_local';
  projectId: string | null;
  missingKeys: string[];
  collections: string[];
}

export const FIREBASE_COLLECTIONS = [
  'users',
  'documents',
  'articles',
  'educational_media',
  'products',
  'discussions',
  'comments',
  'events',
  'donations',
  'donation_reports',
  'notifications',
  'website_settings',
] as const;

export const firebasePublicConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
};

export function getFirebaseRuntimeStatus(): FirebaseRuntimeStatus {
  const entries: Array<[string, string]> = [
    ['NEXT_PUBLIC_FIREBASE_API_KEY', firebasePublicConfig.apiKey],
    ['NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN', firebasePublicConfig.authDomain],
    ['NEXT_PUBLIC_FIREBASE_PROJECT_ID', firebasePublicConfig.projectId],
    ['NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET', firebasePublicConfig.storageBucket],
    ['NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', firebasePublicConfig.messagingSenderId],
    ['NEXT_PUBLIC_FIREBASE_APP_ID', firebasePublicConfig.appId],
  ];

  const missingKeys = entries
    .filter(([, value]) => !value || value.trim().length === 0)
    .map(([key]) => key);

  const configured = missingKeys.length === 0;

  return {
    configured,
    mode: configured ? 'firebase' : 'demo_local',
    projectId: configured ? firebasePublicConfig.projectId : null,
    missingKeys,
    collections: [...FIREBASE_COLLECTIONS],
  };
}
