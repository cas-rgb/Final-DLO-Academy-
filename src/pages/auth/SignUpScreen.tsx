import React, { useState, useEffect } from 'react';
import { EnvelopeIcon, LockClosedIcon, UserIcon, ArrowPathIcon } from '../../components/icons';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import dloLogo from '../../assets/dlo-logo-official.svg';

const SignUpScreen: React.FC = () => {
    const { signup, socialLogin, user } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isBrowserOffline, setIsBrowserOffline] = useState(!navigator.onLine);

    const logoUrl = dloLogo;

    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    useEffect(() => {
        const handleOnline = () => setIsBrowserOffline(false);
        const handleOffline = () => setIsBrowserOffline(true);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const mapFirebaseAuthError = (errorCode: string) => {
        switch (errorCode) {
            case 'auth/email-already-in-use':
                return 'This email is already in use. Please log in instead.';
            case 'auth/invalid-email':
                return 'Please enter a valid email address.';
            case 'auth/weak-password':
                return 'Password should be at least 6 characters.';
            case 'auth/popup-closed-by-user':
                return 'Sign-in cancelled. Please try again.';
            case 'auth/popup-blocked':
                return 'Popup blocked. Please allow popups for this site.';
            default:
                return `Error: ${errorCode || 'Unknown'}. ${errorCode ? '' : 'See console for details.'}`;
        }
    };

    const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
        setError('');
        setIsLoading(true);
        try {
            await socialLogin(provider);
        } catch (err: any) {
            console.error("Social login error:", err);
            // Fallback to error message if code is missing
            const errorMessage = err.code ? mapFirebaseAuthError(err.code) : `Login Failed: ${err.message || 'Unknown error'}`;
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError("Passwords don't match");
            return;
        }

        setIsLoading(true);
        try {
            await signup(email, password, name);
            // On successful signup, AuthContext state changes, triggering redirect in useEffect
        } catch (err: any) {
            setError(mapFirebaseAuthError(err.code));
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
            <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full">
                <div className="text-center mb-6">
                    <img src={logoUrl} alt="DLO Academy Logo" className="h-auto w-96 mx-auto mb-8" />
                    <h1 className="text-2xl font-black text-gray-800 font-display">Create Account</h1>
                    <p className="text-gray-500">Join the DLO Academy today.</p>
                </div>

                {isBrowserOffline && (
                    <div className="bg-[#D0A700]/10 border-l-4 border-[#D0A700] text-[#A68500] p-4 mb-6" role="alert">
                        <p className="font-bold">You are offline</p>
                        <p>Please connect to the internet to sign up.</p>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
                            Full Name
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <UserIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                                id="name"
                                type="text"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                disabled={isLoading || isBrowserOffline}
                            />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                            Email Address
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={isLoading || isBrowserOffline}
                            />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                            Password
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <LockClosedIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                                id="password"
                                type="password"
                                placeholder="******************"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                                disabled={isLoading || isBrowserOffline}
                            />
                        </div>
                    </div>
                    <div className="mb-6">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="confirm-password">
                            Confirm Password
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <LockClosedIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                                id="confirm-password"
                                type="password"
                                placeholder="******************"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={6}
                                disabled={isLoading || isBrowserOffline}
                            />
                        </div>
                    </div>
                    {error && <p className="text-red-500 text-xs mb-4">{error}</p>}
                    <div className="mb-6">
                        <button
                            className="bg-[#D0A700] hover:bg-[#A68500] text-white font-bold py-3 px-4 rounded focus:outline-none focus:shadow-outline w-full text-lg disabled:bg-[#D0A700]/20 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                            type="submit"
                            disabled={isLoading || isBrowserOffline}
                        >
                            {isLoading ? (
                                <>
                                    <ArrowPathIcon className="animate-spin h-5 w-5 mr-3" />
                                    <span>Creating Account...</span>
                                </>
                            ) : 'Sign Up'}
                        </button>
                    </div>
                </form>

                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-gray-500">OR</span>
                    </div>
                </div>

                <div className="space-y-3">
                    <button
                        onClick={() => handleSocialLogin('google')}
                        disabled={isLoading || isBrowserOffline}
                        className="w-full inline-flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
                        type="button"
                    >
                        <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path><path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.223 0-9.605-3.657-11.28-8.584l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.574l6.19 5.238C42.021 35.596 44 30.032 44 24c0-1.341-.138-2.65-.389-3.917z"></path></svg>
                        <span>Sign up with Google</span>
                    </button>
                </div>
                <div className="text-center mt-4">
                    <p className="text-gray-600 text-sm">
                        Already have an account?{' '}
                        <button onClick={() => navigate('/login')} className="text-[#D0A700] hover:underline font-bold" disabled={isBrowserOffline}>
                            Log In
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignUpScreen;
