import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, UserRole } from '../types';
import {
    onAuthStateChangedListener,
    loginWithEmailAndPassword,
    signUpWithEmailAndPassword,
    socialLogin,
    logout,
    createUserProfileDocument,
    getUserProfile,
    updateUserProfile as updateUserProfileInDb,
    sendSignInLinkToEmail,
    isSignInWithEmailLink,
    signInWithEmailLink,
} from '../services/databaseService';
import { User as FirebaseUser } from 'firebase/auth';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: typeof loginWithEmailAndPassword;
    signup: (email: string, password: string, name: string) => Promise<any>;
    socialLogin: typeof socialLogin;
    logout: typeof logout;
    updateProfile: (data: Partial<User>) => Promise<void>;
    sendSignInLink: typeof sendSignInLinkToEmail;
    demoLogin: () => Promise<void>;
    devLearnerLogin: () => Promise<void>;
    devFacilitatorLogin: () => Promise<void>;
    isDevLearnerLoginEnabled: boolean;
    isDevFacilitatorLoginEnabled: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const DEV_LEARNER_STORAGE_KEY = 'dlo-dev-learner-session';
const DEV_FACILITATOR_STORAGE_KEY = 'dlo-dev-facilitator-session';
const isDevLearnerLoginEnabled = import.meta.env.VITE_ENABLE_LOCAL_LEARNER_LOGIN === 'true';
const isDevFacilitatorLoginEnabled = import.meta.env.VITE_ENABLE_LOCAL_FACILITATOR_LOGIN === 'true';

const getStoredDevUser = (): User | null => {
    if (isDevLearnerLoginEnabled) {
        const learner = window.localStorage.getItem(DEV_LEARNER_STORAGE_KEY);
        if (learner) {
            try {
                return JSON.parse(learner) as User;
            } catch {
                window.localStorage.removeItem(DEV_LEARNER_STORAGE_KEY);
            }
        }
    }

    if (!isDevFacilitatorLoginEnabled) return null;

    const stored = window.localStorage.getItem(DEV_FACILITATOR_STORAGE_KEY);
    if (!stored) return null;

    try {
        return JSON.parse(stored) as User;
    } catch {
        window.localStorage.removeItem(DEV_FACILITATOR_STORAGE_KEY);
        return null;
    }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isSignInWithEmailLink(window.location.href)) {
            let email = window.localStorage.getItem('emailForSignIn');
            if (!email) {
                email = window.prompt('Please provide your email for confirmation');
            }
            if (email) {
                signInWithEmailLink(email, window.location.href).catch((error) => {
                    console.error('Sign in with email link error', error);
                });
            }
            window.history.replaceState({}, document.title, window.location.pathname);
        }

        const unsubscribe = onAuthStateChangedListener(async (authUser: FirebaseUser | null) => {
            if (authUser) {
                try {
                    setUser({
                        id: authUser.uid,
                        email: authUser.email || '',
                        name: authUser.displayName || 'Learner',
                        role: UserRole.LEARNER,
                        profilePicture: authUser.photoURL || undefined,
                    } as User);

                    const profile = await getUserProfile(authUser.uid);
                    if (profile) {
                        setUser((prev) => ({ ...prev!, ...profile }));
                    } else {
                        createUserProfileDocument(authUser).catch(console.error);
                    }
                } catch (error) {
                    console.error('Error fetching user profile:', error);
            }
        } else {
                setUser(getStoredDevUser());
            }
            setLoading(false);
        });

        const safetyTimeout = setTimeout(() => {
            setLoading((currentLoading) => {
                if (currentLoading) {
                    console.warn("Auth loading timed out. Forcing app to load.");
                    return false;
                }
                return currentLoading;
            });
        }, 3000);

        return () => {
            unsubscribe();
            clearTimeout(safetyTimeout);
        };
    }, []);

    const updateProfile = async (data: Partial<User>) => {
        if (!user) return;
        await updateUserProfileInDb(user.id, data);
        setUser((prev) => (prev ? { ...prev, ...data } : null));
    };

    const handleDemoLogin = async () => {
        setLoading(true);
        const demoUser: User = {
            id: 'demo-user-123',
            name: 'Demo Learner',
            email: 'demo@example.com',
            role: UserRole.LEARNER,
            bio: 'Exploring DLO Academy.',
            location: 'Demo City',
            profilePicture: 'https://ui-avatars.com/api/?name=Demo+Learner&background=c59931&color=fff'
        };
        setUser(demoUser);
        setLoading(false);
    };

    const handleDevFacilitatorLogin = async () => {
        const devUser: User = {
            id: 'dev-facilitator-local',
            name: 'Local Facilitator',
            email: 'facilitator.local@dlo.dev',
            role: UserRole.FACILITATOR,
            bio: 'Local-only facilitator session for QA.',
            location: 'Local QA',
            profilePicture: 'https://ui-avatars.com/api/?name=Local+Facilitator&background=0f172a&color=fff',
        };

        window.localStorage.setItem(DEV_FACILITATOR_STORAGE_KEY, JSON.stringify(devUser));
        window.localStorage.removeItem(DEV_LEARNER_STORAGE_KEY);
        setUser(devUser);
        setLoading(false);
    };

    const handleDevLearnerLogin = async () => {
        const devUser: User = {
            id: 'mock-user-123',
            name: 'Demo Learner',
            email: 'demo.learner@dlo.academy',
            role: UserRole.LEARNER,
            bio: 'Local-only learner session for QA.',
            location: 'Local QA',
            profilePicture: 'https://ui-avatars.com/api/?name=Demo+Learner&background=c59931&color=fff&size=128',
        };

        window.localStorage.setItem(DEV_LEARNER_STORAGE_KEY, JSON.stringify(devUser));
        window.localStorage.removeItem(DEV_FACILITATOR_STORAGE_KEY);
        setUser(devUser);
        setLoading(false);
    };

    const wrappedLogout = async () => {
        window.localStorage.removeItem(DEV_LEARNER_STORAGE_KEY);
        window.localStorage.removeItem(DEV_FACILITATOR_STORAGE_KEY);
        await logout();
    };

    const value = {
        user,
        loading,
        login: loginWithEmailAndPassword,
        signup: signUpWithEmailAndPassword,
        socialLogin,
        logout: wrappedLogout,
        updateProfile,
        sendSignInLink: sendSignInLinkToEmail,
        demoLogin: handleDemoLogin,
        devLearnerLogin: handleDevLearnerLogin,
        devFacilitatorLogin: handleDevFacilitatorLogin,
        isDevLearnerLoginEnabled,
        isDevFacilitatorLoginEnabled
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
