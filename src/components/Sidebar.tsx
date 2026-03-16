import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Squares2X2Icon,
    SparklesIcon,
    UserIcon,
    ArrowRightStartOnRectangleIcon,
    Bars3Icon,
    XMarkIcon
} from './icons';
import dloLogo from '../assets/dlo-logo-official.svg';

export const Sidebar: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Failed to log out', error);
        }
    };

    const isActive = (path: string) => location.pathname.startsWith(path);

    const NavItem = ({ path, icon: Icon, label }: { path: string; icon: any; label: string }) => (
        <button
            onClick={() => {
                navigate(path);
                setIsMobileOpen(false);
            }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group ${isActive(path)
                ? 'bg-gradient-to-r from-primary/10 to-primary/5 text-primary border border-primary/20 shadow-sm'
                : 'text-text-muted hover:bg-surface hover:text-text-main hover:shadow-sm'
                }`}
        >
            <Icon className={`w-5 h-5 ${isActive(path) ? 'text-primary' : 'text-gray-400 group-hover:text-primary transition-colors'}`} />
            <span className="font-medium">{label}</span>
            {isActive(path) && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(197,153,49,0.5)]"></div>
            )}
        </button>
    );

    return (
        <>
            {/* Mobile Trigger */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-surface/95 backdrop-blur-md border-b border-primary/20 flex items-center justify-between px-4 z-50">
                <img src={dloLogo} alt="DLO" className="h-8 w-auto" />
                <button
                    onClick={() => setIsMobileOpen(true)}
                    className="p-2 text-gray-600 hover:text-primary transition-colors"
                >
                    <Bars3Icon className="w-6 h-6" />
                </button>
            </div>

            {/* Mobile Backdrop */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-50 md:hidden backdrop-blur-sm"
                    onClick={() => setIsMobileOpen(false)}
                ></div>
            )}

            {/* Sidebar Container */}
            <aside className={`
                fixed top-0 left-0 z-50 h-screen w-72 bg-surface/95 backdrop-blur-xl border-r border-primary/20 transition-transform duration-300 ease-in-out
                ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
            `}>
                <div className="flex flex-col h-full p-6">
                    {/* Logo Area */}
                    <div className="flex items-center justify-between mb-10">
                        <img
                            src={dloLogo}
                            alt="DLO Academy"
                            className="h-12 w-auto cursor-pointer"
                            onClick={() => navigate('/dashboard')}
                        />
                        <button
                            onClick={() => setIsMobileOpen(false)}
                            className="md:hidden p-1 text-gray-400 hover:text-primary"
                        >
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 space-y-2">
                        <div className="text-xs font-bold text-gray-400 mb-4 px-4 uppercase tracking-widest">Menu</div>

                        <NavItem path="/dashboard" icon={Squares2X2Icon} label="Dashboard" />

                    </nav>

                    {/* User Profile (Bottom) */}
                    <div className="mt-auto pt-6 border-t border-gray-200">
                        <button
                            onClick={() => navigate('/profile')}
                            className="flex items-center space-x-3 w-full p-3 rounded-xl hover:bg-white/50 transition-colors mb-2 group"
                        >
                            {user?.profilePicture ? (
                                <img src={user.profilePicture} alt="" className="h-10 w-10 rounded-full object-cover border-2 border-primary/20 group-hover:border-primary transition-colors" />
                            ) : (
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary border-2 border-transparent group-hover:border-primary transition-colors">
                                    <UserIcon className="w-5 h-5" />
                                </div>
                            )}
                            <div className="text-left flex-1">
                                <p className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors">
                                    {user?.name || 'User Profile'}
                                </p>
                                <p className="text-xs text-gray-500">View Profile</p>
                            </div>
                        </button>

                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center space-x-2 p-3 text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        >
                            <ArrowRightStartOnRectangleIcon className="w-5 h-5" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};
