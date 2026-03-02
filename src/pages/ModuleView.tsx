import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import {
    CheckCircleIcon,
    ChevronRightIcon,
    ArrowPathIcon,
    Bars3Icon,
    XMarkIcon,
    PlayIcon,
    BookOpenIcon,
    SparklesIcon,
    LockClosedIcon
} from '../components/icons';
import { QuizView } from '../components/module/QuizView';
import { ImageGenView } from '../components/module/ImageGenView';
import { VideoGenView } from '../components/module/VideoGenView';

const ModuleView: React.FC = () => {
    const { courseId, moduleId } = useParams<{ courseId: string; moduleId: string }>();
    const { courses, userProgress, completeModule, isLoading } = useData();
    const navigate = useNavigate();
    const [isModuleCompleting, setIsModuleCompleting] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const course = courses.find((c) => c.id === courseId);
    const module = course?.modules.find((m) => m.id === moduleId);
    const progress = (course && userProgress[course.id]) || { completedModules: new Set() };

    // Scroll to top on module change
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [moduleId]);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-900">
                <ArrowPathIcon className="animate-spin h-10 w-10 text-[#D0A700]" />
            </div>
        );
    }

    if (!course || !module) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-white">
                <div className="text-xl font-bold mb-4">Module not found</div>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="px-4 py-2 bg-gray-900 text-white rounded font-bold"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const currentIndex = course.modules.findIndex((m) => m.id === moduleId);
    const nextModule = course.modules[currentIndex + 1];

    const handleModuleComplete = async () => {
        setIsModuleCompleting(true);
        await completeModule(course.id, module.id);
        setIsModuleCompleting(false);

        if (nextModule) {
            navigate(`/course/${course.id}/module/${nextModule.id}`);
        } else {
            navigate(`/course/${course.id}`);
        }
    };

    return (
        <div className="flex flex-col h-screen bg-white overflow-hidden">
            {/* Dark Header Strip */}
            <header className="bg-[#1c1d1f] text-white h-14 flex items-center justify-between px-4 z-50 shrink-0">
                <div className="flex items-center">
                    <button
                        onClick={() => navigate(`/course/${course.id}`)}
                        className="p-2 hover:bg-gray-700 rounded-full mr-2"
                        title="Back to Course"
                    >
                        <ChevronRightIcon className="h-5 w-5 transform rotate-180" />
                    </button>
                    <div className="h-6 w-px bg-gray-700 mx-2 hidden sm:block"></div>
                    <h1 className="text-sm font-bold truncate max-w-xs sm:max-w-md ml-2">
                        {course.title}
                    </h1>
                </div>

                <div className="flex items-center space-x-1 sm:space-x-4">
                    <div className="hidden sm:flex items-center text-xs font-bold text-gray-400">
                        <span className="mr-1 text-white">{Math.round((progress.completedModules.size / course.modules.length) * 100)}%</span>
                        COMPLETE
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="flex items-center text-xs font-bold border border-gray-600 px-3 py-1.5 hover:bg-gray-700"
                    >
                        {isSidebarOpen ? 'COLLAPSE' : 'EXPAND'} CURRICULUM
                    </button>
                </div>
            </header>

            <div className="flex flex-1 min-h-0 relative">
                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto bg-white custom-scrollbar">
                    {/* Media Section (Video or Header Image) */}
                    <div className="w-full bg-black flex items-center justify-center">
                        {module.type === 'video' && module.videoUrl ? (
                            <div className="w-full max-w-5xl aspect-video relative">
                                <iframe
                                    src={module.videoUrl.replace('watch?v=', 'embed/')}
                                    title={module.title}
                                    className="absolute inset-0 w-full h-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                ></iframe>
                            </div>
                        ) : module.headerImageUrl ? (
                            <div className="w-full h-64 sm:h-80 relative overflow-hidden">
                                <img
                                    src={module.headerImageUrl}
                                    alt={module.title}
                                    className="w-full h-full object-cover brightness-50"
                                />
                                <div className="absolute inset-0 flex items-center justify-center text-white px-6">
                                    <div className="text-center">
                                        <div className="text-xs font-bold bg-[#D0A700] text-white inline-block px-3 py-1 mb-4">
                                            MODULE {currentIndex + 1}
                                        </div>
                                        <h2 className="text-2xl sm:text-4xl font-bold">{module.title}</h2>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="w-full h-24 bg-gray-900"></div>
                        )}
                    </div>

                    {/* Text and Interactive Content */}
                    <div className="max-w-4xl mx-auto px-6 py-12">
                        <div className="flex items-center space-x-2 text-[#D0A700] font-bold text-xs uppercase tracking-widest mb-4">
                            <span>Module {currentIndex + 1}</span>
                            <span>•</span>
                            <span>{module.type}</span>
                        </div>

                        <h1 className="text-3xl font-bold text-gray-900 mb-8">{module.title}</h1>

                        {/* Bongi's Intro Overlay Style */}
                        {module.introScript && (
                            <div className="mb-10 bg-gray-50 border-l-4 border-[#D0A700] p-6 shadow-sm flex items-start space-x-4">
                                <div className="text-3xl filter grayscale opacity-80 pt-1">👩🏾‍🏫</div>
                                <div>
                                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-1 tracking-wider">Instructor Introduction</h4>
                                    <p className="text-lg italic text-gray-800 leading-relaxed">"{module.introScript}"</p>
                                </div>
                            </div>
                        )}

                        <div
                            className="prose prose-lg max-w-none text-gray-700 leading-bold space-y-6"
                            dangerouslySetInnerHTML={{ __html: module.content }}
                        />

                        {/* Interactive Section */}
                        {module.type === 'interactive' && module.interactivePrompt && (
                            <div className="mt-16 bg-[#fffcf5] border-2 border-[#f0e6cc] p-8 rounded-none">
                                <div className="flex items-center mb-8">
                                    <SparklesIcon className="h-6 w-6 text-[#D0A700] mr-3" />
                                    <h2 className="text-2xl font-bold text-gray-900">Interactive Activity</h2>
                                </div>

                                {module.interactivePrompt.type === 'quiz' && (
                                    <QuizView prompt={module.interactivePrompt} onComplete={handleModuleComplete} />
                                )}

                                {module.interactivePrompt.type === 'image-gen' && (
                                    <ImageGenView prompt={module.interactivePrompt} onComplete={handleModuleComplete} />
                                )}

                                {module.interactivePrompt.type === 'video-gen' && (
                                    <VideoGenView prompt={module.interactivePrompt} onComplete={handleModuleComplete} />
                                )}
                            </div>
                        )}

                        {/* Navigation Footer */}
                        <div className="mt-20 pt-8 border-t border-gray-200 flex items-center justify-between">
                            {currentIndex > 0 ? (
                                <button
                                    onClick={() => navigate(`/course/${course.id}/module/${course.modules[currentIndex - 1].id}`)}
                                    className="flex items-center font-bold text-gray-900 hover:text-gray-600 px-4 py-2 border border-gray-900"
                                >
                                    <ChevronRightIcon className="h-5 w-5 transform rotate-180 mr-2" />
                                    PREVIOUS
                                </button>
                            ) : <div></div>}

                            {module.type !== 'interactive' && (
                                <button
                                    onClick={handleModuleComplete}
                                    disabled={isModuleCompleting}
                                    className="bg-gray-900 text-white px-8 py-3 font-bold hover:bg-gray-800 transition-all flex items-center shadow-md disabled:opacity-50"
                                >
                                    {isModuleCompleting ? (
                                        <ArrowPathIcon className="animate-spin h-5 w-5 mr-3" />
                                    ) : null}
                                    {nextModule ? 'COMPLETE & CONTINUE' : 'FINISH COURSE'}
                                    {!isModuleCompleting && <ChevronRightIcon className="h-5 w-5 ml-2" />}
                                </button>
                            )}
                        </div>
                    </div>
                </main>

                {/* Right Sidebar - Curriculum */}
                <aside className={`bg-gray-50 border-l border-gray-200 w-80 shrink-0 overflow-y-auto transition-all duration-300 ${isSidebarOpen ? '' : '-mr-80'}`}>
                    <div className="p-4 bg-white border-b border-gray-200">
                        <h2 className="text-base font-bold text-gray-900">Course Content</h2>
                    </div>
                    <div className="divide-y divide-gray-200">
                        {course.modules.map((m, index) => {
                            const isCompleted = progress.completedModules.has(m.id);
                            const isActive = m.id === moduleId;
                            const isLocked = index > 0 && !progress.completedModules.has(course.modules[index - 1].id);
                            const canAccess = !isLocked || isCompleted || index === 0;

                            return (
                                <div
                                    key={m.id}
                                    onClick={() => canAccess && navigate(`/course/${course.id}/module/${m.id}`)}
                                    className={`
                                        p-4 cursor-pointer transition-colors
                                        ${isActive ? 'bg-gray-200 border-l-4 border-gray-900' : 'hover:bg-gray-100'}
                                        ${!canAccess ? 'opacity-50 bg-gray-50 cursor-not-allowed' : ''}
                                    `}
                                >
                                    <div className="flex items-start">
                                        <div className="flex-shrink-0 mt-1 mr-3">
                                            {isCompleted ? (
                                                <CheckCircleIcon className="h-4 w-4 text-gray-900" />
                                            ) : isLocked ? (
                                                <LockClosedIcon className="h-4 w-4 text-gray-300" />
                                            ) : (
                                                <div className="h-4 w-4 border border-gray-400"></div>
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <p className={`text-sm font-medium ${isActive ? 'text-gray-900' : 'text-gray-700'} truncate`}>
                                                {index + 1}. {m.title}
                                            </p>
                                            <div className="flex items-center text-[10px] text-gray-500 mt-1 uppercase font-bold tracking-tighter">
                                                {m.type === 'video' ? <PlayIcon className="h-2 w-2 mr-1" /> : <BookOpenIcon className="h-2 w-2 mr-1" />}
                                                <span>{m.type}</span>
                                                <span className="mx-1">•</span>
                                                <span>15 min</span>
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

export default ModuleView;
