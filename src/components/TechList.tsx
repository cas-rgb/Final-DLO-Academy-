import React from 'react';

interface TechListProps {
    title: string;
    items: string[];
    backgroundImage?: string;
}

const TechList: React.FC<TechListProps> = ({ title, items, backgroundImage }) => {
    return (
        <div className="relative bg-black/40 backdrop-blur-md border border-primary/30 rounded-xl overflow-hidden font-mono text-sm shadow-glass group">
            {/* Background Image (Optional) */}
            {backgroundImage && (
                <div className="absolute inset-0 z-0">
                    <img src={backgroundImage} alt="" className="w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-500" />
                    <div className="absolute inset-0 bg-black/80"></div>
                </div>
            )}

            {/* Content Container */}
            <div className="relative z-10">
                {/* Header */}
                <div className="bg-primary/10 px-4 py-2 border-b border-primary/20 flex justify-between items-center">
                    <span className="font-bold text-primary uppercase tracking-wider">{title}</span>
                    <div className="flex space-x-1">
                        <div className="w-2 h-2 rounded-full bg-gray-500/30"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-500/30"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-500/30"></div>
                    </div>
                </div>

                {/* List Items */}
                <div className="p-4 space-y-2">
                    {items.map((item, idx) => (
                        <div key={idx} className="flex items-start space-x-3 group text-gray-300 hover:text-white transition-colors">
                            <span className="text-primary/50 shrink-0 select-none opacity-50 group-hover:opacity-100">[{String(idx + 1).padStart(2, '0')}] &gt;</span>
                            <span className="leading-relaxed">{item}</span>
                        </div>
                    ))}
                </div>

                {/* Footer / Status Line */}
                <div className="bg-primary/5 px-4 py-1 text-[10px] text-primary/40 border-t border-primary/10 flex justify-between">
                    <span>BUFFER: OK</span>
                    <span className="animate-pulse">_</span>
                </div>
            </div>
        </div>
    );
};

export default TechList;
