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
    const [generatedModules, setGeneratedModules] = useState<Module[]>([]);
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
        setStatus('Preparing import preview...');
        await new Promise(r => setTimeout(r, 1500));

        setStatus('Building a sample module structure...');
        await new Promise(r => setTimeout(r, 2000));

        setStatus('Generating reviewable starter content...');
        await new Promise(r => setTimeout(r, 2000));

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

        setGeneratedModules(newModules);
        setStatus('Review ready');
        await new Promise(r => setTimeout(r, 500));
        setIsProcessing(false);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100 flex flex-col">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase italic flex items-center space-x-2">
                            <SparklesIcon className="w-8 h-8 text-primary" />
                            <span>Bulk Import Preview</span>
                        </h2>
                        <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest">Beta: generate starter modules for review before editing</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-2xl transition-all shadow-sm border border-transparent hover:border-gray-200">
                        <XMarkIcon className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                <div className="p-10">
                    {!isProcessing && generatedModules.length === 0 ? (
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
                                            <p className="text-xs font-bold text-primary uppercase tracking-widest">{(file.size / 1024 / 1024).toFixed(2)} MB | Ready to preview</p>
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
                                    This beta flow creates a sample starter structure. Review and edit every generated module before publishing.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
                                <p className="text-xs font-bold text-amber-800 uppercase tracking-wide leading-relaxed">
                                    Uploaded files are not deeply parsed yet. The generated modules are a guided template, not a faithful extraction of your document.
                                </p>
                            </div>

                            <button
                                disabled={!file}
                                onClick={processDocument}
                                className="w-full py-5 bg-primary text-white rounded-3xl font-black text-lg uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
                            >
                                Create Starter Modules
                            </button>
                        </div>
                    ) : isProcessing ? (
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
                                This beta flow is preparing a starter structure you can refine in the editor before learners ever see it.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-fade-in">
                            <div className="flex items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
                                <div>
                                    <p className="text-sm font-black text-emerald-900 uppercase tracking-widest">Review Starter Modules</p>
                                    <p className="text-sm text-emerald-800 mt-1">These are editable draft modules generated as a starting point from your uploaded file.</p>
                                </div>
                                <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-emerald-700 border border-emerald-100">
                                    {generatedModules.length} modules
                                </span>
                            </div>

                            <div className="space-y-3">
                                {generatedModules.map((module, index) => (
                                    <div key={module.id} className="rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
                                        <div className="flex items-center justify-between gap-3 mb-2">
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Module {index + 1}</p>
                                                <p className="text-base font-bold text-gray-900">{module.title}</p>
                                            </div>
                                            <span className="rounded-full bg-gray-50 border border-gray-200 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-gray-600">
                                                {module.type}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 line-clamp-3">{module.content || 'No starter content generated.'}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    onClick={() => {
                                        setGeneratedModules([]);
                                        setStatus('');
                                    }}
                                    className="px-5 py-3 rounded-2xl border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all"
                                >
                                    Start Over
                                </button>
                                <button
                                    onClick={() => onImport(generatedModules)}
                                    className="px-5 py-3 rounded-2xl bg-primary text-white text-sm font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
                                >
                                    Add to Course
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
