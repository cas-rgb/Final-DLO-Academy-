import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import dloLogo from '../assets/dlo-logo-official.svg';

const CommandCenterFooter: React.FC = () => {
    const navigate = useNavigate();

    const scrollToSection = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        } else {
            navigate(`/#${id}`);
        }
    };

    return (
        <footer className="bg-black text-white pt-24 pb-12 overflow-hidden relative border-t border-white/5">
            <div className="max-w-7xl mx-auto pl-12 pr-32 relative z-10">
                <div className="grid lg:grid-cols-12 gap-16 mb-24">
                    {/* Left: Branding & Mission */}
                    <div className="lg:col-span-4">
                        <h3 className="text-3xl font-bold mb-6 leading-tight font-display">
                            Connected Africa. <br />
                            <span className="text-primary">Powered by Renewables.</span>
                        </h3>
                        <p className="text-white/60 text-base leading-relaxed max-w-sm mb-10 font-medium">
                            DLO Academy is reaching across the continent to build a high-performance workforce for the global energy transition.
                        </p>
                        <img
                            src={dloLogo}
                            alt="DLO Academy"
                            className="h-48 w-auto opacity-100 hover:scale-105 transition-transform cursor-pointer"
                            onClick={() => navigate('/')}
                        />
                    </div>

                    {/* Middle: Navigation Link Pods (Moved Left) */}
                    <div className="lg:col-span-4 lg:pl-12 border-l border-white/5">
                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <h4 className="text-primary font-black uppercase tracking-widest text-xs mb-8">Navigation</h4>
                                <ul className="space-y-4 text-white/50 text-sm font-medium">
                                    <li onClick={() => scrollToSection('vision-section')} className="hover:text-white transition-colors cursor-pointer">Our Vision</li>
                                    <li onClick={() => scrollToSection('full-curriculum')} className="hover:text-white transition-colors cursor-pointer">Academy Paths</li>
                                    <li onClick={() => scrollToSection('impact-section')} className="hover:text-white transition-colors cursor-pointer">Strategic Impact</li>
                                    <li onClick={() => scrollToSection('leadership-section')} className="hover:text-white transition-colors cursor-pointer">Leadership</li>
                                    <li className="hover:text-white transition-colors cursor-pointer">Global Network</li>
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-primary font-black uppercase tracking-widest text-xs mb-8">Legal & Privacy</h4>
                                <ul className="space-y-4 text-white/50 text-sm font-medium">
                                    <li onClick={() => navigate('/legal#privacy-policy')} className="hover:text-white transition-colors cursor-pointer">Privacy Policy</li>
                                    <li onClick={() => navigate('/legal#terms-of-use')} className="hover:text-white transition-colors cursor-pointer">Terms of Use</li>
                                    <li onClick={() => navigate('/legal#cookie-policy')} className="hover:text-white transition-colors cursor-pointer">Cookie Policy</li>
                                    <li onClick={() => navigate('/legal#popia-compliance')} className="hover:text-white transition-colors cursor-pointer">POPIA Compliance</li>
                                    <li onClick={() => navigate('/legal#paia-manual')} className="hover:text-white transition-colors cursor-pointer">PAIA Manual</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Right: Regional Hubs (Moved Right) */}
                    <div className="lg:col-span-4 border-l border-white/5 lg:pl-12">
                        <h4 className="text-primary font-black uppercase tracking-widest text-xs mb-8">Regional Hubs</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-8">
                            <div>
                                <p className="text-sm font-bold text-white mb-2">Southern Africa</p>
                                <p className="text-xs text-white/50 leading-relaxed font-medium">Johannesburg, South Africa<br />Platform Management & Support</p>
                            </div>
                            <div>
                                <p className="text-sm font-bold text-white mb-2">Pan-African Operations</p>
                                <p className="text-xs text-white/50 leading-relaxed font-medium">Lagos, Nigeria | Nairobi, Kenya<br />Regional Strategy & Project Advisory</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Final Bar */}
                <div className="flex flex-col md:flex-row justify-between items-center text-[11px] font-bold tracking-widest text-white/20 uppercase pt-12 border-t border-white/5">
                    <p>© {new Date().getFullYear()} DLO ENERGY RESOURCES. ALL RIGHTS RESERVED.</p>
                    <div className="flex space-x-8 mt-4 md:mt-0 font-black">
                        <span className="cursor-pointer hover:text-white transition-colors">LINKEDIN</span>
                        <span className="cursor-pointer hover:text-white transition-colors">TWITTER</span>
                        <span className="cursor-pointer hover:text-white transition-colors">INSTAGRAM</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default CommandCenterFooter;

