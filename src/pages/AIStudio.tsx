import React, { useState } from 'react';
import { EnergyGPT } from '../components/tools/EnergyGPT';
import { ProjectSimulator } from '../components/tools/ProjectSimulator';
import { CareerNavigator } from '../components/tools/CareerNavigator';
import { SparklesIcon, CalculatorIcon, AcademicCapIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

interface AIStudioProps {
    type?: 'chat' | 'simulator' | 'career'; // Updated types
    onBack: () => void;
}

const AIStudio: React.FC<AIStudioProps> = ({ onBack }) => {
    // If no specific tool is selected, we show the "Hub" view (null)
    const [activeTool, setActiveTool] = useState<'chat' | 'simulator' | 'career' | null>(null);

    const renderTool = () => {
        switch (activeTool) {
            case 'chat': return <EnergyGPT />;
            case 'simulator': return <ProjectSimulator />;
            case 'career': return <CareerNavigator />;
            default: return null;
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center mb-8">
                <button onClick={activeTool ? () => setActiveTool(null) : onBack} className="text-gray-500 hover:text-primary flex items-center transition-colors font-medium">
                    <ArrowLeftIcon className="h-5 w-5 mr-2" />
                    {activeTool ? 'Back to Tools' : 'Back to Dashboard'}
                </button>
            </div>

            {!activeTool ? (
                // HUB View
                <div className="animate-fade-in">
                    <header className="mb-12 text-center">
                        <h1 className="text-5xl font-bold text-black mb-4 uppercase tracking-tighter">DLO Energy Intelligence</h1>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Advanced tools to accelerate your learning and project feasibility in the Green Economy.
                        </p>
                    </header>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Tool 1: EnergyGPT */}
                        <button onClick={() => setActiveTool('chat')} className="group relative h-80 rounded-[2.5rem] p-8 bg-white border border-gray-100 shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 overflow-hidden text-left">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-primary/20 transition-colors"></div>
                            <div className="relative z-10 flex flex-col h-full">
                                <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center mb-6 text-primary group-hover:bg-primary group-hover:text-black transition-colors">
                                    <SparklesIcon className="h-8 w-8" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">Bongi AI Guide</h3>
                                <p className="text-gray-500 leading-relaxed mb-auto">Your expert AI assistant for South African energy regulations, technical concepts, and DLO course material.</p>
                                <span className="text-black font-bold flex items-center mt-6">Launch Assistant &rarr;</span>
                            </div>
                        </button>

                        {/* Tool 2: Project Simulator */}
                        <button onClick={() => setActiveTool('simulator')} className="group relative h-80 rounded-[2.5rem] p-8 bg-white border border-gray-100 shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 overflow-hidden text-left">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-green-100 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-green-200 transition-colors"></div>
                            <div className="relative z-10 flex flex-col h-full">
                                <div className="w-14 h-14 bg-black/5 rounded-2xl flex items-center justify-center mb-6 text-black group-hover:bg-black group-hover:text-white transition-colors">
                                    <CalculatorIcon className="h-8 w-8" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">Project Simulator</h3>
                                <p className="text-gray-500 leading-relaxed mb-auto">Calculate energy yields, CO2 offsets, and ROI for Solar PV and Wind projects across different SA regions.</p>
                                <span className="text-black font-bold flex items-center mt-6">Start Simulation &rarr;</span>
                            </div>
                        </button>

                        {/* Tool 3: Career Navigator */}
                        <button onClick={() => setActiveTool('career')} className="group relative h-80 rounded-[2.5rem] p-8 bg-white border border-gray-100 shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 overflow-hidden text-left">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gold/20 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-gold/30 transition-colors"></div>
                            <div className="relative z-10 flex flex-col h-full">
                                <div className="w-14 h-14 bg-[#D0A700]/10 rounded-2xl flex items-center justify-center mb-6 text-[#A68500] group-hover:bg-[#D0A700] group-hover:text-white transition-colors">
                                    <AcademicCapIcon className="h-8 w-8" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">Career Navigator</h3>
                                <p className="text-gray-500 leading-relaxed mb-auto">Discover your ideal role in the Green Economy and get a personalized DLO Academy learning path.</p>
                                <span className="text-[#A68500] font-bold flex items-center mt-6">Find My Path &rarr;</span>
                            </div>
                        </button>
                    </div>
                </div>
            ) : (
                // ACTIVE Tool View
                <div className="animate-fade-in">
                    <div className="mb-6">
                        <h2 className="text-3xl font-bold text-gray-900 capitalize flex items-center gap-3">
                            {activeTool === 'chat' && <><SparklesIcon className="h-8 w-8 text-primary" /> Bongi AI Guide</>}
                            {activeTool === 'simulator' && <><CalculatorIcon className="h-8 w-8 text-black" /> Project Simulator</>}
                            {activeTool === 'career' && <><AcademicCapIcon className="h-8 w-8 text-gold" /> Career Navigator</>}
                        </h2>
                    </div>
                    {renderTool()}
                </div>
            )}
        </div>
    );
};

export default AIStudio;
