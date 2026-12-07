import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously as webAnonymous, signInWithEmailAndPassword as webSignIn, createUserWithEmailAndPassword as webCreate, signOut as webSignOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, collection, getDocs, orderBy, query } from 'firebase/firestore';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { FirebaseFirestore } from '@capacitor-firebase/firestore';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
export const firebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
const app = firebaseConfigured ? initializeApp(config) : null;
export const auth = app && !Capacitor.isNativePlatform() ? getAuth(app) : null;
export const db = app && !Capacitor.isNativePlatform() ? getFirestore(app) : null;
export type AppUser = { uid: string; email?: string | null; isAnonymous?: boolean };

const native = () => Capacitor.isNativePlatform();
export async function restoreSession(): Promise<AppUser | null> {
  if (!firebaseConfigured) return null;
  if (native()) {
    const result = await FirebaseAuthentication.getCurrentUser();
    const user = (result as any).user;
    return user?.uid ? { uid: user.uid, email: user.email ?? null, isAnonymous: Boolean(user.isAnonymous) } : null;
  }
  if (auth) await auth.authStateReady();
  const user = auth?.currentUser;
  return user ? { uid: user.uid, email: user.email, isAnonymous: user.isAnonymous } : null;
}
export async function signInAnonymous(): Promise<AppUser> {
  if (!firebaseConfigured) throw new Error('Firebase is not configured. Add the VITE_FIREBASE_* settings.');
  if (native()) {
    const result = await FirebaseAuthentication.signInAnonymously();
    const user = (result as any).user ?? result;
    if (!user?.uid) throw new Error('Firebase did not return a user ID.');
    return { uid: user.uid, email: user.email ?? null, isAnonymous: true };
  }
  const credential = await webAnonymous(auth!);
  return { uid: credential.user.uid, email: credential.user.email, isAnonymous: credential.user.isAnonymous };
}
export async function signInEmail(email: string, password: string, create = false): Promise<AppUser> {
  if (!firebaseConfigured) throw new Error('Firebase is not configured.');
  if (native()) {
    const result = create
      ? await FirebaseAuthentication.createUserWithEmailAndPassword({ email, password })
      : await FirebaseAuthentication.signInWithEmailAndPassword({ email, password });
    const user = (result as any).user ?? result;
    if (!user?.uid) throw new Error('Firebase did not return a user ID.');
    return { uid: user.uid, email: user.email ?? email, isAnonymous: false };
  }
  const credential = create ? await webCreate(auth!, email, password) : await webSignIn(auth!, email, password);
  return { uid: credential.user.uid, email: credential.user.email, isAnonymous: false };
}
export async function signOutUser() {
  if (native()) await FirebaseAuthentication.signOut();
  else if (auth) await webSignOut(auth);
}
export async function getUserIdToken(): Promise<string | undefined> {
  if (native()) {
    const result = await FirebaseAuthentication.getIdToken({ forceRefresh: true });
    return (result as any).token;
  }
  return auth?.currentUser ? auth.currentUser.getIdToken() : undefined;
}
export async function saveConversation(userId: string, id: string, data: Record<string, unknown>) {
  const payload = { ...data, updatedAt: new Date().toISOString() };
  if (native()) {
    await FirebaseFirestore.setDocument({ reference: `users/${userId}/conversations/${id}`, data: payload, merge: true });
  } else if (db) {
    await setDoc(doc(db, 'users', userId, 'conversations', id), payload, { merge: true });
  } else throw new Error('Firestore is not configured.');
}
export async function loadConversations(userId: string): Promise<any[]> {
  if (native()) {
    const result = await FirebaseFirestore.getCollection({ reference: `users/${userId}/conversations` });
    return ((result as any).snapshots ?? (result as any).documents ?? []).map((x: any) => x.data ?? x);
  }
  if (!db) throw new Error('Firestore is not configured.');
  const result = await getDocs(query(collection(db, 'users', userId, 'conversations'), orderBy('updatedAt', 'desc')));
  return result.docs.map(x => ({ id: x.id, ...x.data() }));
}
