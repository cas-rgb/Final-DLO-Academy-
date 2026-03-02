import React from 'react';

const TechImageScanner: React.FC = () => {
    return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
            {/* Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(197,153,49,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(197,153,49,0.1)_1px,transparent_1px)] bg-[size:50px_50px] opacity-20"></div>

            {/* Scanning Line (Vertical) */}
            <div className="absolute top-0 left-0 w-full h-1 bg-primary/50 shadow-[0_0_15px_rgba(197,153,49,0.8)] animate-scan opacity-50"></div>

            {/* Corner Markers */}
            <div className="absolute top-4 left-4 w-4 h-4 border-l-2 border-t-2 border-white/50"></div>
            <div className="absolute top-4 right-4 w-4 h-4 border-r-2 border-t-2 border-white/50"></div>
            <div className="absolute bottom-4 left-4 w-4 h-4 border-l-2 border-b-2 border-white/50"></div>
            <div className="absolute bottom-4 right-4 w-4 h-4 border-r-2 border-b-2 border-white/50"></div>

            {/* Tracking Crosshair */}
            <div className="absolute top-1/2 left-1/2 w-20 h-20 -translate-x-1/2 -translate-y-1/2 border border-white/20 rounded-full flex items-center justify-center opacity-30">
                <div className="w-1 h-1 bg-white rounded-full"></div>
            </div>
        </div>
    );
};

export default TechImageScanner;
