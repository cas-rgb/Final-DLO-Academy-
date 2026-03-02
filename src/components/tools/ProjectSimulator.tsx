import React, { useState, useEffect } from 'react';
import { CalculatorIcon, CurrencyDollarIcon, BoltIcon, CloudIcon } from '@heroicons/react/24/outline';

const LOCATIONS = [
    { name: "Cape Town (Coastal)", irradiance: 1700, windFactor: 1.8 },
    { name: "Johannesburg (Highveld)", irradiance: 2100, windFactor: 1.2 },
    { name: "Durban (East Coast)", irradiance: 1500, windFactor: 1.4 },
    { name: "Northern Cape (Desert)", irradiance: 2600, windFactor: 1.6 },
];

export const ProjectSimulator: React.FC = () => {
    const [tech, setTech] = useState<'solar' | 'wind'>('solar');
    const [locationIdx, setLocationIdx] = useState(1); // Default JHB
    const [systemSize, setSystemSize] = useState(5); // kW
    const [budget, setBudget] = useState(120000); // ZAR

    const [results, setResults] = useState<{ yield: number, savings: number, roi: number } | null>(null);

    useEffect(() => {
        calculate();
    }, [tech, locationIdx, systemSize, budget]);

    const calculate = () => {
        const loc = LOCATIONS[locationIdx];
        const costPerKw = tech === 'solar' ? 18000 : 25000; // Approx ZAR/kW
        const calculatedCost = systemSize * costPerKw;

        let annualYield = 0;
        if (tech === 'solar') {
            annualYield = systemSize * loc.irradiance * 0.85; // 0.85 Perf Ratio
        } else {
            annualYield = systemSize * 24 * 365 * 0.25 * loc.windFactor; // rough wind physics approx
        }

        const electricityRate = 3.50; // ZAR/kWh (Eskom blended)
        const annualSavings = annualYield * electricityRate;

        // Simple ROI = Invest / Annual Savings
        // We use the USER's budget to see "viability", but ROI is based on System Size driven earnings
        // If Budget < CalculatedCost, user can't afford it.

        const simpleRoi = calculatedCost / annualSavings;

        setResults({
            yield: Math.round(annualYield),
            savings: Math.round(annualSavings),
            roi: parseFloat(simpleRoi.toFixed(1))
        });
    };

    const loc = LOCATIONS[locationIdx];
    const estimatedCost = systemSize * (tech === 'solar' ? 18000 : 25000);

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col md:flex-row h-full min-h-[600px]">

            {/* CONFIG PANEL */}
            <div className="bg-gray-50 p-8 w-full md:w-1/3 border-r border-gray-100 flex flex-col gap-6">
                <div className="flex items-center gap-3 text-primary mb-2">
                    <CalculatorIcon className="h-6 w-6" />
                    <h2 className="font-bold text-xl text-gray-900">Project Config</h2>
                </div>

                {/* Technology */}
                <div className="space-y-4">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Technology</label>
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => setTech('solar')}
                            className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${tech === 'solar' ? 'bg-primary text-white border-primary shadow-gold' : 'bg-white border-gray-200 text-gray-600 hover:border-primary/50'}`}
                        >
                            <BoltIcon className="h-6 w-6" />
                            <span className="font-bold text-sm">Solar PV</span>
                        </button>
                        <button
                            onClick={() => setTech('wind')}
                            className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${tech === 'wind' ? 'bg-primary text-white border-primary shadow-gold' : 'bg-white border-gray-200 text-gray-600 hover:border-primary/50'}`}
                        >
                            <CloudIcon className="h-6 w-6" />
                            <span className="font-bold text-sm">Wind</span>
                        </button>
                    </div>
                </div>

                {/* Location */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Location</label>
                    <select
                        value={locationIdx}
                        onChange={(e) => setLocationIdx(Number(e.target.value))}
                        className="w-full p-3 rounded-lg border border-gray-200 bg-white font-medium text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    >
                        {LOCATIONS.map((l, idx) => (
                            <option key={idx} value={idx}>{l.name}</option>
                        ))}
                    </select>
                </div>

                {/* Size Slider */}
                <div className="space-y-4">
                    <div className="flex justify-between">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">System Size</label>
                        <span className="font-bold text-primary">{systemSize} kW</span>
                    </div>
                    <input
                        type="range" min="3" max="50" step="1"
                        value={systemSize}
                        onChange={(e) => setSystemSize(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                    <p className="text-xs text-gray-400">Est. Cost: R {estimatedCost.toLocaleString()}</p>
                </div>
            </div>

            {/* RESULTS PANEL */}
            <div className="flex-1 p-8 bg-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none"></div>

                <h2 className="font-bold text-2xl text-gray-900 mb-8">Feasibility Report</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10">
                        <h3 className="text-black font-bold text-xs uppercase tracking-widest mb-2">Annual Energy Yield</h3>
                        <div className="flex items-end gap-2">
                            <span className="text-4xl font-black text-black">{results?.yield.toLocaleString()}</span>
                            <span className="text-gray-500 font-bold text-[10px] uppercase mb-1">kWh/yr</span>
                        </div>
                    </div>

                    <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10">
                        <h3 className="text-black font-bold text-xs uppercase tracking-widest mb-2">Est. Annual Value</h3>
                        <div className="flex items-end gap-2">
                            <span className="text-4xl font-black text-black">R {results?.savings.toLocaleString()}</span>
                            <span className="text-gray-500 font-bold text-[10px] uppercase mb-1">/ year</span>
                        </div>
                    </div>

                    <div className="col-span-1 md:col-span-2 p-8 bg-black rounded-2xl text-white shadow-xl relative overflow-hidden border border-white/5">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <CurrencyDollarIcon className="h-32 w-32 text-primary" />
                        </div>
                        <h3 className="text-gold font-medium text-sm mb-2 tracking-widest uppercase">Investment Outlook</h3>
                        <div className="flex items-center gap-6 mt-4">
                            <div>
                                <p className="text-gray-400 text-sm mb-1">Simple ROI</p>
                                <p className="text-5xl font-bold text-white">{results?.roi} <span className="text-2xl font-normal text-gray-400">Years</span></p>
                            </div>
                            <div className="w-px h-16 bg-white/10"></div>
                            <div>
                                <p className="text-gray-400 text-sm mb-1">CO2 Offset</p>
                                <p className="text-3xl font-bold text-white">{(results?.yield || 0) * 0.9 / 1000} <span className="text-xl font-normal text-gray-400">Tons</span></p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 p-4 border border-[#D0A700]/20 bg-[#D0A700]/5 rounded-xl text-sm text-[#A68500] flex gap-3">
                    <span className="text-xl">💡</span>
                    <p>
                        <strong>Analyst Note:</strong> For {loc.name}, a {systemSize}kW {tech} system is {results?.roi && results.roi < 7 ? 'Highly Viable' : 'Moderately Viable'}.
                        Consider exploring DLO Module 4: "Project Finance" to detail these models.
                    </p>
                </div>
            </div>
        </div>
    );
};
