
import React, { useState, useEffect } from 'react';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithCredential
} from 'firebase/auth';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import { Capacitor } from '@capacitor/core';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { UserProfile, SubscriptionTier, AudioProvider } from '../types';
import { hashString, normalizePhone } from '../services/crypto';

interface AuthContextType {
    user: any;
    userProfile: UserProfile | null;
    loading: boolean;
    login: (email: string, pass: string) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    register: (email: string, pass: string, name: string, phoneNumber?: string) => Promise<void>;
    updateProfileData: (data: { name?: string; photoURL?: string; phoneNumber?: string }) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<any>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fallback de seguridad: si pasan 3 segundos y seguimos cargando, desbloqueamos la UI sí o sí
        const safetyTimeout = setTimeout(() => {
            setLoading(false);
        }, 3000);

        if (Capacitor.isNativePlatform()) {
            GoogleAuth.initialize();
        }


        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            try {
                if (firebaseUser) {
                    // 1. Cargamos de inmediato lo que Firebase nos da para evitar el "Caminante"
                    const preliminaryName = firebaseUser.displayName || 'Discípulo';
                    const preliminaryProfile: UserProfile = {
                        uid: firebaseUser.uid,
                        name: preliminaryName,
                        email: firebaseUser.email || '',
                        initials: preliminaryName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
                        tier: SubscriptionTier.FREE,
                        joinDate: new Date().toISOString(),
                        audioProvider: AudioProvider.NONE,
                        photoUrl: firebaseUser.photoURL || undefined
                    };

                    setUser(firebaseUser);
                    setUserProfile(preliminaryProfile);

                    // 2. Desbloqueamos la UI rápido si ya tenemos lo básico (opcional, pero mejor esperar un poco por el perfil real)
                    // Para Vidda, intentaremos traer el perfil real de Firestore antes de soltar el Loading

                    const docRef = doc(db, 'users', firebaseUser.uid);
                    const docSnap = await getDoc(docRef);

                    if (docSnap.exists()) {
                        // 3. Si existe en Firestore, sobreescribimos con los datos reales y persistentes
                        const data = docSnap.data();
                        setUserProfile({ ...data, uid: firebaseUser.uid } as UserProfile);
                    } else {
                        // 4. Si es nuevo o no tiene doc, persistimos el preliminar
                        await setDoc(docRef, preliminaryProfile);
                    }
                } else {
                    setUser(null);
                    setUserProfile(null);
                }
            } catch (error) {
                console.error("Auth initialization error:", error);
            } finally {
                setLoading(false);
                clearTimeout(safetyTimeout);
            }
        });

        return () => {
            clearTimeout(safetyTimeout);
            unsubscribe();
        };
    }, []);

    const login = async (email: string, pass: string) => {
        await signInWithEmailAndPassword(auth, email, pass);
    };

    const loginWithGoogle = async () => {
        try {
            if (Capacitor.isNativePlatform()) {
                const result = await GoogleAuth.signIn();
                const credential = GoogleAuthProvider.credential(result.authentication.idToken);
                await signInWithCredential(auth, credential);
            } else {
                const provider = new GoogleAuthProvider();
                await signInWithPopup(auth, provider);
            }
        } catch (error) {
            console.error("Google login error:", error);
            throw error;
        }
    };

    const register = async (email: string, pass: string, name: string, phoneNumber?: string) => {
        const res = await createUserWithEmailAndPassword(auth, email, pass);
        await updateProfile(res.user, { displayName: name });

        let phoneNumberHash = '';
        if (phoneNumber) {
            phoneNumberHash = await hashString(normalizePhone(phoneNumber));
        }

        const newProfile: UserProfile = {
            uid: res.user.uid,
            name,
            email,
            initials: name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
            tier: SubscriptionTier.FREE,
            joinDate: new Date().toISOString(),
            audioProvider: AudioProvider.NONE,
            phoneNumber,
            phoneNumberHash
        };

        await setDoc(doc(db, 'users', res.user.uid), newProfile);
        setUserProfile(newProfile);
    };

    const updateProfileData = async (data: { name?: string; photoURL?: string; phoneNumber?: string }) => {
        if (!auth.currentUser) return;

        const updates: any = {};
        if (data.name) updates.displayName = data.name;
        if (data.photoURL) updates.photoURL = data.photoURL;

        await updateProfile(auth.currentUser, updates);

        // Update Firestore
        const docRef = doc(db, 'users', auth.currentUser.uid);
        const firestoreData: any = {};
        if (data.name) {
            firestoreData.name = data.name;
            firestoreData.initials = data.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        }
        if (data.photoURL) firestoreData.photoUrl = data.photoURL;
        if (data.phoneNumber) {
            firestoreData.phoneNumber = data.phoneNumber;
            firestoreData.phoneNumberHash = await hashString(normalizePhone(data.phoneNumber));
        }

        await setDoc(docRef, firestoreData, { merge: true });

        // Update local state
        setUserProfile(prev => prev ? { ...prev, ...firestoreData } : null);
    };

    const logout = async () => {
        sessionStorage.removeItem('vidda_initial_redirect'); // Limpiamos para que al volver a entrar funcione la redirección
        await signOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, userProfile, loading, login, loginWithGoogle, register, updateProfileData, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = React.useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
