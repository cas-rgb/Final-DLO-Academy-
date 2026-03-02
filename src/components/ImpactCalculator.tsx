import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    AcademicCapIcon,
    BuildingOfficeIcon,
    GlobeAltIcon,
    ChevronRightIcon
} from '@heroicons/react/24/outline';

type Role = 'individual' | 'business' | 'government';

interface ImpactStats {
    label: string;
    value: string;
    description: string;
}

const ImpactCalculator: React.FC = () => {
    const [role, setRole] = useState<Role>('individual');

    const getImpactPoints = () => {
        switch (role) {
            case 'individual':
                return [
                    { title: 'Certification & Merit', desc: 'Secure industry-recognised credentials that validate your expertise in the Green Economy.' },
                    { title: 'Global Employability', desc: 'Position yourself for high-growth roles in the renewable energy and sustainability sectors.' },
                    { title: 'Strategic Network', desc: 'Join a pan-African community of professionals leading the Just Energy Transition.' }
                ];
            case 'business':
                return [
                    { title: 'Workforce Transformation', desc: 'Equip your teams with project-ready technical skills and strategic compliance knowledge.' },
                    { title: 'Competitive Advantage', desc: 'Lead with sustainability-first operational excellence and deep sector intelligence.' },
                    { title: 'Sustainable ROI', desc: 'Maximise training impact with mobile-first learning that ensures high completion and retention.' }
                ];
            case 'government':
                return [
                    { title: 'Policy Excellence', desc: 'Build the institutional capacity required to navigate and implement Just Energy Transition frameworks.' },
                    { title: 'Economic Growth', desc: 'Foster local job creation and enterprise development through scalable green skills infrastructure.' },
                    { title: 'Energy Security', desc: 'Accelerate the transition to decentralized, secure, and sustainable national power grids.' }
                ];
        }
    };

    return (
        <section className="max-w-7xl mx-auto px-12 relative z-20">
            <div className="bg-white/90 backdrop-blur-3xl rounded-[3rem] p-8 md:p-10 border border-white shadow-2xl overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] -mr-48 -mt-48"></div>

                <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
                    <div>
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                            <span className="w-2 h-2 rounded-full bg-primary"></span>
                            <span className="text-xs font-black tracking-widest uppercase text-primary">Strategic Advantage</span>
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">
                            The Impact of <br /> <span className="text-luminous-authority">Green Intelligence.</span>
                        </h2>

                        <p className="text-gray-600 text-sm md:text-base mb-6 leading-relaxed max-w-lg">
                            DLO Academy provides transformative benefits across the entire renewable energy ecosystem. Select your profile to see how we empower your future.
                        </p>

                        <div className="flex flex-col gap-3 mb-6">
                            {[
                                { id: 'individual', label: 'Learners', icon: AcademicCapIcon },
                                { id: 'business', label: 'Corporates', icon: BuildingOfficeIcon },
                                { id: 'government', label: 'Government', icon: GlobeAltIcon },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setRole(tab.id as Role)}
                                    className={`flex items-center space-x-3 px-6 py-3.5 rounded-2xl font-bold transition-all duration-300 border ${role === tab.id ? 'bg-gray-900 text-white border-gray-900 shadow-xl' : 'bg-white text-gray-400 border-gray-100 hover:border-primary/30'}`}
                                >
                                    <tab.icon className="w-5 h-5" />
                                    <span className="text-base">{tab.label}</span>
                                    {role === tab.id && <ChevronRightIcon className="w-4 h-4 ml-auto" />}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={role}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-3"
                            >
                                {getImpactPoints().map((point, idx) => (
                                    <div key={idx} className="bg-gray-50 p-5 rounded-[1.5rem] border border-gray-100 shadow-sm hover:shadow-md transition-all group/stat relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-1.5 h-full bg-primary/20 group-hover/stat:bg-primary transition-colors"></div>
                                        <h4 className="text-lg font-black text-gray-900 mb-1">{point.title}</h4>
                                        <p className="text-gray-600 text-xs md:text-sm font-medium leading-relaxed">{point.desc}</p>
                                    </div>
                                ))}
                            </motion.div>
                        </AnimatePresence>

                        <button className="w-full py-6 mt-4 bg-primary text-white rounded-[2rem] font-black uppercase tracking-widest text-sm hover:bg-primary-dark transition-all hover:shadow-2xl group flex items-center justify-center space-x-3">
                            <span>Register for Training</span>
                            <span className="group-hover:translate-x-2 transition-transform">→</span>
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ImpactCalculator;
