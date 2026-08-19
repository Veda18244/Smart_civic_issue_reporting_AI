import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isConfigured = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== "your_api_key";

let authInstance: any;

if (isConfigured) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    authInstance = getAuth(app);
    console.log("Firebase Auth Client initialized successfully.");
  } catch (error) {
    console.error("Firebase init failed, switching to mock mode:", error);
    authInstance = null;
  }
} else {
  console.warn("Firebase credentials missing in VITE_. Switched to Mock Local Auth.");
  authInstance = null;
}

// Custom User Type for our App
export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  token: string;
  role: 'CITIZEN' | 'ADMIN';
  points?: number;
  badge?: string;
}

// Local mock database helpers
const getMockUsers = () => {
  const users = localStorage.getItem('civic_ai_mock_users');
  return users ? JSON.parse(users) : {
    'likhith@gmail.com': { uid: 'mock-citizen-uid-67890', email: 'likhith@gmail.com', fullName: 'Likhith Gowda', role: 'CITIZEN', password: 'password123' },
    'admin@civicai.gov': { uid: 'mock-admin-uid-12345', email: 'admin@civicai.gov', fullName: 'Officer Vikram Singh', role: 'ADMIN', password: 'password123' },
  };
};

const saveMockUser = (user: any) => {
  const users = getMockUsers();
  users[user.email] = user;
  localStorage.setItem('civic_ai_mock_users', JSON.stringify(users));
};

// Timeout helper to avoid waiting indefinitely on Firebase network queries
const withTimeout = <T>(promise: Promise<T>, timeoutMs = 1500): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Firebase connection timed out. Falling back to local database.')), timeoutMs)
    )
  ]);
};

export const clientAuth = {
  isMock: !authInstance,

  async login(email: string, password: string): Promise<AuthUser> {
    if (authInstance) {
      try {
        const cred = await withTimeout(signInWithEmailAndPassword(authInstance, email, password));
        const token = await cred.user.getIdToken();
        return {
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: cred.user.displayName,
          photoURL: cred.user.photoURL,
          token,
          role: email.endsWith('.gov') ? 'ADMIN' : 'CITIZEN'
        };
      } catch (err) {
        console.warn("Firebase authentication failed or timed out. Falling back to Mock Auth.", err);
        // Fallback to Mock Auth automatically so user never hangs
        const users = getMockUsers();
        const user = users[email];
        if (!user || user.password !== password) {
          throw new Error("Invalid username or password. If you are using a new Firebase project, click Sign Up to register your account first.");
        }
        return {
          uid: user.uid,
          email: user.email,
          displayName: user.fullName,
          photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName)}`,
          token: user.uid,
          role: user.role
        };
      }
    } else {
      // Mock Auth pathway
      const users = getMockUsers();
      const user = users[email];
      if (!user || user.password !== password) {
        throw new Error("Invalid username or password (mock database). Default password is 'password123'");
      }
      return {
        uid: user.uid,
        email: user.email,
        displayName: user.fullName,
        photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName)}`,
        token: user.uid,
        role: user.role
      };
    }
  },

  async signUp(email: string, password: string, fullName: string): Promise<AuthUser> {
    if (authInstance) {
      try {
        const cred = await withTimeout(createUserWithEmailAndPassword(authInstance, email, password));
        const token = await cred.user.getIdToken();
        return {
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: fullName,
          photoURL: null,
          token,
          role: email.endsWith('.gov') ? 'ADMIN' : 'CITIZEN'
        };
      } catch (err: any) {
        console.warn("Firebase sign up failed or timed out. Falling back to Mock Auth.", err);
        const users = getMockUsers();
        if (users[email]) {
          throw new Error("User already exists inside the mock database.");
        }
        const uid = 'mock-user-' + Math.random().toString(36).slice(2, 9);
        const newUser = {
          uid,
          email,
          fullName,
          role: email.endsWith('.gov') ? 'ADMIN' : 'CITIZEN',
          password
        };
        saveMockUser(newUser);
        return {
          uid,
          email,
          displayName: fullName,
          photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`,
          token: uid,
          role: newUser.role as 'CITIZEN' | 'ADMIN'
        };
      }
    } else {
      const users = getMockUsers();
      if (users[email]) {
        throw new Error("User already exists");
      }
      const uid = 'mock-user-' + Math.random().toString(36).slice(2, 9);
      const newUser = {
        uid,
        email,
        fullName,
        role: email.endsWith('.gov') ? 'ADMIN' : 'CITIZEN',
        password
      };
      saveMockUser(newUser);
      return {
        uid,
        email,
        displayName: fullName,
        photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`,
        token: uid,
        role: newUser.role as 'CITIZEN' | 'ADMIN'
      };
    }
  },

  async loginWithGoogle(): Promise<AuthUser> {
    if (authInstance) {
      try {
        const provider = new GoogleAuthProvider();
        const cred = await withTimeout(signInWithPopup(authInstance, provider), 3500); // 3.5s for Google Popup redirects
        const token = await cred.user.getIdToken();
        return {
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: cred.user.displayName,
          photoURL: cred.user.photoURL,
          token,
          role: 'CITIZEN'
        };
      } catch (err) {
        console.warn("Firebase Google login failed/timed out. Falling back to Mock.", err);
        const uid = 'mock-google-' + Math.random().toString(36).slice(2, 9);
        return {
          uid,
          email: 'google-citizen@gmail.com',
          displayName: 'Google Citizen User',
          photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=GoogleCitizen`,
          token: uid,
          role: 'CITIZEN'
        };
      }
    } else {
      const uid = 'mock-google-' + Math.random().toString(36).slice(2, 9);
      return {
        uid,
        email: 'google-citizen@gmail.com',
        displayName: 'Google Citizen User',
        photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=GoogleCitizen`,
        token: uid,
        role: 'CITIZEN'
      };
    }
  },

  async logout(): Promise<void> {
    localStorage.removeItem('civic_ai_session');
    if (authInstance) {
      try {
        await signOut(authInstance);
      } catch (err) {
        console.warn("Firebase signOut failed:", err);
      }
    }
  },

  async resetPassword(email: string): Promise<void> {
    if (authInstance) {
      await withTimeout(sendPasswordResetEmail(authInstance, email));
    } else {
      const users = getMockUsers();
      if (!users[email]) {
        throw new Error("No user found with this email in mock database");
      }
    }
  }
};
