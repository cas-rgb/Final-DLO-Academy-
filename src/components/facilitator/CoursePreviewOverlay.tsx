import React, { useState } from 'react';
import {
    XMarkIcon,
    ChevronRightIcon,
    PlayIcon,
    BookOpenIcon,
    SparklesIcon
} from '@heroicons/react/24/outline';
import { Course, Module } from '../../types';
import { QuizView } from '../module/QuizView';
import { ImageGenView } from '../module/ImageGenView';
import { VideoGenView } from '../module/VideoGenView';

interface CoursePreviewOverlayProps {
    course: Course;
    activeModuleId: string;
    hasUnsavedChanges: boolean;
    lastSavedAt: string | null;
    onClose: () => void;
}

const CoursePreviewOverlay: React.FC<CoursePreviewOverlayProps> = ({ course, activeModuleId, hasUnsavedChanges, lastSavedAt, onClose }) => {
    const [currentModuleId, setCurrentModuleId] = useState(activeModuleId || course.modules[0]?.id);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const module = course.modules.find(m => m.id === currentModuleId) || course.modules[0];
    const currentIndex = course.modules.findIndex(m => m.id === currentModuleId);
    const nextModule = course.modules[currentIndex + 1];

    if (!module) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col font-sans animate-fade-in overflow-hidden">
            {/* Header Mirroring Student View */}
            <header className="bg-[#1c1d1f] text-white h-14 flex items-center justify-between px-4 z-50 shrink-0 shadow-lg">
                <div className="flex items-center">
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-700 rounded-lg mr-3 flex items-center space-x-2 text-xs font-bold transition-all"
                        title="Close Preview"
                    >
                        <XMarkIcon className="h-5 w-5" />
                        <span className="hidden sm:inline">EXIT PREVIEW</span>
                    </button>
                    <div className="h-6 w-px bg-gray-700 mx-2 hidden sm:block"></div>
                    <div className="ml-2 flex flex-col">
                        <h1 className="text-xs font-black truncate max-w-xs sm:max-w-md text-gray-400 uppercase tracking-widest">
                            Previewing: {course.title}
                        </h1>
                        <p className="text-[10px] text-primary font-bold">
                            {hasUnsavedChanges ? 'Previewing current draft | includes unsaved edits' : `Previewing saved draft${lastSavedAt ? ` | saved ${lastSavedAt}` : ''}`}
                        </p>
                    </div>
                </div>

                <div className="flex items-center space-x-1 sm:space-x-4">
                    <div className="hidden sm:flex items-center text-[10px] font-black text-gray-400 tracking-tighter">
                        <span className="mr-1 text-white">{course.modules.length}</span>
                        MODULES IN PREVIEW
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="flex items-center text-[11px] font-black border border-gray-600 px-4 py-2 hover:bg-gray-700 transition-all uppercase tracking-widest"
                        aria-expanded={isSidebarOpen}
                        aria-controls="preview-curriculum-sidebar"
                        aria-label={isSidebarOpen ? 'Collapse course content sidebar' : 'Expand course content sidebar'}
                    >
                        {isSidebarOpen ? 'COLLAPSE' : 'EXPAND'}
                    </button>
                </div>
            </header>

            <div className="flex flex-1 min-h-0 relative">
                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto bg-white custom-scrollbar">
                    {/* Media Section */}
                    <div className="w-full bg-[#000] flex items-center justify-center border-b border-gray-800">
                        {module.type === 'video' && module.videoUrl ? (
                            <div className="w-full max-w-5xl aspect-video relative shadow-2xl">
                                <iframe
                                    src={module.videoUrl.replace('watch?v=', 'embed/')}
                                    title={module.title}
                                    className="absolute inset-0 w-full h-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                ></iframe>
                            </div>
                        ) : module.headerImageUrl ? (
                            <div className="w-full h-80 relative overflow-hidden group">
                                <img
                                    src={module.headerImageUrl}
                                    alt={module.title}
                                    className="w-full h-full object-cover brightness-[0.4] transition-all duration-700 scale-105 group-hover:scale-100"
                                />
                                <div className="absolute inset-0 flex items-center justify-center text-white px-6">
                                    <div className="text-center animate-fade-up">
                                        <div className="text-[10px] font-black bg-primary inline-block px-4 py-1.5 mb-5 tracking-[0.2em] shadow-lg">
                                            MODULE {currentIndex + 1}
                                        </div>
                                        <h2 className="text-3xl sm:text-5xl font-black tracking-tight">{module.title}</h2>
                                        <div className="w-16 h-1 bg-primary mx-auto mt-6 rounded-full" />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="w-full h-32 bg-[#1c1d1f] flex items-center justify-center">
                                <p className="text-gray-600 font-bold text-xs">NO MEDIA ATTACHED</p>
                            </div>
                        )}
                    </div>

                    {/* Text and Interactive Content */}
                    <div className="max-w-4xl mx-auto px-8 sm:px-12 py-16">
                        <div className="flex items-center space-x-3 text-primary font-black text-[10px] uppercase tracking-[0.2em] mb-6">
                            <span>Module {currentIndex + 1}</span>
                            <span className="h-1 w-1 bg-gray-300 rounded-full" />
                            <span>{module.type}</span>
                        </div>

                        <h1 className="text-4xl font-black text-gray-900 mb-10 tracking-tight leading-tight">{module.title}</h1>

                        {/* Instructor intro block */}
                        {module.introScript && (
                            <div className="mb-12 bg-[#F8FAFC] border-l-4 border-primary p-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex items-start space-x-6 rounded-r-2xl">
                                <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                                    <SparklesIcon className="h-7 w-7" />
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black text-gray-400 uppercase mb-2 tracking-[0.2em]">Instructor Introduction</h4>
                                    <p className="text-xl font-medium italic text-slate-700 leading-relaxed blockquote">"{module.introScript}"</p>
                                </div>
                            </div>
                        )}

                        <div
                            className="prose prose-slate prose-lg max-w-none text-slate-700 leading-relaxed space-y-8"
                            dangerouslySetInnerHTML={{ __html: module.content || '<p className="italic text-gray-400">No content added yet.</p>' }}
                        />

                        {/* Interactive Section */}
                        {module.type === 'interactive' && module.interactivePrompt && (
                            <div className="mt-20 bg-[#D0A700]/10 border-[#D0A700]/20 p-10 rounded-[2rem] shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <SparklesIcon className="w-24 h-24 text-primary" />
                                </div>
                                <div className="flex items-center mb-10 relative z-10">
                                    <div className="bg-primary/10 p-3 rounded-2xl mr-4">
                                        <SparklesIcon className="h-8 w-8 text-primary shadow-sm" />
                                    </div>
                                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">Interactive Activity</h2>
                                </div>

                                <div className="bg-white rounded-3xl p-8 border border-white shadow-xl relative z-10">
                                    <div className="text-center py-10">
                                        <p className="text-gray-500 font-bold text-sm mb-4 italic">This preview shows content and layout only. Quiz submissions and learner scoring still run in the LMS experience.</p>
                                        <div className="px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl inline-block font-bold text-xs text-gray-500">
                                            Type: {module.interactivePrompt.type.toUpperCase()}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Navigation Footer */}
                        <div className="mt-24 pt-10 border-t border-gray-100 flex items-center justify-between">
                            {currentIndex > 0 ? (
                                <button
                                    onClick={() => setCurrentModuleId(course.modules[currentIndex - 1].id)}
                                    className="flex items-center font-black text-[11px] text-gray-500 hover:text-gray-900 px-6 py-3 border-2 border-gray-100 rounded-2xl transition-all uppercase tracking-widest"
                                >
                                    <ChevronRightIcon className="h-4 w-4 transform rotate-180 mr-3" />
                                    PREVIOUS
                                </button>
                            ) : <div />}

                            <button
                                onClick={() => nextModule && setCurrentModuleId(nextModule.id)}
                                className="bg-gray-900 text-white px-10 py-4 font-black text-[11px] rounded-2xl hover:bg-primary transition-all flex items-center shadow-2xl shadow-primary/20 uppercase tracking-[0.2em] relative group overflow-hidden"
                            >
                                <span className="relative z-10">{nextModule ? 'COMPLETE & CONTINUE' : 'FINISH COURSE'}</span>
                                {nextModule && <ChevronRightIcon className="h-4 w-4 ml-3 relative z-10" />}
                                <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                        </div>
                    </div>
                </main>

                {/* Right Sidebar - Curriculum mirroring student view */}
                <aside
                    id="preview-curriculum-sidebar"
                    className={`bg-[#F8FAFC] border-l border-slate-200 w-80 shrink-0 overflow-y-auto transition-all duration-500 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}
                >
                    <div className="p-6 bg-white border-b border-slate-200">
                        <h2 className="text-xs font-black text-slate-400 shadow-sm uppercase tracking-[0.2em]">Course Content</h2>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {course.modules.map((m, index) => {
                            const isActive = m.id === currentModuleId;

                            return (
                                <div
                                    key={m.id}
                                    onClick={() => setCurrentModuleId(m.id)}
                                    className={`
                                        p-5 cursor-pointer transition-all relative group
                                        ${isActive ? 'bg-white shadow-[0_0_40px_rgb(197,153,49,0.08)] z-10' : 'hover:bg-slate-50'}
                                    `}
                                >
                                    {isActive && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary rounded-r-full shadow-lg" />}
                                    <div className="flex items-start">
                                        <div className="flex-shrink-0 mt-0.5 mr-4">
                                            <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${isActive ? 'border-primary bg-primary text-white' : 'border-slate-200 bg-white'}`}>
                                                {isActive ? <PlayIcon className="h-2.5 w-2.5" /> : <span className="text-[10px] font-black">{index + 1}</span>}
                                            </div>
                                        </div>
                                        <div className="min-w-0">
                                            <p className={`text-xs font-bold leading-relaxed mb-2 transition-colors ${isActive ? 'text-gray-900' : 'text-slate-500 group-hover:text-slate-900'} truncate`}>
                                                {m.title}
                                            </p>
                                            <div className="flex items-center text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                                {m.type === 'video' ? <PlayIcon className="h-2.5 w-2.5 mr-1.5 text-slate-300" /> : <BookOpenIcon className="h-2.5 w-2.5 mr-1.5 text-slate-300" />}
                                                <span>{m.type} CONTENT</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default CoursePreviewOverlay;
