import React from 'react';

const LavaLampBackground: React.FC = () => {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {/* Orb 1 - Large & Slow */}
            <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-gradient-to-br from-yellow-300/30 via-orange-400/20 to-yellow-600/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>

            {/* Orb 2 - Medium & Offset */}
            <div className="absolute top-[20%] right-[-10%] w-[35rem] h-[35rem] bg-gradient-to-bl from-gold-light/40 via-yellow-500/20 to-orange-500/30 rounded-full mix-blend-overlay filter blur-3xl opacity-60 animate-blob animation-delay-2000"></div>

            {/* Orb 3 - Small & Fast - "The Bubble" */}
            <div className="absolute bottom-[-10%] left-[20%] w-[30rem] h-[30rem] bg-gradient-to-tr from-yellow-200/40 via-orange-300/20 to-yellow-400/30 rounded-full mix-blend-color-dodge filter blur-3xl opacity-60 animate-blob animation-delay-4000"></div>

            {/* Circuit Board / Tech Accent (Subtle) */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #D0A700 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
        </div>
    );
};

export default LavaLampBackground;
