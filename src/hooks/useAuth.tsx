import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { 
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User } from '../types';
import toast from 'react-hot-toast';

interface AuthContextType {
  currentUser: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  const createUserDocument = async (firebaseUser: FirebaseUser, additionalData?: any) => {
    if (!firebaseUser) return;
    
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      let userDoc;
      
      try {
        userDoc = await getDoc(userRef);
      } catch (error: any) {
        if (error.code === 'permission-denied') {
          console.warn('Firestore permissions not configured. Using local user data only.');
          // Create a local user object without Firestore
          const localUser: User = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || additionalData?.displayName || '',
            photoURL: firebaseUser.photoURL || '',
            preferences: {
              theme: 'light',
              defaultView: 'dashboard',
              notifications: true,
              language: 'fr'
            },
            stats: {
              totalTasks: 0,
              completedTasks: 0,
              streakDays: 0
            },
            createdAt: new Date(),
            lastLogin: new Date()
          };
          setCurrentUser(localUser);
          return;
        }
        throw error;
      }
      
      if (!userDoc.exists()) {
        try {
          const userData: Omit<User, 'createdAt' | 'lastLogin'> = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || additionalData?.displayName || '',
            photoURL: firebaseUser.photoURL || '',
            preferences: {
              theme: 'light',
              defaultView: 'dashboard',
              notifications: true,
              language: 'fr'
            },
            stats: {
              totalTasks: 0,
              completedTasks: 0,
              streakDays: 0
            }
          };
          
          await setDoc(userRef, {
            ...userData,
            createdAt: serverTimestamp(),
            lastLogin: serverTimestamp()
          });
        } catch (error: any) {
          if (error.code === 'permission-denied') {
            console.warn('Cannot create user document in Firestore. Using local data only.');
            const localUser: User = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || additionalData?.displayName || '',
              photoURL: firebaseUser.photoURL || '',
              preferences: {
                theme: 'light',
                defaultView: 'dashboard',
                notifications: true,
                language: 'fr'
              },
              stats: {
                totalTasks: 0,
                completedTasks: 0,
                streakDays: 0
              },
              createdAt: new Date(),
              lastLogin: new Date()
            };
            setCurrentUser(localUser);
            return;
          }
          throw error;
        }
      } else {
        try {
          await setDoc(userRef, {
            lastLogin: serverTimestamp()
          }, { merge: true });
        } catch (error: any) {
          if (error.code === 'permission-denied') {
            console.warn('Cannot update user document in Firestore. Using existing data.');
          } else {
            throw error;
          }
        }
      }
      
      try {
        const updatedDoc = await getDoc(userRef);
        const userData = updatedDoc.data();
        
        if (userData) {
          setCurrentUser({
            ...userData,
            createdAt: userData.createdAt?.toDate() || new Date(),
            lastLogin: userData.lastLogin?.toDate() || new Date()
          } as User);
        }
      } catch (error: any) {
        if (error.code === 'permission-denied') {
          console.warn('Cannot read user document from Firestore. Using Firebase Auth data.');
          const localUser: User = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || additionalData?.displayName || '',
            photoURL: firebaseUser.photoURL || '',
            preferences: {
              theme: 'light',
              defaultView: 'dashboard',
              notifications: true,
              language: 'fr'
            },
            stats: {
              totalTasks: 0,
              completedTasks: 0,
              streakDays: 0
            },
            createdAt: new Date(),
            lastLogin: new Date()
          };
          setCurrentUser(localUser);
        } else {
          throw error;
        }
      }
    } catch (error: any) {
      console.error('Error creating/updating user document:', error);
      if (error.code === 'permission-denied') {
        console.warn('Firestore permissions not configured properly. App will work with limited functionality.');
        // Don't show error toast for permission issues, just log and continue
      } else {
        toast.error('Erreur lors de la sauvegarde du profil utilisateur');
        throw error;
      }
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      await createUserDocument(result.user);
      toast.success('Connexion réussie !');
    } catch (error: any) {
      console.error('Sign in error:', error);
      if (error.code === 'auth/user-not-found') {
        toast.error('Aucun compte trouvé avec cet email');
      } else if (error.code === 'auth/wrong-password') {
        toast.error('Mot de passe incorrect');
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Format d\'email invalide');
      } else if (error.code === 'auth/too-many-requests') {
        toast.error('Trop de tentatives. Réessayez plus tard');
      } else {
        toast.error('Erreur de connexion. Vérifiez vos identifiants');
      }
      throw error;
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await createUserDocument(result.user, { displayName });
      toast.success('Compte créé avec succès !');
    } catch (error: any) {
      console.error('Sign up error:', error);
      if (error.code === 'auth/email-already-in-use') {
        toast.error('Cet email est déjà utilisé. Veuillez vous connecter ou utiliser un autre email');
      } else if (error.code === 'auth/weak-password') {
        toast.error('Le mot de passe doit contenir au moins 6 caractères');
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Format d\'email invalide');
      } else {
        toast.error('Erreur lors de la création du compte');
      }
      throw error;
    }
  };

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      const result = await signInWithPopup(auth, provider);
      await createUserDocument(result.user);
      toast.success('Connexion avec Google réussie !');
    } catch (error: any) {
      console.error('Google sign in error:', error);
      if (error.code === 'auth/popup-blocked') {
        toast.error('Pop-up bloqué ! Veuillez autoriser les pop-ups pour ce site dans votre navigateur');
      } else if (error.code === 'auth/popup-closed-by-user') {
        toast.error('Connexion annulée');
      } else if (error.code === 'auth/cancelled-popup-request') {
        // Don't show error for cancelled popup
        return;
      } else {
        toast.error('Erreur de connexion avec Google');
      }
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      toast.success('Déconnection réussie');
    } catch (error: any) {
      toast.error('Erreur lors de la déconnection');
      throw error;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      
      if (user) {
        await createUserDocument(user);
      } else {
        setCurrentUser(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    firebaseUser,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};