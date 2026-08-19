import { initializeApp, cert, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

let firebaseApp: App | null = null;
let isMock = false;

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || 'firebase-service-account.json';
const absolutePath = path.resolve(process.cwd(), serviceAccountPath);

if (fs.existsSync(absolutePath)) {
  try {
    const serviceAccount = JSON.parse(fs.readFileSync(absolutePath, 'utf8'));
    firebaseApp = initializeApp({
      credential: cert(serviceAccount),
    });
    console.log('Firebase Admin initialized successfully from service account.');
  } catch (error) {
    console.error('Failed to initialize Firebase Admin, entering mock mode:', error);
    isMock = true;
  }
} else {
  console.warn(`Firebase service account file not found at ${absolutePath}. Running in mock authentication mode.`);
  isMock = true;
}

export { firebaseApp, isMock };
export const auth: Auth | null = firebaseApp ? getAuth(firebaseApp) : null;
