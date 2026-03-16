import React from 'react';

const TechOverlay: React.FC = () => {
    return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
            {/* 1. Grid Overlay - Perspective Floor */}
            <div className="absolute bottom-0 left-0 w-full h-1/3 bg-[linear-gradient(to_right,#D0A700_1px,transparent_1px),linear-gradient(to_bottom,#D0A700_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:linear-gradient(to_top,black,transparent)] opacity-20 transform perspective-[500px] rotateX(60deg) origin-bottom"></div>

            {/* 2. Scanning Line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50 animate-scan"></div>

            {/* 3. Corner Brackets (HUD Style) */}
            <div className="absolute top-10 left-10 w-16 h-16 border-l-2 border-t-2 border-primary/50 rounded-tl-lg"></div>
            <div className="absolute top-10 right-10 w-16 h-16 border-r-2 border-t-2 border-primary/50 rounded-tr-lg"></div>
            <div className="absolute bottom-10 left-10 w-16 h-16 border-l-2 border-b-2 border-primary/50 rounded-bl-lg"></div>
            <div className="absolute bottom-10 right-10 w-16 h-16 border-r-2 border-b-2 border-primary/50 rounded-br-lg"></div>

            {/* 4. Floating Data Points (Decorations) */}
            <div className="absolute top-1/4 left-10 text-[10px] font-mono text-primary/60 flex flex-col space-y-1">
                <span className="animate-pulse">SYS.OVR. RDY</span>
                <span>----------------</span>
                <span className="opacity-50">34.004° N</span>
                <span className="opacity-50">18.466° E</span>
            </div>

            <div className="absolute top-1/3 right-10 text-[10px] font-mono text-primary/60 flex flex-col space-y-1 text-right">
                <span className="animate-pulse">NET.STATUS: <span className="text-green-400">ONLINE</span></span>
                <span>----------------</span>
                <span className="opacity-50">BW: 1044 TB/s</span>
                <span className="opacity-50">LAT: 0.04ms</span>
            </div>

            {/* 6. Central HUD Rings (Behind Logo) */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-primary/20 rounded-full animate-spin-slow opacity-30 border-dashed"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-primary/10 rounded-full animate-reverse-spin opacity-40"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] border-l-2 border-r-2 border-primary/10 rounded-full animate-spin-slow opacity-20 duration-[30s]"></div>

            {/* 7. Circuit Traces (SVG) */}
            <svg className="absolute top-20 right-20 w-64 h-64 opacity-30" viewBox="0 0 100 100" fill="none" stroke="currentColor">
                <path d="M10,10 L30,10 L30,30 L60,30 L60,10" className="text-primary animate-pulse" strokeWidth="0.5" />
                <path d="M90,90 L70,90 L70,70 L40,70 L40,90" className="text-primary animate-pulse animation-delay-2000" strokeWidth="0.5" />
                <circle cx="60" cy="10" r="2" className="fill-primary" />
                <circle cx="40" cy="90" r="2" className="fill-primary" />
            </svg>

            <svg className="absolute bottom-20 left-20 w-64 h-64 opacity-30" viewBox="0 0 100 100" fill="none" stroke="currentColor">
                <path d="M10,90 L10,70 L30,70 L30,50" className="text-primary animate-pulse" strokeWidth="0.5" />
                <circle cx="30" cy="50" r="2" className="fill-primary" />
            </svg>

            {/* 8. Hex Mesh Accent */}
            <div className="absolute top-1/2 right-10 w-24 h-48 bg-[url('https://www.transparenttextures.com/patterns/hexellence.png')] opacity-10 mix-blend-overlay"></div>
        </div>
    );
};

export default TechOverlay;
