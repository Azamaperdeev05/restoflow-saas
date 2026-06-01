import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, User as FirebaseUser } from 'firebase/auth';
import { collection, doc, setDoc, getDocs } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export interface AuthUser {
  id: string;
  email: string | null;
}

interface AuthContextType {
  session: any | null; // Unused, kept for backward compatibility
  user: AuthUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
  isPlaceholderKey: boolean;
}

const isPlaceholderKey = !import.meta.env.VITE_FIREBASE_API_KEY || 
                         import.meta.env.VITE_FIREBASE_API_KEY.includes('Placeholder');

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  loading: true,
  signOut: async () => {},
  isPlaceholderKey: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isPlaceholderKey) {
      setLoading(false);
      return;
    }

    // Self-healing: Seed initial subscription plans into empty database
    const seedPlans = async () => {
      try {
        const plansSnap = await getDocs(collection(db, 'subscription_plans'));
        if (plansSnap.empty) {
          const plans = [
            {
              id: 'free',
              code: 'free',
              name: 'Free Start',
              priceMonthly: 0,
              maxBranches: 1,
              maxProducts: 50,
              maxOrdersPerMonth: 100,
              features: { analytics: false, api: false, ai: false }
            },
            {
              id: 'pro',
              code: 'pro',
              name: 'Pro Growth',
              priceMonthly: 4900,
              maxBranches: 3,
              maxProducts: 500,
              maxOrdersPerMonth: null,
              features: { analytics: true, api: false, ai: false }
            },
            {
              id: 'business',
              code: 'business',
              name: 'Business',
              priceMonthly: 14900,
              maxBranches: 10,
              maxProducts: 10000,
              maxOrdersPerMonth: null,
              features: { analytics: true, api: true, ai: true }
            }
          ];

          for (const plan of plans) {
            await setDoc(doc(db, 'subscription_plans', plan.id), {
              code: plan.code,
              name: plan.name,
              priceMonthly: plan.priceMonthly,
              maxBranches: plan.maxBranches,
              maxProducts: plan.maxProducts,
              maxOrdersPerMonth: plan.planOrdersPerMonth || plan.maxOrdersPerMonth || null,
              features: plan.features,
              createdAt: new Date().toISOString()
            });
          }
          console.log('RestoFlow: Seeded subscription plans successfully!');
        }
      } catch (e) {
        console.warn('Subscription plans seeding skipped (check Firestore Security Rules or project configuration):', e);
      }
    };

    seedPlans();

    // Listen for Firebase auth state changes with safe error catching
    const unsubscribe = onAuthStateChanged(
      auth, 
      (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email,
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      },
      (error) => {
        console.warn('Firebase Auth state changed error caught safely:', error.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const signOut = async () => {
    if (isPlaceholderKey) {
      setUser(null);
      return;
    }
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider value={{ session: null, user, loading, signOut, isPlaceholderKey }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
