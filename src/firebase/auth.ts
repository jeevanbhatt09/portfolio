import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import app, { db, ADMIN_EMAIL } from './config';
import { registerAuthInfoProvider } from './firestore';

export const auth = getAuth(app);

registerAuthInfoProvider(() => ({
  userId: auth.currentUser?.uid,
  email: auth.currentUser?.email,
  emailVerified: auth.currentUser?.emailVerified,
  isAnonymous: auth.currentUser?.isAnonymous,
  tenantId: auth.currentUser?.tenantId,
  providerInfo:
    auth.currentUser?.providerData?.map((provider) => ({
      providerId: provider.providerId,
      email: provider.email,
    })) || [],
}));

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function subscribeToAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await ensureUserRecord(result.user);
  return result.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  await ensureUserRecord(result.user);
  return result.user;
}

export async function logOut(): Promise<void> {
  await signOut(auth);
}

async function ensureUserRecord(user: User): Promise<void> {
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || '',
        role: 'user',
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    // Non-fatal: role check uses verified token email and /admins registry
    console.warn('Could not sync user record:', err);
  }
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user) return false;
  if (!user.emailVerified) return false;
  const emailMatch = user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
  const usedGoogle =
    user.providerData.length === 0 ||
    user.providerData.some((p) => p.providerId === 'google.com');
  return emailMatch && usedGoogle;
}
