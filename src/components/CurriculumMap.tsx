import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Module {
    id: string;
    title: string;
    items: string[];
    x: number;
    y: number;
}

const CurriculumMap: React.FC = () => {
    const [activeModule, setActiveModule] = useState<string | null>('strategic');

    const modules: Module[] = [
        {
            id: 'strategic',
            title: 'Strategic Context',
            items: [
                'Just Energy Transition in Practice',
                'South Africa’s Decarbonisation Strategy',
                'Funding & Finance Solutions',
                'Legal & Commercial Structuring'
            ],
            x: 20,
            y: 30
        },
        {
            id: 'technical',
            title: 'Technical & Operational',
            items: [
                'Renewable Project Lifecycle',
                'Solar Value Chain Deep-Dive',
                'Tendering & Procurement',
                'Funding Startup Ventures'
            ],
            x: 70,
            y: 50
        },
        {
            id: 'policy',
            title: 'Policy & Governance',
            items: [
                'Regulatory Frameworks',
                'Environmental Impact Guidelines',
                'Social Economic Development (SED)',
                'Stakeholder Management'
            ],
            x: 30,
            y: 75
        }
    ];

    return (
        <div className="relative w-full h-[600px] bg-slate-900/5 rounded-[3rem] border border-gray-100 overflow-hidden group">
            {/* SVG Circuit Path Background */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                <path
                    d="M 200 150 L 700 300 L 300 450 Z"
                    fill="none"
                    stroke="url(#circuit-gradient)"
                    strokeWidth="2"
                    strokeDasharray="10 5"
                />
                <defs>
                    <linearGradient id="circuit-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#D4AF37" />
                        <stop offset="100%" stopColor="#D0A700" />
                    </linearGradient>
                </defs>
            </svg>

            {/* Title Overlay */}
            <div className="absolute top-10 left-10 z-10">
                <p className="text-[10px] font-black tracking-widest text-primary uppercase mb-2">Knowledge Architecture</p>
                <h3 className="text-3xl font-black text-gray-900">Curriculum Circuit Map</h3>
            </div>

            {/* Interactive Nodes */}
            {modules.map((mod) => (
                <motion.div
                    key={mod.id}
                    className={`absolute z-20 cursor-pointer group/node`}
                    style={{ left: `${mod.x}%`, top: `${mod.y}%` }}
                    onMouseEnter={() => setActiveModule(mod.id)}
                >
                    <div className="relative">
                        {/* Node Pulse */}
                        <div className={`absolute -inset-4 rounded-full transition-all duration-300 ${activeModule === mod.id ? 'bg-primary/20 scale-125 blur-md' : 'bg-transparent scale-0'}`}></div>

                        {/* The Node */}
                        <div className={`w-8 h-8 rounded-xl border-4 transition-all duration-500 flex items-center justify-center ${activeModule === mod.id ? 'bg-primary border-primary shadow-[0_0_20px_rgba(197,153,49,0.5)] rotate-45' : 'bg-white border-gray-200 rotate-0'}`}>
                            <div className={`w-2 h-2 rounded-full ${activeModule === mod.id ? 'bg-white' : 'bg-gray-300'}`}></div>
                        </div>

                        {/* Label */}
                        <div className={`absolute top-10 left-1/2 -translate-x-1/2 whitespace-nowrap transition-all duration-300 ${activeModule === mod.id ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-2'}`}>
                            <span className="text-xs font-black text-gray-900 uppercase tracking-tighter bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full border border-gray-100">
                                {mod.title}
                            </span>
                        </div>
                    </div>
                </motion.div>
            ))}

            {/* Info Panel */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeModule}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    className="absolute right-10 top-1/2 -translate-y-1/2 w-80 z-30 pointer-events-none"
                >
                    <div className="bg-white/90 backdrop-blur-2xl p-8 rounded-[2rem] border border-white shadow-2xl pointer-events-auto">
                        <div className="flex items-center space-x-3 mb-6">
                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                                <span className="text-primary font-black text-xl">#</span>
                            </div>
                            <p className="font-black text-gray-900 text-sm uppercase tracking-widest">
                                {modules.find(m => m.id === activeModule)?.title}
                            </p>
                        </div>
                        <ul className="space-y-4">
                            {modules.find(m => m.id === activeModule)?.items.map((item, idx) => (
                                <li key={idx} className="flex items-start space-x-3 group/item">
                                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 transition-all group-hover/item:scale-150"></div>
                                    <span className="text-sm text-gray-600 font-medium group-hover/item:text-primary transition-colors">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Atmospheric HUD Lines */}
            <div className="absolute inset-0 pointer-events-none border-[20px] border-white/40 rounded-[3rem] z-0"></div>
        </div>
    );
};

export default CurriculumMap;
