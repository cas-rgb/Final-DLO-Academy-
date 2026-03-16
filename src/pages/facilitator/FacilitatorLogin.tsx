import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { getUserProfile } from '../../services/databaseService';
import dloLogo from '../../assets/dlo-logo-official.svg';
import { LockClosedIcon, EnvelopeIcon } from '@heroicons/react/24/outline';

const GoogleIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" />
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.223 0-9.605-3.657-11.28-8.584l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.574l6.19 5.238C42.021 35.596 44 30.032 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
);

const FacilitatorLogin: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const { login, logout, socialLogin, devFacilitatorLogin, isDevFacilitatorLoginEnabled } = useAuth();
    const navigate = useNavigate();

    const finalizeFacilitatorAccess = async (uid: string) => {
        const userProfile = await getUserProfile(uid);

        if (userProfile?.role === UserRole.FACILITATOR || userProfile?.role === UserRole.ADMIN) {
            navigate('/facilitator/dashboard');
            return;
        }

        await logout();
        throw new Error('Access Denied. Facilitator privileges required.');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const result = await login(email, password);
            await finalizeFacilitatorAccess(result.user.uid);
        } catch (err: any) {
            setError(err.message || 'Failed to login. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError(null);
        setIsLoading(true);

        try {
            const result = await socialLogin('google');
            await finalizeFacilitatorAccess(result.user.uid);
        } catch (err: any) {
            if (err?.code === 'auth/popup-closed-by-user') {
                setError('Google sign-in was cancelled.');
            } else if (err?.code === 'auth/popup-blocked') {
                setError('Popup blocked by browser. Allow popups and try again.');
            } else {
                setError(err.message || 'Failed to sign in with Google.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleDevLogin = async () => {
        setError(null);
        setIsLoading(true);

        try {
            await devFacilitatorLogin();
            navigate('/facilitator/dashboard');
        } catch (err: any) {
            setError(err.message || 'Failed to start local facilitator session.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden font-sans">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full -mr-48 -mt-48 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full -ml-48 -mb-48 blur-3xl"></div>

            <div className="max-w-md w-full px-6 relative z-10">
                <div className="text-center mb-6">
                    <img src={dloLogo} alt="DLO Academy" className="h-16 md:h-20 mx-auto mb-4" />
                    <h1 className="text-2xl font-black text-black tracking-tighter uppercase italic">Facilitator Portal</h1>
                    <p className="text-gray-500 mt-1 text-[10px] font-bold uppercase tracking-widest">Secure Gateway</p>
                </div>

                <div className="bg-white/70 backdrop-blur-2xl p-6 md:p-8 rounded-[2.5rem] shadow-2xl border border-white/50">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-r-lg">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Facilitator Email</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Security Key</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <LockClosedIcon className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="********"
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-primary text-white py-4 px-6 rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 hover:scale-[1.02] transform transition-all disabled:opacity-70 disabled:hover:scale-100"
                        >
                            {isLoading ? 'Verifying...' : 'Access Backend'}
                        </button>

                        <div className="relative flex py-1 items-center">
                            <div className="flex-grow border-t border-gray-100"></div>
                            <span className="flex-shrink mx-4 text-gray-400 text-xs font-bold uppercase tracking-widest">Or</span>
                            <div className="flex-grow border-t border-gray-100"></div>
                        </div>

                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                            className="w-full bg-white text-gray-700 py-3 px-6 rounded-xl font-bold border border-gray-200 hover:bg-gray-50 transition-all flex items-center justify-center space-x-3 text-sm disabled:opacity-70"
                        >
                            <GoogleIcon />
                            <span>Continue With Google</span>
                        </button>
                    </form>

                    <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black">
                            Internal System Access Only
                        </p>
                    </div>

                    {isDevFacilitatorLoginEnabled && (
                        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">
                                Local QA Access
                            </p>
                            <button
                                type="button"
                                onClick={handleDevLogin}
                                disabled={isLoading}
                                className="w-full bg-slate-900 text-white py-3 px-4 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all disabled:opacity-70"
                            >
                                Enter Local Facilitator Session
                            </button>
                        </div>
                    )}
                </div>

                <button
                    onClick={() => navigate('/')}
                    className="mt-6 w-full text-center text-[10px] text-gray-400 uppercase tracking-widest font-black hover:text-primary transition-colors"
                >
                    &larr; Return to Main Site
                </button>
            </div>
        </div>
    );
};

export default FacilitatorLogin;
