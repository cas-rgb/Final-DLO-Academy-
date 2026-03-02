import React, { useState, useRef } from 'react';
import {
    CloudArrowUpIcon,
    SparklesIcon,
    DocumentIcon,
    XMarkIcon,
    ArrowPathIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';
import { Module } from '../../types';

interface BulkImporterProps {
    onImport: (modules: Module[]) => void;
    onClose: () => void;
}

export const BulkImporter: React.FC<BulkImporterProps> = ({ onImport, onClose }) => {
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [status, setStatus] = useState('');
    const [isHovering, setIsHovering] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsHovering(true);
    };

    const handleDragLeave = () => {
        setIsHovering(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsHovering(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const processDocument = async () => {
        if (!file) return;

        setIsProcessing(true);
        setStatus('Reading document content...');
        await new Promise(r => setTimeout(r, 1500));

        setStatus('AI Analyzing structure & key concepts...');
        await new Promise(r => setTimeout(r, 2000));

        setStatus('Generating module outlines & quizzes...');
        await new Promise(r => setTimeout(r, 2000));

        // Simulated AI response
        const newModules: Module[] = [
            {
                id: Math.random().toString(36).substr(2, 9),
                title: 'Introduction to ' + file.name.split('.')[0],
                type: 'text',
                content: '# Executive Summary\nThis module covers the core concepts extracted from the uploaded document. It focuses on the primary objectives and stakeholder roles identified in the first three chapters.',
                order: 0
            },
            {
                id: Math.random().toString(36).substr(2, 9),
                title: 'Strategy & Implementation',
                type: 'text',
                content: '## Strategic Framework\nBased on your content, the strategy revolves around energy sustainability and community empowerment through decentralized grids.',
                order: 1
            },
            {
                id: Math.random().toString(36).substr(2, 9),
                title: 'Quick Knowledge Check',
                type: 'interactive',
                content: 'Please answer the following based on the strategy module.',
                interactivePrompt: {
                    type: 'quiz',
                    questions: [
                        {
                            id: 'q1',
                            type: 'mcq',
                            questionText: 'What is the primary focus of the new strategy?',
                            options: ['Efficiency', 'Decentralization', 'Cost Reduction', 'Legacy Systems'],
                            correctAnswer: 'Decentralization'
                        }
                    ]
                },
                order: 2
            }
        ];

        setStatus('Complete!');
        await new Promise(r => setTimeout(r, 500));
        onImport(newModules);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100 flex flex-col">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase italic flex items-center space-x-2">
                            <SparklesIcon className="w-8 h-8 text-primary" />
                            <span>AI Bulk Importer</span>
                        </h2>
                        <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest">Transform Documents into Full Courses</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-2xl transition-all shadow-sm border border-transparent hover:border-gray-200">
                        <XMarkIcon className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                <div className="p-10">
                    {!isProcessing ? (
                        <div className="space-y-8">
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`
                                    relative border-4 border-dashed rounded-[2rem] p-12 transition-all cursor-pointer text-center
                                    ${isHovering ? 'border-primary bg-primary/5 scale-[0.98]' : 'border-gray-100 hover:border-primary/30 hover:bg-gray-50'}
                                    ${file ? 'border-primary/50 bg-primary/5' : ''}
                                `}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                                    onChange={handleFileChange}
                                />

                                {file ? (
                                    <div className="space-y-4 animate-scale-in">
                                        <div className="w-20 h-20 bg-primary/20 text-primary rounded-3xl mx-auto flex items-center justify-center">
                                            <DocumentIcon className="w-10 h-10" />
                                        </div>
                                        <div>
                                            <p className="font-black text-gray-900 text-lg">{file.name}</p>
                                            <p className="text-xs font-bold text-primary uppercase tracking-widest">{(file.size / 1024 / 1024).toFixed(2)} MB • READY TO IMPORT</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="w-20 h-20 bg-gray-100 text-gray-400 rounded-3xl mx-auto flex items-center justify-center">
                                            <CloudArrowUpIcon className="w-10 h-10" />
                                        </div>
                                        <div>
                                            <p className="font-black text-gray-900 text-lg uppercase italic tracking-tight">Drop your material here</p>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">PDF, PPTX, or DOCX accepted</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="bg-[#D0A700]/10 border-[#D0A700]/20 flex items-start space-x-4">
                                <SparklesIcon className="w-6 h-6 text-[#A68500] shrink-0" />
                                <p className="text-xs font-bold text-[#A68500] leading-relaxed uppercase tracking-wide">
                                    Our AI will automatically scan headers, summaries, and key points to build a logical course progression with lessons and interactive quizzes.
                                </p>
                            </div>

                            <button
                                disabled={!file}
                                onClick={processDocument}
                                className="w-full py-5 bg-primary text-white rounded-3xl font-black text-lg uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
                            >
                                Start AI Generation
                            </button>
                        </div>
                    ) : (
                        <div className="py-20 text-center space-y-10 animate-fade-in">
                            <div className="relative w-32 h-32 mx-auto">
                                <div className="absolute inset-0 border-8 border-primary/10 rounded-full"></div>
                                <div className="absolute inset-0 border-8 border-primary rounded-full border-t-transparent animate-spin"></div>
                                <SparklesIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 text-primary animate-pulse" />
                            </div>

                            <div className="space-y-3">
                                <h3 className="text-2xl font-black text-gray-900 uppercase italic tracking-tight">{status}</h3>
                                <div className="flex justify-center space-x-1">
                                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                                </div>
                            </div>

                            <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] max-w-sm mx-auto leading-loose">
                                This process takes a few moments as we build a custom pedagogical structure for your learners.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
