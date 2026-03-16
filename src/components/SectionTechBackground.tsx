import React from 'react';

const SectionTechBackground: React.FC<{ opacity?: string }> = ({ opacity = "0.05" }) => {
    return (
        <div className={`absolute inset-0 pointer-events-none z-0 overflow-hidden`}>
            {/* 1. Circuit Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(197,153,49,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(197,153,49,0.1)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"></div>

            {/* 2. Floating Tech Particles */}
            <div className="absolute top-10 left-10 w-2 h-2 bg-primary/40 rounded-full animate-pulse"></div>
            <div className="absolute bottom-10 right-10 w-3 h-3 bg-primary/30 rotate-45 border border-primary/50 animate-spin-slow"></div>
            <div className="absolute top-1/3 right-[10%] w-20 h-20 border border-primary/10 rounded-full animate-pulse-slow"></div>

            {/* 3. Diagonal Data Lines */}
            <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(197,153,49,0.03)_10px,rgba(197,153,49,0.03)_11px)]"></div>
        </div>
    );
};

export default SectionTechBackground;
