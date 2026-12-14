import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { UserProfile } from '../types';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  canClaimAdmin: boolean;
  loading: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  claimAdminAccess: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTHORIZED_ADMIN_EMAIL_HASHES: readonly string[] = [
  'adeecdda7e6c085e9b4c33a00fc56283f6e3e5e2843b96d4679fd22af3565a1a',
  '3b215f15e09acff8a3e25d6f1ddda037ee010ac77b6807bc45ae82b58184fbdf',
];

async function sha256Hex(input: string): Promise<string> {
  const normalized = input.trim().toLowerCase();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(normalized);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return '';
}

export const isAuthorizedAdminEmail = async (email?: string | null): Promise<boolean> => {
  if (!email) return false;
  const digest = await sha256Hex(email);
  if (!digest) return false;
  return AUTHORIZED_ADMIN_EMAIL_HASHES.includes(digest);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [canClaimAdmin, setCanClaimAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Check admin role: strictly only designated administrator accounts
  const checkAdminStatus = async (user: User | null): Promise<boolean> => {
    if (!user || !user.email) return false;

    // Direct authorized admin check (verified via one-way SHA-256 digest)
    if (await isAuthorizedAdminEmail(user.email)) {
      return true;
    }

    // Check /admins/{uid} in Firestore, and verify stored document belongs to an authorized admin
    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      if (adminSnap.exists()) {
        const adminData = adminSnap.data();
        if (await isAuthorizedAdminEmail(adminData?.email || user.email)) {
          return true;
        }
      }
    } catch (e) {
      console.warn('Error reading admin role:', e);
    }
    return false;
  };

  const fetchProfile = async (user: User) => {
    try {
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      const userIsAdmin = await isAuthorizedAdminEmail(user.email);
      if (snap.exists()) {
        const existingProfile = snap.data() as UserProfile;
        // Keep role in sync with admin status
        if (userIsAdmin && existingProfile.role !== 'admin') {
          existingProfile.role = 'admin';
          await setDoc(userRef, existingProfile, { merge: true });
        }
        setUserProfile(existingProfile);
      } else {
        // Create initial user profile
        const initialProfile: UserProfile = {
          userId: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'Customer',
          email: user.email || '',
          savedAddresses: [],
          role: userIsAdmin ? 'admin' : 'customer',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await setDoc(userRef, initialProfile);
        setUserProfile(initialProfile);
      }
    } catch (err) {
      console.warn('Could not fetch user profile:', err);
    }
  };

  const isLoggingInWithGoogleRef = useRef<boolean>(false);

  useEffect(() => {
    // Check if user just returned from a redirect sign-in
    getRedirectResult(auth)
      .then(async (cred) => {
        if (cred?.user) {
          const adminStatus = await checkAdminStatus(cred.user);
          setIsAdmin(adminStatus);
          await fetchProfile(cred.user);
        }
      })
      .catch((err) => {
        const code = err?.code || '';
        if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
          console.warn('Redirect sign-in resolution:', err?.message || err);
        }
      });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const [adminStatus, eligible] = await Promise.all([
          checkAdminStatus(user),
          isAuthorizedAdminEmail(user.email),
        ]);
        setIsAdmin(adminStatus);
        setCanClaimAdmin(eligible);
        await fetchProfile(user);
      } else {
        setUserProfile(null);
        setIsAdmin(false);
        setCanClaimAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const registerWithEmail = async (email: string, pass: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    const userIsAdmin = await isAuthorizedAdminEmail(email);
    const initialProfile: UserProfile = {
      userId: cred.user.uid,
      name,
      email,
      savedAddresses: [],
      role: userIsAdmin ? 'admin' : 'customer',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), initialProfile);
    setUserProfile(initialProfile);
  };

  const loginWithGoogle = async () => {
    if (isLoggingInWithGoogleRef.current) {
      // Prevents overlapping popup requests which cause auth/cancelled-popup-request
      return;
    }
    isLoggingInWithGoogleRef.current = true;

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      const code = err?.code || '';

      // User closed or superseded the popup dialog - safe to dismiss quietly
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        return;
      }

      // If popup was blocked by browser or iframe policy
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr: any) {
          console.warn('Google redirect fallback warning:', redirectErr);
          const error: any = new Error(
            'The sign-in pop-up was blocked by your browser. Please allow pop-ups for this site or sign in using email and password.'
          );
          error.code = 'auth/popup-blocked';
          throw error;
        }
      }

      throw err;
    } finally {
      isLoggingInWithGoogleRef.current = false;
    }
  };

  const logout = async () => {
    await fbSignOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const refreshProfile = async () => {
    if (currentUser) {
      await fetchProfile(currentUser);
      const adminStatus = await checkAdminStatus(currentUser);
      setIsAdmin(adminStatus);
    }
  };

  const claimAdminAccess = async (): Promise<boolean> => {
    if (!currentUser || !currentUser.email) return false;
    // Strictly disallow non-authorized admin emails from claiming or writing to admins collection
    if (!(await isAuthorizedAdminEmail(currentUser.email))) {
      console.warn('Unauthorized claimAdminAccess attempt');
      return false;
    }
    try {
      // Provision authorized admin into /admins collection
      await setDoc(doc(db, 'admins', currentUser.uid), {
        email: currentUser.email.toLowerCase(),
        role: 'admin',
        createdAt: new Date().toISOString(),
      });
      setIsAdmin(true);
      return true;
    } catch (err) {
      console.error('Error claiming admin privileges:', err);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        isAdmin,
        canClaimAdmin,
        loading,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        resetPassword,
        refreshProfile,
        claimAdminAccess,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
