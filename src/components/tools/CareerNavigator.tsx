import React, { useState } from 'react';
import { AcademicCapIcon, BriefcaseIcon, WrenchScrewdriverIcon, ChartBarIcon } from '@heroicons/react/24/outline';

type Question = {
    id: number;
    text: string;
    options: {
        text: string;
        value: string;
        icon: React.ReactNode;
    }[];
};

const QUESTIONS: Question[] = [
    {
        id: 1,
        text: "Which aspect of energy interests you most?",
        options: [
            { text: "Building & Fixing Things", value: 'tech', icon: <WrenchScrewdriverIcon className="h-6 w-6" /> },
            { text: "Numbers & Finance", value: 'finance', icon: <ChartBarIcon className="h-6 w-6" /> },
            { text: "Strategy & Big Picture", value: 'strategy', icon: <BriefcaseIcon className="h-6 w-6" /> },
        ]
    },
    {
        id: 2,
        text: "Where do you prefer to work?",
        options: [
            { text: "Outdoors / On Site", value: 'field', icon: <div className="text-2xl">👷</div> },
            { text: "Office / Corporate", value: 'office', icon: <div className="text-2xl">🏢</div> },
            { text: "Lab / R&D", value: 'lab', icon: <div className="text-2xl">🧪</div> },
        ]
    }
];

export const CareerNavigator: React.FC = () => {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [result, setResult] = useState<{ title: string, desc: string, course: string } | null>(null);

    const handleAnswer = (val: string) => {
        const newAnswers = { ...answers, [step]: val };
        setAnswers(newAnswers);

        if (step < QUESTIONS.length - 1) {
            setStep(step + 1);
        } else {
            calculateResult(newAnswers);
        }
    };

    const calculateResult = (finalAnswers: Record<number, string>) => {
        const q1 = finalAnswers[0];
        const q2 = finalAnswers[1];

        let res = {
            title: "Renewable Energy Generalist",
            desc: "Your diverse interests fit many roles. Start with the fundamentals.",
            course: "Just Energy Transition 101"
        };

        if (q1 === 'tech') {
            if (q2 === 'field') res = { title: "Wind/Solar Technician", desc: "Hands-on installation and maintenance of renewable assets.", course: "Solar PV Installation Basics" };
            else res = { title: "Grid Engineer", desc: "designing the electrical infrastructure for grid connection.", course: "Grid Integration Systems" };
        } else if (q1 === 'finance') {
            res = { title: "Project Finance Analyst", desc: "Modeling the banking and investment viability of IPP projects.", course: "Project Finance for IPPs" };
        } else if (q1 === 'strategy') {
            res = { title: "Energy Policy Advisor", desc: "Shaping the regulations and frameworks (REIPPPP) for the sector.", course: "SA Energy Regulatory Framework" };
        }

        setResult(res);
    };

    const reset = () => {
        setStep(0);
        setAnswers({});
        setResult(null);
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden h-[600px] flex flex-col items-center justify-center p-8 relative">
            {/* Background Decor */}
            <div className="absolute inset-0 bg-gradient-to-br from-white to-gray-50 z-0"></div>
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-gold"></div>

            {!result ? (
                <div className="relative z-10 w-full max-w-2xl text-center">
                    <div className="mb-10">
                        <span className="text-xs font-bold tracking-widest text-primary uppercase mb-2 block">Step {step + 1} of {QUESTIONS.length}</span>
                        <h2 className="text-3xl font-bold text-gray-900">{QUESTIONS[step].text}</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {QUESTIONS[step].options.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => handleAnswer(opt.value)}
                                className="group bg-white p-8 rounded-2xl shadow-sm border border-gray-200 hover:border-primary hover:shadow-gold transition-all duration-300 flex flex-col items-center gap-4"
                            >
                                <div className="p-4 bg-gray-50 rounded-full group-hover:bg-primary/10 transition-colors">
                                    {opt.icon}
                                </div>
                                <span className="font-bold text-gray-700 group-hover:text-primary">{opt.text}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="relative z-10 w-full max-w-lg text-center animate-fade-up">
                    <div className="mb-8 inline-block p-4 rounded-full bg-green-100 text-green-700">
                        <AcademicCapIcon className="h-12 w-12" />
                    </div>

                    <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">Recommended Career Path</h2>
                    <h1 className="text-4xl font-bold text-primary mb-4">{result.title}</h1>
                    <p className="text-lg text-gray-600 mb-8 leading-relaxed">{result.desc}</p>

                    <div className="bg-white p-6 rounded-xl border border-primary/20 shadow-lg mb-8">
                        <span className="text-xs text-primary font-bold uppercase">Start Learning</span>
                        <h3 className="text-xl font-bold text-gray-900 mt-1">{result.course}</h3>
                    </div>

                    <button
                        onClick={reset}
                        className="text-gray-400 hover:text-gray-600 underline"
                    >
                        Start Over
                    </button>
                </div>
            )}
        </div>
    );
};
