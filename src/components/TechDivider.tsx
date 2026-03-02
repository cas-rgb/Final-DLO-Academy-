import React from 'react';

const TechDivider: React.FC = () => {
    return (
        <div className="relative w-full h-16 flex items-center justify-center overflow-hidden my-8">
            {/* Center Node */}
            <div className="relative z-10 w-4 h-4 bg-primary rotated-45 transform rotate-45 border-2 border-white shadow-[0_0_15px_rgba(197,153,49,0.8)]"></div>

            {/* Horizontal Lines */}
            <div className="absolute top-1/2 left-0 w-1/2 h-px bg-gradient-to-r from-transparent via-primary to-primary opacity-50"></div>
            <div className="absolute top-1/2 right-0 w-1/2 h-px bg-gradient-to-l from-transparent via-primary to-primary opacity-50"></div>

            {/* Traveling Pulses */}
            <div className="absolute top-1/2 left-0 w-1/2 h-1 overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-full bg-gradient-to-l from-white to-transparent opacity-70 animate-scan-left"></div>
            </div>
            <div className="absolute top-1/2 right-0 w-1/2 h-1 overflow-hidden">
                <div className="absolute top-0 left-0 w-20 h-full bg-gradient-to-r from-white to-transparent opacity-70 animate-scan-right"></div>
            </div>
        </div>
    );
};

export default TechDivider;
