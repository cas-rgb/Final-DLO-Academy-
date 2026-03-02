import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserIcon, ArrowRightStartOnRectangleIcon, Bars3Icon, XMarkIcon } from './icons';
import dloLogo from '../assets/dlo-logo-official.svg';

export const Header: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Failed to log out', error);
        }
    };

    const isActive = (path: string) => location.pathname.startsWith(path);

    return (
        <header className="bg-white border-b border-gray-100 sticky top-0 z-50 transition-all duration-300 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <div className="flex-shrink-0 flex items-center cursor-pointer py-1" onClick={() => navigate('/dashboard')}>
                            <img className="h-14 w-auto object-contain" src={dloLogo} alt="DLO Identity" />
                        </div>
                        <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${isActive('/dashboard') ? 'border-[#D0A700] text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
                            >
                                Dashboard
                            </button>
                        </div>
                    </div>

                    <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
                        <button
                            onClick={() => navigate('/profile')}
                            className={`flex items-center text-sm font-medium ${isActive('/profile') ? 'text-[#D0A700]' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            {user?.profilePicture ? (
                                <img src={user.profilePicture} alt="" className="h-8 w-8 rounded-full mr-2 object-cover border border-gray-200" />
                            ) : (
                                <UserIcon className="h-5 w-5 mr-1" />
                            )}
                            <span>{user?.name?.split(' ')[0] || 'Profile'}</span>
                        </button>
                        <button
                            onClick={handleLogout}
                            className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors"
                            title="Sign out"
                        >
                            <ArrowRightStartOnRectangleIcon className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="-mr-2 flex items-center sm:hidden">
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#D0A700]"
                        >
                            <span className="sr-only">Open main menu</span>
                            {isMobileMenuOpen ? (
                                <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                            ) : (
                                <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            {isMobileMenuOpen && (
                <div className="sm:hidden bg-surface border-t border-primary/20">
                    <div className="pt-2 pb-3 space-y-1">
                        <button
                            onClick={() => { navigate('/dashboard'); setIsMobileMenuOpen(false); }}
                            className={`block w-full text-left pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/dashboard') ? 'bg-[#fffaf0] border-[#D0A700] text-[#D0A700]' : 'border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700'}`}
                        >
                            Dashboard
                        </button>

                        <button
                            onClick={() => { navigate('/profile'); setIsMobileMenuOpen(false); }}
                            className={`block w-full text-left pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/profile') ? 'bg-[#fffaf0] border-[#D0A700] text-[#D0A700]' : 'border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700'}`}
                        >
                            Profile
                        </button>
                        <button
                            onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                            className="block w-full text-left pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            )}
        </header>
    );
};
