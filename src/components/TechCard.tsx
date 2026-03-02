import React from 'react';

interface TechCardProps {
    children: React.ReactNode;
    className?: string;
    delay?: string;
}

const TechCard: React.FC<TechCardProps> = ({ children, className = "", delay = "0ms" }) => {
    return (
        <div className={`relative group ${className}`} style={{ animationDelay: delay }}>
            {/* Animated Border Gradient */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-primary-dark/30 rounded-3xl blur opacity-30 group-hover:opacity-75 transition duration-1000 group-hover:duration-200 animate-tilt"></div>

            {/* Main Card Content */}
            <div className="relative h-full bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-8 overflow-hidden">

                {/* Tech Corner Brackets */}
                <div className="absolute top-0 left-0 w-8 h-8 border-l-2 border-t-2 border-primary/40 rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-r-2 border-t-2 border-primary/40 rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-l-2 border-b-2 border-primary/40 rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-r-2 border-b-2 border-primary/40 rounded-br-xl"></div>

                {/* Scanning Light Effect on Hover */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent skew-x-12 translate-x-[-200%] group-hover:animate-shine pointer-events-none"></div>

                {/* Internal Grid Texture */}
                <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

                {children}
            </div>
        </div>
    );
};

export default TechCard;
