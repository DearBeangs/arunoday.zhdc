import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { initializeFirestore, doc, getDoc, setDoc, updateDoc, collection, addDoc, getDocFromServer, setLogLevel } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserProfile, UserRole, AuditLog } from '../types';

// Silence verbose or network connection warning messages from Firestore SDK internally
setLogLevel('error');

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Initialize Firestore Enterprise Edition with Database ID & force long-polling
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true
}, firebaseConfig.firestoreDatabaseId);

// Initialize Auth
export const auth = getAuth(app);

export function cleanObject<T>(obj: T): T {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(item => cleanObject(item)) as any;
  }
  const cleaned: any = {};
  for (const key of Object.keys(obj)) {
    const val = (obj as any)[key];
    if (val !== undefined) {
      cleaned[key] = cleanObject(val);
    }
  }
  return cleaned as T;
}

export enum OperationType {
  GET = 'GET',
  WRITE = 'WRITE',
  DELETE = 'DELETE'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
    }
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Auth Helper: Sign in with Google
export async function signInWithGoogle(): Promise<UserProfile> {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    
    // Check if profile exists in Firestore
    const userDocRef = doc(db, 'users', user.uid);
    const userSnapshot = await getDoc(userDocRef);
    
    if (userSnapshot.exists()) {
      return userSnapshot.data() as UserProfile;
    } else {
      // Create default student/visitor profile
      // Check if runtime admin email
      const role: UserRole = user.email === 'mdw090874@gmail.com' ? 'admin' : 'student';
      
      const newProfile: UserProfile = {
        uid: user.uid,
        fullName: user.displayName || 'Hindi Sahitya Student',
        course: 'B.A. (Hons.) Hindi',
        year: '2nd Year',
        rollNumber: `ZH-${Math.floor(1000 + Math.random() * 9000)}`,
        mobileNumber: '+91 9876543210',
        email: user.email || '',
        department: 'Department of Hindi',
        photoURL: user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await setDoc(userDocRef, cleanObject(newProfile));
      
      // Record audit log
      await createAuditLog('USER_SIGNUP', `New user registered: ${newProfile.email} (${newProfile.role})`);
      
      return newProfile;
    }
  } catch (err: any) {
    const isUserCancelled = err && (
      err.code === 'auth/popup-closed-by-user' ||
      err.code === 'auth/popup-blocked' ||
      err.code === 'auth/cancelled-popup-request' ||
      (err.message && (
        err.message.includes('popup-closed-by-user') ||
        err.message.includes('popup-blocked') ||
        err.message.includes('cancelled-popup-request')
      ))
    );
    if (isUserCancelled) {
      console.warn('Google Sign-in popup was closed or blocked by browser:', err);
    } else {
      console.error('Google Sign-in Error:', err);
    }
    throw err;
  }
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function createAuditLog(action: string, details: string): Promise<void> {
  if (!auth.currentUser) return;
  const path = 'audit_logs';
  try {
    const log: Omit<AuditLog, 'id'> = {
      action,
      details,
      userId: auth.currentUser.uid,
      userEmail: auth.currentUser.email || 'unknown',
      timestamp: new Date().toISOString()
    };
    await addDoc(collection(db, path), log);
  } catch (e) {
    // Audit logs should fail silently in dev if unauthed or restricted
    console.warn('Could not record audit log:', e);
  }
}
