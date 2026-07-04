import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { initializeFirestore, doc, getDoc, setDoc, updateDoc, collection, addDoc, getDocFromServer, setLogLevel } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserProfile, UserRole, AuditLog } from '../types';

// Silence verbose or network connection warning messages from Firestore SDK internally
setLogLevel('error');

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Initialize Firestore Enterprise Edition with Database ID if specified
const dbId = (firebaseConfig as any).firestoreDatabaseId;
export const db = dbId
  ? initializeFirestore(app, { experimentalForceLongPolling: true }, dbId)
  : initializeFirestore(app, { experimentalForceLongPolling: true });

// Initialize Auth
export const auth = getAuth(app);

// Initialize Storage
export const storage = getStorage(app);

export async function uploadFileToStorage(file: File | Blob, path: string): Promise<string> {
  const fileRef = ref(storage, path);
  const snapshot = await uploadBytes(fileRef, file);
  return await getDownloadURL(snapshot.ref);
}

export async function uploadBase64ToStorage(base64DataUrl: string, path: string): Promise<string> {
  if (!base64DataUrl || !base64DataUrl.startsWith('data:')) {
    return base64DataUrl;
  }
  const response = await fetch(base64DataUrl);
  const blob = await response.blob();
  return await uploadFileToStorage(blob, path);
}

export async function uploadAnyBase64InObject(obj: any, pathPrefix: string): Promise<any> {
  if (obj === null || obj === undefined) return obj;
  
  if (typeof obj === 'string') {
    if (obj.startsWith('data:')) {
      let extension = 'bin';
      const mimeMatch = obj.match(/^data:([^;]+);base64,/);
      if (mimeMatch) {
        const mime = mimeMatch[1];
        if (mime === 'image/jpeg' || mime === 'image/jpg') extension = 'jpg';
        else if (mime === 'image/png') extension = 'png';
        else if (mime === 'image/webp') extension = 'webp';
        else if (mime === 'image/gif') extension = 'gif';
        else if (mime === 'application/pdf') extension = 'pdf';
        else if (mime === 'application/msword') extension = 'doc';
        else if (mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') extension = 'docx';
      }
      const uniqueFilename = `${Date.now()}-${Math.floor(Math.random() * 1000000)}.${extension}`;
      const path = `${pathPrefix}/${uniqueFilename}`;
      try {
        const downloadUrl = await uploadBase64ToStorage(obj, path);
        return downloadUrl;
      } catch (err) {
        console.error('Failed to upload Base64 to Storage, falling back to original value:', err);
        return obj;
      }
    }
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return await Promise.all(obj.map(item => uploadAnyBase64InObject(item, pathPrefix)));
  }
  
  if (typeof obj === 'object') {
    const cleaned: any = {};
    for (const key of Object.keys(obj)) {
      cleaned[key] = await uploadAnyBase64InObject(obj[key], pathPrefix);
    }
    return cleaned;
  }
  
  return obj;
}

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
      // Check if runtime admin email
      const role: UserRole = user.email === 'mdw090874@gmail.com' ? 'superadmin' : 'student';
      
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
