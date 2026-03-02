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
    demoFacilitatorLogin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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
                setUser(null);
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

    const handleDemoFacilitatorLogin = async () => {
        setLoading(true);
        const demoUser: User = {
            id: 'demo-facilitator-123',
            name: 'Demo Facilitator',
            email: 'demo.facilitator@example.com',
            role: UserRole.FACILITATOR,
            bio: 'Managing DLO Academy courses.',
            location: 'Demo City',
            profilePicture: 'https://ui-avatars.com/api/?name=Demo+Facilitator&background=c59931&color=fff'
        };
        setUser(demoUser);
        setLoading(false);
    };

    const value = {
        user,
        loading,
        login: loginWithEmailAndPassword,
        signup: signUpWithEmailAndPassword,
        socialLogin,
        logout,
        updateProfile,
        sendSignInLink: sendSignInLinkToEmail,
        demoLogin: handleDemoLogin,
        demoFacilitatorLogin: handleDemoFacilitatorLogin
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
