import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile, Role, OperationType } from '../types';

interface FirebaseContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: () => Promise<void>;
  signInAsGuest: (username: string) => Promise<void>;
  signInAsMember: (username: string, password: string) => Promise<void>;
  registerMember: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null, customUser?: User | null) {
  const activeUser = customUser || auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: activeUser?.uid,
      email: activeUser?.email,
      emailVerified: activeUser?.emailVerified,
      isAnonymous: activeUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        try {
          const userDoc = await getDoc(userRef);
          if (!userDoc.exists()) {
            const newProfile: UserProfile = {
              id: user.uid,
              displayName: user.displayName || 'Guest',
              role: Role.USER,
              isOnline: true,
              lastSeen: serverTimestamp(),
              avatarUrl: user.photoURL || '',
            };
            await setDoc(userRef, newProfile);
            setProfile(newProfile);
          } else {
            setProfile({ ...userDoc.data(), id: user.uid } as UserProfile);
          }

          // Real-time profile updates
          onSnapshot(userRef, (doc) => {
            if (doc.exists()) {
              setProfile({ ...doc.data(), id: doc.id } as UserProfile);
            }
          }, (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}`, user));
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`, user);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');
    await signInWithPopup(auth, new GoogleAuthProvider());
  };

  const getDummyEmail = (username: string) => {
    // Sanitize username for email: lower case, remove non-alphanumeric except dots/dashes
    // For Arabic characters, we need a fallback since sanitization might result in empty string
    const sanitized = username.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    
    if (sanitized.length < 3) {
      // If name is too short or all special/Arabic characters, generate a unique hash-like string
      let hash = 0;
      for (let i = 0; i < username.length; i++) {
        hash = ((hash << 5) - hash) + username.charCodeAt(i);
        hash |= 0;
      }
      return `user_${Math.abs(hash)}@chatmember.example.com`;
    }
    
    return `${sanitized}@chatmember.example.com`;
  };

  const signInAsGuest = async (username: string) => {
    const { signInAnonymously, updateProfile } = await import('firebase/auth');
    try {
      const { user } = await signInAnonymously(auth);
      await updateProfile(user, { displayName: username });
    } catch (err) {
      console.error('Guest Sign In Error:', err);
      throw err;
    }
  };

  const signInAsMember = async (username: string, password: string) => {
    const { signInWithEmailAndPassword } = await import('firebase/auth');
    const email = getDummyEmail(username);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      console.error('Member Sign In Error:', err);
      throw err;
    }
  };

  const registerMember = async (username: string, password: string) => {
    const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth');
    const email = getDummyEmail(username);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: username });
    } catch (err) {
      console.error('Member Registration Error:', err);
      throw err;
    }
  };

  const signOut = () => auth.signOut();

  return (
    <FirebaseContext.Provider value={{ user, profile, loading, signIn, signInAsGuest, signInAsMember, registerMember, signOut }}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
