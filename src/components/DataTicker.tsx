import React from 'react';

const DataTicker: React.FC = () => {
    return (
        <div className="w-full bg-black/90 border-y border-primary/20 overflow-hidden py-2 relative z-20">
            <div className="flex animate-marquee whitespace-nowrap">
                {[...Array(10)].map((_, i) => (
                    <div key={i} className="flex items-center mx-12 gap-12">
                        <span className="text-[10px] font-black tracking-widest text-primary uppercase">5,000+ Certified Learners</span>
                        <div className="w-1 h-1 bg-primary/30 rounded-full"></div>
                        <span className="text-[10px] font-black tracking-widest text-white/40 uppercase">14 African Nations Reached</span>
                        <div className="w-1 h-1 bg-primary/30 rounded-full"></div>
                        <span className="text-[10px] font-black tracking-widest text-primary uppercase">12MW+ Project Influence</span>
                        <div className="w-1 h-1 bg-primary/30 rounded-full"></div>
                        <span className="text-[10px] font-black tracking-widest text-white/40 uppercase">Global Renewable Standards</span>
                        <div className="w-1 h-1 bg-primary/30 rounded-full"></div>
                        <span className="text-[10px] font-black tracking-widest text-primary uppercase">:: DLO_IMPACT_SECURE ::</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DataTicker;
