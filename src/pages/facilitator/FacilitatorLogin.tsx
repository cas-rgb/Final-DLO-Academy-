import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { getUserProfile } from '../../services/databaseService';
import dloLogo from '../../assets/dlo-logo-official.svg';
import { LockClosedIcon, EnvelopeIcon, SparklesIcon } from '@heroicons/react/24/outline';

const FacilitatorLogin: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const { login, logout, demoFacilitatorLogin } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const result = await login(email, password);
            const userProfile = await getUserProfile(result.user.uid);

            if (userProfile?.role === UserRole.FACILITATOR || userProfile?.role === UserRole.ADMIN) {
                navigate('/facilitator/dashboard');
            } else {
                await logout();
                setError('Access Denied. Facilitator privileges required.');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to login. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden font-sans">
            {/* Background Decorative Elements */}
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
                                    placeholder="••••••••"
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

                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-gray-100"></div>
                            <span className="flex-shrink mx-4 text-gray-400 text-xs font-bold uppercase tracking-widest">Or</span>
                            <div className="flex-grow border-t border-gray-100"></div>
                        </div>

                        <button
                            type="button"
                            onClick={async () => {
                                await demoFacilitatorLogin();
                                navigate('/facilitator/dashboard');
                            }}
                            className="w-full bg-white text-gray-700 py-3 px-6 rounded-xl font-bold border border-gray-200 hover:bg-gray-50 transition-all flex items-center justify-center space-x-2 text-sm"
                        >
                            <SparklesIcon className="w-4 h-4 text-gold" />
                            <span>Quick Demo Access</span>
                        </button>
                    </form>

                    <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black">
                            Internal System Access Only
                        </p>
                    </div>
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
