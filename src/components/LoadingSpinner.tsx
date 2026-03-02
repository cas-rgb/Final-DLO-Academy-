import React from 'react';
import dloLogo from '../assets/dlo-logo-official.svg';

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading Academy...' }) => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white overflow-hidden relative">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full z-0 opacity-10 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary rounded-full blur-[120px]"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
            {/* Pulsing Logo Container */}
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
                <img
                    src={dloLogo}
                    alt="DLO"
                    className="h-16 relative z-10 animate-pulse transition-all duration-1000"
                />
            </div>

            {/* Premium Gold Spinner */}
            <div className="relative">
                <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-primary animate-spin"></div>
                <div className="absolute inset-0 w-16 h-16 rounded-full border-b-2 border-l-2 border-primary/20 animate-reverse-spin"></div>
            </div>

            <p className="mt-8 text-[10px] font-black text-black uppercase tracking-[0.4em] animate-pulse">
                {message}
            </p>

            <div className="mt-2 h-[1px] w-32 bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>
        </div>

        <style>{`
            @keyframes reverse-spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(-360deg); }
            }
            .animate-reverse-spin {
                animation: reverse-spin 1.5s linear infinite;
            }
        `}</style>
    </div>
);
