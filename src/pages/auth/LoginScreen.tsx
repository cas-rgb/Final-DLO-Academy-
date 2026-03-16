import React, { useState, useEffect } from 'react';
import { EnvelopeIcon, LockClosedIcon, ArrowPathIcon } from '../../components/icons';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import dloLogo from '../../assets/dlo-logo-official.svg';

const LoginScreen: React.FC = () => {
    const { login, sendSignInLink, socialLogin, user, devLearnerLogin, isDevLearnerLoginEnabled } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [loginMethod, setLoginMethod] = useState<'password' | 'link'>('password');
    const [linkSent, setLinkSent] = useState(false);
    const [isBrowserOffline, setIsBrowserOffline] = useState(!navigator.onLine);

    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
        const handleOnline = () => setIsBrowserOffline(false);
        const handleOffline = () => setIsBrowserOffline(true);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [user, navigate]);

    const mapFirebaseAuthError = (errorCode: string) => {
        switch (errorCode) {
            case 'auth/user-not-found':
            case 'auth/wrong-password':
            case 'auth/invalid-credential':
                return 'Invalid email or password.';
            case 'auth/too-many-requests':
                return 'Access to this account has been temporarily disabled due to many failed login attempts. Please try again later.';
            default:
                return 'An unexpected error occurred. Please try again.';
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        setLinkSent(false);

        if (loginMethod === 'password') {
            try {
                await login(email, password);
            } catch (err: any) {
                setError(mapFirebaseAuthError(err.code));
            } finally {
                setIsLoading(false);
            }
            return;
        }

        try {
            await sendSignInLink(email);
            setLinkSent(true);
        } catch (err) {
            setError('Could not send link. Please check the email address and try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
        setError('');
        setIsLoading(true);
        try {
            await socialLogin(provider);
        } catch (err: any) {
            console.error('Social login error:', err);
            if (err.code === 'auth/popup-closed-by-user') {
                setError('Sign-in cancelled. Please try again.');
            } else if (err.code === 'auth/popup-blocked') {
                setError('Popup blocked by browser. Please allow popups for this site and try again.');
            } else {
                setError(`Failed to sign in with ${provider}. Please try again.`);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleDevLogin = async () => {
        setError('');
        setIsLoading(true);
        try {
            await devLearnerLogin();
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message || 'Failed to start local learner session.');
        } finally {
            setIsLoading(false);
        }
    };

    const GoogleIcon = () => (
        <svg className="w-5 h-5" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
            <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" />
            <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.223 0-9.605-3.657-11.28-8.584l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
            <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.574l6.19 5.238C42.021 35.596 44 30.032 44 24c0-1.341-.138-2.65-.389-3.917z" />
        </svg>
    );

    return (
        <div className="h-screen bg-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full z-0 opacity-20 pointer-events-none">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary rounded-full blur-3xl"></div>
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary rounded-full blur-3xl"></div>
            </div>

            <div className="bg-white/70 backdrop-blur-2xl shadow-2xl rounded-[2.5rem] p-6 md:p-8 max-w-md w-full relative z-10 border border-white/50">
                <div className="text-center mb-4 relative">
                    <button
                        onClick={() => navigate('/')}
                        className="absolute -top-8 left-0 flex items-center space-x-2 text-gray-500 hover:text-black transition-all group"
                    >
                        <div className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center group-hover:border-black group-hover:bg-black/5">
                            <span className="text-sm">&larr;</span>
                        </div>
                        <span className="text-[8px] font-black uppercase tracking-[0.2em]">Exit</span>
                    </button>
                    <img src={dloLogo} alt="DLO Academy Logo" className="h-16 md:h-20 w-auto mx-auto mb-4" />
                    <h1 className="text-2xl font-black text-black tracking-tighter font-display">Student Portal</h1>
                    <p className="text-gray-600 text-[10px] font-medium uppercase tracking-widest">Empowering the Green Economy</p>
                </div>

                <div className="flex justify-center space-x-4 border-b border-gray-200 mb-4 pb-1">
                    <button
                        onClick={() => { setLoginMethod('password'); setError(''); setLinkSent(false); }}
                        className={`px-4 py-1 text-xs font-bold transition-colors border-b-2 ${loginMethod === 'password' ? 'border-[#D0A700] text-[#D0A700]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        Password
                    </button>
                    <button
                        onClick={() => { setLoginMethod('link'); setError(''); setLinkSent(false); }}
                        className={`px-4 py-1 text-xs font-bold transition-colors border-b-2 ${loginMethod === 'link' ? 'border-[#D0A700] text-[#D0A700]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        Login Link
                    </button>
                </div>

                {isBrowserOffline && (
                    <div className="bg-[#D0A700]/10 border-l-4 border-[#D0A700] text-[#A68500] p-4 mb-6" role="alert">
                        <p className="font-bold">You are offline</p>
                        <p>Please connect to the internet to sign in.</p>
                    </div>
                )}

                {linkSent ? (
                    <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 my-6 text-center" role="alert">
                        <p className="font-bold">Link Sent!</p>
                        <p>Check your email inbox at <strong>{email}</strong> for a link to sign in.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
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
                        {loginMethod === 'password' && (
                            <div className="mb-4">
                                <div className="flex justify-between items-baseline mb-2">
                                    <label className="block text-gray-700 text-sm font-bold" htmlFor="password">
                                        Password
                                    </label>
                                    <button type="button" onClick={() => navigate('/forgot-password')} className="text-xs text-[#D0A700] hover:underline" disabled={isBrowserOffline}>Forgot Password?</button>
                                </div>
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
                                        disabled={isLoading || isBrowserOffline}
                                    />
                                </div>
                            </div>
                        )}
                        {error && <p className="text-red-500 text-xs mb-4">{error}</p>}
                        <div className="mb-6">
                            <button
                                className="bg-[#D0A700] hover:bg-[#A68500] text-white font-bold py-3 px-4 rounded focus:outline-none focus:shadow-outline w-full text-lg disabled:bg-[#D0A700]/20 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                                type="submit"
                                disabled={isLoading || isBrowserOffline || !email}
                            >
                                {isLoading ? (
                                    <>
                                        <ArrowPathIcon className="animate-spin h-5 w-5 mr-3" />
                                        <span>{loginMethod === 'password' ? 'Signing In...' : 'Sending Link...'}</span>
                                    </>
                                ) : (loginMethod === 'password' ? 'Sign In' : 'Send Sign-In Link')}
                            </button>
                        </div>
                    </form>
                )}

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
                    >
                        <GoogleIcon />
                        <span className="ml-3">Continue with Google</span>
                    </button>
                </div>

                <div className="text-center mt-4 text-xs text-gray-500">
                    <p>Don't have an account? <button onClick={() => navigate('/signup')} className="font-bold text-[#D0A700] hover:underline ml-1" disabled={isBrowserOffline}>Sign Up</button></p>
                </div>

                {isDevLearnerLoginEnabled && (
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
                            Enter Local Learner Session
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LoginScreen;
