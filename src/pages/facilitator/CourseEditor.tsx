import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { saveCourse, uploadFile } from '../../services/databaseService';
import { Course, Module } from '../../types';
import { basicMarkdownToHtml } from '../../utils/markdownUtils';
import {
    ArrowLeftIcon,
    CloudArrowUpIcon,
    Bars3Icon,
    TrashIcon,
    VideoCameraIcon,
    DocumentTextIcon,
    LightBulbIcon,
    SparklesIcon,
    ArrowPathIcon,
    Square3Stack3DIcon,
    MicrophoneIcon,
    UserCircleIcon,
    PlayCircleIcon,
    PhotoIcon,
    DocumentDuplicateIcon,
    CheckCircleIcon,
    EyeIcon,
    EyeSlashIcon,
    ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import {
    generateCourseContent,
    generateQuizQuestions,
    generateImageFromPrompt,
    generateVideoFromPrompt,
    generateAIPodcastScript,
    generateFlashcards,
    generateAvatarScript,
    simulateAvatarVideoGeneration,
    generateSeoMetadata,
    generateVideoInteractionSuggestions,
    refineModuleContent,
    hasGeminiApiKey
} from '../../services/geminiService';
import CoursePreviewOverlay from '../../components/facilitator/CoursePreviewOverlay';
import CertificateDesigner from '../../components/facilitator/CertificateDesigner';
import { PlayIcon } from '@heroicons/react/24/outline';
import {
    AcademicCapIcon,
    LinkIcon,
    ArrowUpTrayIcon
} from '@heroicons/react/24/outline';
import { BulkImporter } from '../../components/facilitator/BulkImporter';

const CourseEditor: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const { courses, refreshData } = useData();
    const navigate = useNavigate();

    const [course, setCourse] = useState<Course>({
        id: `course-${Date.now()}`,
        title: '',
        description: '',
        price: 0,
        currency: 'ZAR',
        icon: 'BookOpenIcon',
        isPublished: false,
        modules: []
    });

    const [isSaving, setIsSaving] = useState(false);
    const [isAILoading, setIsAILoading] = useState<string | null>(null);
    const [activeModule, setActiveModule] = useState<string | null>(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [contentTab, setContentTab] = useState<'edit' | 'preview'>('edit');
    const [metaTab, setMetaTab] = useState<'general' | 'certificates' | 'marketing'>('general');
    const [videoGenStatus, setVideoGenStatus] = useState<Record<string, string>>({});
    const [quizGenType, setQuizGenType] = useState<'mcq' | 'true-false' | 'fill-blank' | 'scenario'>('mcq');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
    const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
    const [isAiToolsOpen, setIsAiToolsOpen] = useState(false);
    const lastSavedRef = useRef<string>('');
    const aiToolsRef = useRef<HTMLDivElement>(null);
    const videoInputRef = useRef<HTMLInputElement>(null);
    const thumbInputRef = useRef<HTMLInputElement>(null);
    const headerImgInputRef = useRef<HTMLInputElement>(null);
    const contentTextareaRef = useRef<HTMLTextAreaElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    const requireGeminiApiKey = (featureLabel: string) => {
        if (hasGeminiApiKey) return true;
        showToast(`${featureLabel} requires a valid GEMINI_API_KEY or VITE_GEMINI_API_KEY.`, 'error');
        return false;
    };

    const hasCourseThumbnail = Boolean(
        course.videoThumbnail ||
        (typeof course.icon === 'string' && course.icon.trim() && course.icon !== 'BookOpenIcon')
    );
    const hasCourseDescription = Boolean(course.description.trim());
    const hasCourseModules = course.modules.length > 0;
    const hasReadyModule = course.modules.some((module) => {
        if (!module.title.trim()) return false;
        if (module.type === 'video') return Boolean(module.videoUrl);
        if (module.type === 'interactive') return Boolean(module.content.trim() || module.interactivePrompt?.questions?.length);
        if (module.type === 'flashcards') return Boolean(module.flashcards?.length || module.content.trim());
        if (module.type === 'podcast') return Boolean(module.podcastScript?.trim());
        if (module.type === 'avatar') return Boolean(module.avatarScript?.trim());
        return Boolean(module.content.trim());
    });
    const publishChecks = [
        { label: 'Course title added', complete: Boolean(course.title.trim()) },
        { label: 'Short description added', complete: hasCourseDescription },
        { label: 'Course thumbnail selected', complete: hasCourseThumbnail },
        { label: 'At least one module added', complete: hasCourseModules },
        { label: 'At least one module is learner-ready', complete: hasReadyModule },
    ];
    const publishReadiness = publishChecks.filter((check) => check.complete).length;
    const isReadyToPublish = publishChecks.every((check) => check.complete);
    const completionPercent = Math.round((publishReadiness / publishChecks.length) * 100);
    const getModuleReadiness = (module: Module) => {
        if (!module.title.trim()) return { label: 'Needs title', tone: 'amber' as const };
        if (module.type === 'video' && !module.videoUrl) return { label: 'Add video', tone: 'amber' as const };
        if (module.type === 'interactive' && !module.content.trim() && !module.interactivePrompt?.questions?.length) return { label: 'Add quiz', tone: 'amber' as const };
        if (module.type === 'flashcards' && !module.flashcards?.length && !module.content.trim()) return { label: 'Add cards', tone: 'amber' as const };
        if (module.type === 'podcast' && !module.podcastScript?.trim()) return { label: 'Add script', tone: 'amber' as const };
        if (module.type === 'avatar' && !module.avatarScript?.trim()) return { label: 'Add script', tone: 'amber' as const };
        return { label: 'Ready', tone: 'emerald' as const };
    };

    const generateAIDescription = async () => {
        if (!requireGeminiApiKey('AI summary generation')) return;
        if (!course.title) return showToast('Please enter a course title first.', 'error');
        setIsAILoading('summary');
        try {
            const summary = await generateCourseContent(course.title, 'summary');
            setCourse(prev => ({ ...prev, description: summary }));
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate course summary.', 'error');
        } finally {
            setIsAILoading(null);
        }
    };

    const generateAIThumbnail = async () => {
        if (!requireGeminiApiKey('AI image generation')) return;
        if (!course.title) return showToast('Please enter a course title first to generate an image.', 'error');
        setIsAILoading('thumbnail');
        try {
            const imagePrompt = `A professional, engaging 1:1 aspect ratio icon/thumbnail image for a course titled "${course.title}". Make it look modern and relevant to sustainable energy, skills in Africa, or digital literacy.`;
            const imageUrl = await generateImageFromPrompt(imagePrompt);
            setCourse(prev => ({ ...prev, icon: imageUrl }));
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate image.', 'error');
        } finally {
            setIsAILoading(null);
        }
    };

    const generateAIVideo = async () => {
        if (!requireGeminiApiKey('AI video generation')) return;
        if (!activeModule) return;
        const mod = course.modules.find(m => m.id === activeModule);
        if (!mod?.title) return showToast('Please set a module title first.', 'error');

        setIsAILoading('video');
        try {
            const videoPrompt = `A high quality, professional educational video explaining the concept of "${mod.title}" in the context of the course "${course.title}". Cinematic, 4k, clear visuals.`;

            for await (const update of generateVideoFromPrompt(videoPrompt)) {
                setVideoGenStatus(prev => ({
                    ...prev,
                    [activeModule]: update.status
                }));
                if (update.videoUrl) {
                    updateModule(activeModule, { videoUrl: update.videoUrl });
                }
            }
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate video.', 'error');
            setVideoGenStatus(prev => ({ ...prev, [activeModule]: 'Failed to generate video.' }));
        } finally {
            setIsAILoading(null);
        }
    };

    const generateAIOutline = async () => {
        if (!requireGeminiApiKey('AI outline generation')) return;
        if (!course.title) return showToast('Please enter a course title first.', 'error');
        setIsAILoading('outline');
        try {
            const outline = await generateCourseContent(course.title, 'outline');
            const titles = outline.split('\n').filter(t => t.trim());
            const newModules: Module[] = titles.map((title, i) => ({
                id: `ai-m-${Date.now()}-${i}`,
                title: title.replace(/^\d+\.\s*/, ''), // Remove leading numbers
                content: '',
                type: 'text',
                headerImageUrl: ''
            }));
            setCourse(prev => ({ ...prev, modules: [...prev.modules, ...newModules] }));
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate outline.', 'error');
        } finally {
            setIsAILoading(null);
        }
    };

    const generateAIModuleContent = async () => {
        if (!requireGeminiApiKey('AI module content generation')) return;
        if (!activeModule) return;
        const mod = course.modules.find(m => m.id === activeModule);
        if (!mod?.title) return;

        setIsAILoading('content');
        try {
            const content = await generateCourseContent(mod.title, 'module_content');
            updateModule(activeModule, { content });
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate module content.', 'error');
        } finally {
            setIsAILoading(null);
        }
    };

    const generateAIQuiz = async () => {
        if (!requireGeminiApiKey('AI quiz generation')) return;
        if (!activeModule) return;
        const mod = course.modules.find(m => m.id === activeModule);
        if (!mod?.content) return showToast('Please generate or write module content first.', 'error');

        setIsAILoading('quiz');
        try {
            const questionsData = await generateQuizQuestions(mod.content, quizGenType);
            const formattedQuestions = questionsData.map((q: any, i: number) => ({
                ...q,
                id: `q-${Date.now()}-${i}`,
            }));

            updateModule(activeModule, {
                type: 'interactive',
                interactivePrompt: {
                    type: 'quiz',
                    questions: [...(mod.interactivePrompt?.questions || []), ...formattedQuestions]
                }
            });
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate quiz.', 'error');
        } finally {
            setIsAILoading(null);
        }
    };

    const generateAIModulePodcast = async () => {
        if (!requireGeminiApiKey('AI podcast script generation')) return;
        if (!activeModule) return;
        const mod = course.modules.find(m => m.id === activeModule);
        if (!mod?.title) return showToast('Please set a module title first.', 'error');

        setIsAILoading('podcast');
        try {
            const script = await generateAIPodcastScript(mod.title, 'medium');
            updateModule(activeModule, { podcastScript: script });
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate podcast script.', 'error');
        } finally {
            setIsAILoading(null);
        }
    };

    const simulateAIAudio = async () => {
        if (!activeModule) return;
        setIsAILoading('audio');
        setTimeout(() => {
            updateModule(activeModule, { podcastAudioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' });
            setIsAILoading(null);
        }, 3000);
    };

    const generateAIFlashcards = async () => {
        if (!requireGeminiApiKey('AI flashcard generation')) return;
        if (!activeModule) return;
        const mod = course.modules.find(m => m.id === activeModule);
        if (!mod?.content && !mod?.title) return showToast('Please set a title or write content first.', 'error');

        setIsAILoading('flashcards');
        try {
            const cards = await generateFlashcards(mod.content || mod.title, 5);
            updateModule(activeModule, { flashcards: cards });
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate flashcards.', 'error');
        } finally {
            setIsAILoading(null);
        }
    };

    const generateAIAvatarScript = async () => {
        if (!requireGeminiApiKey('AI avatar script generation')) return;
        if (!activeModule) return;
        const mod = course.modules.find(m => m.id === activeModule);
        if (!mod?.title) return showToast('Please set a module title first.', 'error');

        setIsAILoading('avatar-script');
        try {
            const script = await generateAvatarScript(mod.title);
            updateModule(activeModule, { avatarScript: script });
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate avatar script.', 'error');
        } finally {
            setIsAILoading(null);
        }
    };

    const generateAIAvatarVideo = async () => {
        if (!activeModule) return;
        const mod = course.modules.find(m => m.id === activeModule);
        if (!mod?.avatarScript) return showToast('Please generate or write a script first.', 'error');

        try {
            for await (const update of simulateAvatarVideoGeneration(mod.avatarScript)) {
                setVideoGenStatus(prev => ({
                    ...prev,
                    [activeModule]: update.status
                }));
                if (update.videoUrl) {
                    updateModule(activeModule, { avatarVideoUrl: update.videoUrl });
                }
            }
        } catch (err) {
            console.error(err);
            showToast(err instanceof Error ? err.message : 'Failed to generate avatar video.', 'error');
            setVideoGenStatus(prev => ({ ...prev, [activeModule]: 'Failed to generate avatar video.' }));
        }
    };

    // Track unsaved changes
    useEffect(() => {
        const serialised = JSON.stringify(course);
        if (lastSavedRef.current && serialised !== lastSavedRef.current) {
            setHasUnsavedChanges(true);
        }
    }, [course]);

    useEffect(() => {
        const handler = (e: BeforeUnloadEvent) => {
            if (hasUnsavedChanges) { e.preventDefault(); e.returnValue = ''; }
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [hasUnsavedChanges]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (aiToolsRef.current && !aiToolsRef.current.contains(event.target as Node)) {
                setIsAiToolsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (courseId) {
            const existingCourse = courses.find(c => c.id === courseId);
            if (existingCourse) {
                setCourse(existingCourse);
                lastSavedRef.current = JSON.stringify(existingCourse);
                setLastSavedAt('Loaded from saved course');
                if (existingCourse.modules.length > 0) {
                    setActiveModule(existingCourse.modules[0].id);
                }
            }
        }
    }, [courseId, courses]);

    const handleSave = async ({ andExit = false, nextPublished, intent = 'save' }: { andExit?: boolean; nextPublished?: boolean; intent?: 'save' | 'draft' | 'publish' } = {}) => {
        if (!course.title) return showToast('Course title is required.', 'error');
        if (intent === 'publish' && !isReadyToPublish) {
            showToast('Complete the publish checklist before publishing to the LMS.', 'error');
            setActiveModule(null);
            return;
        }

        const wasPublished = course.isPublished;
        const nextCourse = typeof nextPublished === 'boolean'
            ? { ...course, isPublished: nextPublished }
            : course;
        setIsSaving(true);
        try {
            await saveCourse(nextCourse);
            setCourse(nextCourse);
            await refreshData();
            lastSavedRef.current = JSON.stringify(nextCourse);
            setHasUnsavedChanges(false);
            setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            if (andExit) navigate('/facilitator/dashboard');
            else if (intent === 'publish') {
                showToast(wasPublished ? 'Live course updated. Learners now see the latest saved version.' : 'Course published to the LMS. Learners can access it now.');
            } else if (intent === 'draft') {
                showToast(wasPublished && !nextCourse.isPublished ? 'Course moved back to draft. Learners will no longer see live updates.' : 'Draft saved successfully.');
            } else {
                showToast('Course saved successfully!');
            }
        } catch (err) {
            console.error(err);
            showToast('Failed to save course.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const exportPdfReport = () => {
        const reportWindow = window.open('', '_blank', 'noopener,noreferrer,width=960,height=720');
        if (!reportWindow) {
            showToast('Pop-up blocked. Allow pop-ups to export the report.', 'error');
            return;
        }

        const moduleRows = course.modules.map((module, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${module.title}</td>
                <td>${module.type}</td>
                <td>${module.content ? module.content.trim().split(/\s+/).filter(Boolean).length : 0}</td>
            </tr>
        `).join('');

        reportWindow.document.write(`
            <!doctype html>
            <html>
                <head>
                    <title>${course.title} Report</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 32px; color: #0f172a; }
                        h1, h2 { margin: 0 0 12px; }
                        p { margin: 0 0 8px; color: #475569; }
                        .meta { margin: 24px 0; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #e2e8f0; padding: 10px; text-align: left; }
                        th { background: #f8fafc; }
                    </style>
                </head>
                <body>
                    <h1>${course.title || 'Untitled Course'}</h1>
                    <p>${course.description || 'No description provided.'}</p>
                    <div class="meta">
                        <p><strong>Status:</strong> ${course.isPublished ? 'Published' : 'Draft'}</p>
                        <p><strong>Modules:</strong> ${course.modules.length}</p>
                        <p><strong>Price:</strong> ${course.currency || 'ZAR'} ${course.price || 0}</p>
                        <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
                    </div>
                    <h2>Module Summary</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Title</th>
                                <th>Type</th>
                                <th>Word Count</th>
                            </tr>
                        </thead>
                        <tbody>${moduleRows || '<tr><td colspan="4">No modules added yet.</td></tr>'}</tbody>
                    </table>
                </body>
            </html>
        `);
        reportWindow.document.close();
        reportWindow.focus();
        reportWindow.print();
    };

    // --- File Upload Handlers ---
    const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0] || !activeModule) return;
        const file = e.target.files[0];
        const ext = file.name.split('.').pop();
        const path = `courses/${course.id}/modules/${activeModule}/video-${Date.now()}.${ext}`;
        const key = `${activeModule}_video`;
        setUploadProgress(p => ({ ...p, [key]: 0 }));
        try {
            const url = await uploadFile(file, path, pct => setUploadProgress(p => ({ ...p, [key]: pct })));
            updateModule(activeModule, { videoUrl: url });
            showToast('Video uploaded!');
        } catch { showToast('Video upload failed.', 'error'); }
        finally { setUploadProgress(p => { const n = { ...p }; delete n[key]; return n; }); e.target.value = ''; }
    };

    const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        const file = e.target.files[0];
        const ext = file.name.split('.').pop();
        const path = `courses/${course.id}/thumbnail-${Date.now()}.${ext}`;
        setUploadProgress(p => ({ ...p, thumb: 0 }));
        try {
            const url = await uploadFile(file, path, pct => setUploadProgress(p => ({ ...p, thumb: pct })));
            setCourse(prev => ({ ...prev, icon: url }));
            showToast('Thumbnail uploaded!');
        } catch { showToast('Thumbnail upload failed.', 'error'); }
        finally { setUploadProgress(p => { const n = { ...p }; delete n['thumb']; return n; }); e.target.value = ''; }
    };

    const handleHeaderImgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0] || !activeModule) return;
        const file = e.target.files[0];
        const ext = file.name.split('.').pop();
        const path = `courses/${course.id}/modules/${activeModule}/header-${Date.now()}.${ext}`;
        const key = `${activeModule}_header`;
        setUploadProgress(p => ({ ...p, [key]: 0 }));
        try {
            const url = await uploadFile(file, path, pct => setUploadProgress(p => ({ ...p, [key]: pct })));
            updateModule(activeModule, { headerImageUrl: url });
            showToast('Header image uploaded!');
        } catch { showToast('Header image upload failed.', 'error'); }
        finally { setUploadProgress(p => { const n = { ...p }; delete n[key]; return n; }); e.target.value = ''; }
    };

    // --- Module Helpers ---
    const addModule = (type: Module['type']) => {
        const newModule: Module = {
            id: `m-${Date.now()}`,
            title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Module`,
            content: '',
            type,
            headerImageUrl: ''
        };
        setCourse(prev => ({ ...prev, modules: [...prev.modules, newModule] }));
        setActiveModule(newModule.id);
    };

    const updateModule = (id: string, updates: Partial<Module>) => {
        setCourse(prev => ({
            ...prev,
            modules: prev.modules.map(m => m.id === id ? { ...m, ...updates } : m)
        }));
    };

    const deleteModule = (id: string) => {
        const remainingModules = course.modules.filter(m => m.id !== id);
        setCourse(prev => ({ ...prev, modules: remainingModules }));
        if (activeModule === id) {
            setActiveModule(remainingModules[0]?.id || null);
        }
    };

    const duplicateModule = (id: string) => {
        const orig = course.modules.find(m => m.id === id);
        if (!orig) return;
        const clone: Module = { ...orig, id: `m-${Date.now()}`, title: `${orig.title} (Copy)` };
        setCourse(prev => ({ ...prev, modules: [...prev.modules, clone] }));
        setActiveModule(clone.id);
    };

    // --- Drag-to-Reorder ---
    const handleDragStart = (index: number) => setDragIndex(index);
    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        if (dragIndex === null || dragIndex === index) return;
        setCourse(prev => {
            const mods = [...prev.modules];
            const [moved] = mods.splice(dragIndex, 1);
            mods.splice(index, 0, moved);
            return { ...prev, modules: mods };
        });
        setDragIndex(index);
    };
    const handleDragEnd = () => setDragIndex(null);

    const insertTextAtCursor = (before: string, after: string = '') => {
        if (!contentTextareaRef.current || !activeModule) return;
        const textarea = contentTextareaRef.current;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = textarea.value;
        const selected = text.substring(start, end);
        const newText = text.substring(0, start) + before + selected + after + text.substring(end);

        updateModule(activeModule, { content: newText });

        // Focus back and set cursor (needs timeout to wait for react render)
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + before.length, end + before.length);
        }, 0);
    };

    const addVideoOverlay = (type: 'quiz' | 'info' | 'prompt') => {
        if (!activeModule || !videoRef.current) return;
        const timestamp = Math.floor(videoRef.current.currentTime);
        const newOverlay: any = {
            id: `overlay-${Date.now()}`,
            timestamp,
            type,
            content: type === 'quiz' ? {
                id: `q-${Date.now()}`,
                type: 'mcq',
                questionText: 'New Question',
                options: ['Option 1', 'Option 2'],
                correctAnswer: 'Option 1',
                scenario: '' // Add empty scenario to satisfy type or use any
            } : 'New Interaction Text'
        };

        const currentMod = course.modules.find(m => m.id === activeModule);
        const overlays = [...(currentMod?.overlays || []), newOverlay].sort((a, b) => a.timestamp - b.timestamp);
        updateModule(activeModule, { overlays });
    };

    const removeVideoOverlay = (overlayId: string) => {
        if (!activeModule) return;
        const currentMod = course.modules.find(m => m.id === activeModule);
        const overlays = (currentMod?.overlays || []).filter(o => o.id !== overlayId);
        updateModule(activeModule, { overlays });
    };

    const currentModule = course.modules.find(m => m.id === activeModule);
    const wordCount = currentModule?.content ? currentModule.content.trim().split(/\s+/).filter(Boolean).length : 0;
    const readingMins = Math.max(1, Math.ceil(wordCount / 200));

    return (
        <div className="min-h-screen bg-white flex flex-col font-sans">
            {/* Toast */}
            {toast && (
                <div className={`fixed top-5 right-5 z-[100] flex items-center space-x-3 px-5 py-4 rounded-2xl shadow-2xl text-white font-bold text-sm animate-fade-up ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-500'}`}>
                    <CheckCircleIcon className="w-5 h-5 flex-shrink-0" />
                    <span>{toast.message}</span>
                </div>
            )}

            {/* Hidden file inputs */}
            <input ref={videoInputRef} type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
            <input ref={thumbInputRef} type="file" accept="image/*" className="hidden" onChange={handleThumbUpload} />
            <input ref={headerImgInputRef} type="file" accept="image/*" className="hidden" onChange={handleHeaderImgUpload} />

            {/* Top Bar */}
            <header className="border-b border-gray-200 px-4 md:px-6 py-3 flex flex-col gap-3 md:h-16 md:flex-row md:items-center md:justify-between sticky top-0 bg-white z-40">
                <div className="flex items-center space-x-3 min-w-0">
                    <button
                        onClick={() => {
                            if (hasUnsavedChanges && !window.confirm('You have unsaved changes. Leave anyway?')) return;
                            navigate('/facilitator/dashboard');
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"
                    >
                        <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                    <div className="h-6 w-px bg-gray-200" />
                    <div className="flex items-center space-x-2 min-w-0 flex-wrap">
                        <h1 className="font-bold text-gray-900 truncate max-w-[220px] md:max-w-sm">
                            {courseId ? 'Editing Course' : 'Course Builder'}
                        </h1>
                        {hasUnsavedChanges && (
                            <span className="flex items-center space-x-1 text-xs font-semibold text-[#A68500] bg-[#D0A700]/10 border border-[#D0A700]/20 px-2 py-0.5 rounded-full">
                                <span className="w-1.5 h-1.5 bg-[#D0A700] rounded-full inline-block" />
                                <span>Unsaved</span>
                            </span>
                        )}
                        {!hasUnsavedChanges && lastSavedAt && (
                            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                                Saved {lastSavedAt}
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:gap-3">
                    <div className={`px-3 py-2 rounded-xl text-xs font-bold border ${course.isPublished ? 'bg-green-50 text-green-700 border-green-200' : 'bg-[#D0A700]/10 text-[#A68500] border-[#D0A700]/20'}`}>
                        {course.isPublished ? 'Published in LMS' : 'Working in Draft'}
                    </div>

                    {/* Preview Toggle */}
                    <button
                        onClick={() => setIsPreviewOpen(true)}
                        className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
                        title="Preview current draft"
                    >
                        <EyeIcon className="w-5 h-5 text-gray-400" />
                        <span>Preview Draft</span>
                    </button>

                    <button
                        onClick={() => handleSave({ intent: 'draft', nextPublished: false })}
                        disabled={isSaving}
                        className="border border-primary text-primary px-4 py-2 rounded-lg font-bold flex items-center space-x-2 hover:bg-primary/5 transition-all disabled:opacity-50"
                    >
                        <CloudArrowUpIcon className="w-4 h-4" />
                        <span>{isSaving ? 'Saving...' : (course.isPublished ? 'Unpublish to Draft' : 'Save Draft')}</span>
                    </button>

                    <button
                        onClick={() => handleSave({ andExit: true, intent: 'publish', nextPublished: true })}
                        disabled={isSaving || !isReadyToPublish}
                        className="bg-primary text-white px-4 py-2 rounded-lg font-bold flex items-center space-x-2 hover:bg-primary/90 transition-all disabled:opacity-50"
                    >
                        <ArrowRightOnRectangleIcon className="w-4 h-4" />
                        <span>{course.isPublished ? 'Update Live' : 'Publish to LMS'}</span>
                    </button>
                </div>
            </header>

            {course.isPublished && (
                <div className={`border-b px-4 md:px-6 py-3 text-sm ${hasUnsavedChanges ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
                    <span className="font-bold">
                        {hasUnsavedChanges ? 'Live course not yet updated.' : 'LMS is showing the latest saved version.'}
                    </span>
                    <span className="ml-2">
                        {hasUnsavedChanges
                            ? 'Save or Update Live to push your current edits to learners.'
                            : 'Learners can access this version now.'}
                    </span>
                </div>
            )}

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* Sidebar - Course Structure */}
                <aside className="w-full lg:w-72 lg:min-w-72 border-b lg:border-b-0 lg:border-r border-gray-200 flex flex-col bg-gray-50/50 max-h-[42vh] lg:max-h-none">
                    <div className="p-6 border-b border-gray-200 bg-white">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Internal Title</label>
                        <input
                            type="text"
                            value={course.title}
                            onChange={(e) => setCourse({ ...course, title: e.target.value })}
                            placeholder="Course Name..."
                            className="w-full bg-transparent font-bold text-gray-900 focus:outline-none"
                        />
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Curriculum</h3>
                            <button
                                onClick={() => setActiveModule(null)}
                                className="text-[10px] font-bold uppercase tracking-widest text-primary hover:text-primary/80"
                            >
                                Course Info
                            </button>
                        </div>

                        <div className="space-y-1">
                            {course.modules.map((m, idx) => (
                                <div
                                    key={m.id}
                                    draggable
                                    onDragStart={() => handleDragStart(idx)}
                                    onDragOver={(e) => handleDragOver(e, idx)}
                                    onDragEnd={handleDragEnd}
                                    onClick={() => setActiveModule(m.id)}
                                    className={`group flex items-center p-3 rounded-xl cursor-grab active:cursor-grabbing transition-all ${dragIndex === idx ? 'opacity-40 scale-95' : ''} ${activeModule === m.id ? 'bg-primary/10 text-primary border border-primary/20' : 'hover:bg-gray-100 text-gray-600'}`}
                                >
                                    <div className="mr-2 flex flex-col items-center flex-shrink-0">
                                        <Bars3Icon className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                                        <span className="mt-1 text-[8px] font-black uppercase tracking-widest text-gray-300">Drag</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <span className="block truncate text-sm font-semibold">{idx + 1}. {m.title}</span>
                                        {(() => {
                                            const readiness = getModuleReadiness(m);
                                            const readinessClasses = readiness.tone === 'emerald'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                : 'bg-amber-50 text-amber-700 border-amber-100';
                                            return (
                                                <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${readinessClasses}`}>
                                                    {readiness.label}
                                                </span>
                                            );
                                        })()}
                                    </div>
                                    {/* Type Icon */}
                                    <span className="ml-1 flex-shrink-0">
                                        {m.type === 'video' && <VideoCameraIcon className="w-3.5 h-3.5 opacity-50 text-blue-500" />}
                                        {m.type === 'text' && <DocumentTextIcon className="w-3.5 h-3.5 opacity-50 text-gray-500" />}
                                        {m.type === 'interactive' && <LightBulbIcon className="w-3.5 h-3.5 opacity-50 text-[#D0A700]" />}
                                        {m.type === 'flashcards' && <Square3Stack3DIcon className="w-3.5 h-3.5 opacity-50 text-cyan-500" />}
                                        {m.type === 'podcast' && <MicrophoneIcon className="w-3.5 h-3.5 opacity-50 text-purple-500" />}
                                        {m.type === 'avatar' && <UserCircleIcon className="w-3.5 h-3.5 opacity-50 text-pink-500" />}
                                    </span>
                                    <div className="ml-2 flex items-center space-x-1 flex-shrink-0">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); duplicateModule(m.id); }}
                                            title="Duplicate module"
                                            className="p-1 rounded-md text-gray-400 hover:text-primary hover:bg-white/80 transition-all"
                                        >
                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); deleteModule(m.id); }}
                                            title="Delete module"
                                            className="p-1 rounded-md text-gray-400 hover:text-red-500 hover:bg-white/80 transition-all"
                                        >
                                            <TrashIcon className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-4 px-2 space-y-2">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Add Elements</p>
                            <p className="text-xs text-gray-500 mb-3">
                                Start with core lesson blocks, then add AI-assisted structure or import a starter draft.
                            </p>
                            <button onClick={() => addModule('video')} className="w-full flex items-center space-x-3 p-3 rounded-xl border border-dashed border-gray-300 text-gray-500 hover:border-primary hover:text-primary transition-all group">
                                <VideoCameraIcon className="w-5 h-5" />
                                <span className="text-sm font-bold">Video Lesson</span>
                            </button>
                            <button onClick={() => addModule('text')} className="w-full flex items-center space-x-3 p-3 rounded-xl border border-dashed border-gray-300 text-gray-500 hover:border-primary hover:text-primary transition-all group">
                                <DocumentTextIcon className="w-5 h-5" />
                                <span className="text-sm font-bold">Text Lesson</span>
                            </button>

                            <button onClick={() => addModule('interactive')} className="w-full flex items-center space-x-3 p-3 rounded-xl border border-dashed border-gray-300 text-gray-500 hover:border-gold hover:text-gold transition-all group">
                                <LightBulbIcon className="w-5 h-5" />
                                <span className="text-sm font-bold">Interactive Quiz</span>
                            </button>
                            <button onClick={() => addModule('flashcards')} className="w-full flex items-center space-x-3 p-3 rounded-xl border border-dashed border-gray-300 text-gray-500 hover:border-cyan-500 hover:text-cyan-500 transition-all group">
                                <Square3Stack3DIcon className="w-5 h-5" />
                                <span className="text-sm font-bold">Flashcards</span>
                            </button>
                            <button onClick={() => addModule('podcast')} className="w-full flex items-center space-x-3 p-3 rounded-xl border border-dashed border-gray-300 text-gray-500 hover:border-purple-500 hover:text-purple-500 transition-all group">
                                <MicrophoneIcon className="w-5 h-5" />
                                <span className="text-sm font-bold">Podcast</span>
                            </button>
                            <button onClick={() => addModule('avatar')} className="w-full flex items-center space-x-3 p-3 rounded-xl border border-dashed border-gray-300 text-gray-500 hover:border-pink-500 hover:text-pink-500 transition-all group">
                                <UserCircleIcon className="w-5 h-5" />
                                <span className="text-sm font-bold">Avatar Presenter (Demo)</span>
                            </button>

                            <div className="pt-4">
                                <div className={`mb-3 rounded-2xl border px-4 py-3 ${hasGeminiApiKey ? 'border-emerald-100 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
                                    <p className="text-[10px] font-black uppercase tracking-widest mb-1">
                                        AI Status
                                    </p>
                                    <p className="text-xs leading-relaxed">
                                        {hasGeminiApiKey
                                            ? 'Gemini features are available for outlines, summaries, media prompts, SEO, and module drafting.'
                                            : 'Gemini features are currently unavailable. Add a valid GEMINI_API_KEY or VITE_GEMINI_API_KEY to enable AI authoring tools.'}
                                    </p>
                                </div>
                                <button
                                    onClick={generateAIOutline}
                                    disabled={!!isAILoading || !hasGeminiApiKey}
                                    className="w-full flex items-center justify-center space-x-2 p-3 rounded-xl bg-gradient-to-r from-gold/10 to-primary/10 text-primary border border-primary/20 hover:from-gold/20 hover:to-primary/20 transition-all group disabled:opacity-50"
                                    aria-label="Generate an AI starter course outline"
                                    title={hasGeminiApiKey ? 'Generate an AI starter course outline' : 'Requires a valid Gemini API key'}
                                >
                                    {isAILoading === 'outline' ? (
                                        <ArrowPathIcon className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <SparklesIcon className="w-5 h-5 text-gold group-hover:scale-110 transition-transform" />
                                    )}
                                    <span className="text-sm font-bold">AI Course Outline</span>
                                </button>
                                <button
                                    onClick={() => setIsBulkImportOpen(true)}
                                    className="w-full flex items-center justify-center space-x-2 p-3 rounded-xl bg-primary text-white hover:bg-primary/90 transition-all group mt-2 shadow-lg shadow-primary/10"
                                    aria-label="Open bulk import preview"
                                >
                                    <ArrowUpTrayIcon className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
                                    <span className="text-sm font-bold">Bulk Import Preview</span>
                                </button>
                            </div>

                            <div className="pt-4 border-t border-gray-200 space-y-3">
                                <div className="rounded-2xl border border-primary/10 bg-primary/5 px-4 py-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Course Completeness</p>
                                        <span className="text-sm font-black text-gray-900">{completionPercent}%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-white/70 overflow-hidden">
                                        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${completionPercent}%` }} />
                                    </div>
                                    <p className="text-[11px] text-gray-500 mt-2">Based on title, summary, thumbnail, and learner-ready modules.</p>
                                </div>
                                <div className="flex items-center justify-between">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Publish Checklist</p>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isReadyToPublish ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                        {publishReadiness}/{publishChecks.length}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {publishChecks.map((check) => (
                                        <div key={check.label} className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${check.complete ? 'border-emerald-100 bg-emerald-50 text-emerald-700' : 'border-amber-100 bg-amber-50 text-amber-700'}`}>
                                            <span className="font-semibold">{check.label}</span>
                                            <span className="font-black">{check.complete ? 'Done' : 'Needed'}</span>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[11px] text-gray-500 leading-relaxed">
                                    Preview shows your current draft, including unsaved changes. Publishing sends the saved version to the LMS.
                                </p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main Content Area - Editor */}
                <main className="flex-1 h-full overflow-y-auto bg-white p-5 md:p-8 lg:p-12">
                    {!activeModule ? (
                        <div className="max-w-4xl mx-auto py-8">
                            <div className="flex items-center justify-between mb-10 border-b border-gray-100 pb-4">
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">Course Settings</h2>
                                    <p className="text-sm text-gray-500 mt-1">Step 1: define the learner-facing basics before building modules.</p>
                                </div>
                                <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-100">
                                    <button
                                        onClick={() => setMetaTab('general')}
                                        className={`px-4 py-2 text-xs font-black rounded-xl transition-all flex items-center space-x-2 ${metaTab === 'general' ? 'bg-white shadow-md text-primary' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        <DocumentTextIcon className="w-4 h-4" />
                                        <span>GENERAL</span>
                                    </button>
                                    <button
                                        onClick={() => setMetaTab('certificates')}
                                        className={`px-4 py-2 text-xs font-black rounded-xl transition-all flex items-center space-x-2 ${metaTab === 'certificates' ? 'bg-white shadow-md text-primary' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        <AcademicCapIcon className="w-4 h-4" />
                                        <span>CERTIFICATES</span>
                                    </button>
                                    <button
                                        onClick={() => setMetaTab('marketing')}
                                        className={`px-4 py-2 text-xs font-black rounded-xl transition-all flex items-center space-x-2 ${metaTab === 'marketing' ? 'bg-white shadow-md text-primary' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        <LinkIcon className="w-4 h-4" />
                                        <span>MARKETING</span>
                                    </button>
                                </div>
                            </div>

                            {metaTab === 'general' && (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Workflow</p>
                                            <p className="text-sm font-semibold text-gray-900">1. Course Info</p>
                                            <p className="text-xs text-gray-500 mt-1">Add title, summary, price, and thumbnail.</p>
                                        </div>
                                        <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Next</p>
                                            <p className="text-sm font-semibold text-gray-900">2. Build Curriculum</p>
                                            <p className="text-xs text-gray-500 mt-1">Create modules manually, with AI, or by import.</p>
                                        </div>
                                        <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Finish</p>
                                            <p className="text-sm font-semibold text-gray-900">3. Preview and Publish</p>
                                            <p className="text-xs text-gray-500 mt-1">Use the checklist to confirm readiness before going live.</p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Landing Page Heading</label>
                                        <input
                                            type="text"
                                            value={course.title}
                                            onChange={(e) => setCourse({ ...course, title: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            placeholder="Enter Catchy Title..."
                                        />
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="block text-sm font-bold text-gray-700">Short Description</label>
                                            <button
                                                onClick={generateAIDescription}
                                                disabled={!!isAILoading || !hasGeminiApiKey}
                                                className="text-xs font-bold text-primary flex items-center space-x-1 hover:text-primary/70 disabled:opacity-50"
                                                title={hasGeminiApiKey ? 'Generate a course summary' : 'Requires a valid Gemini API key'}
                                            >
                                                {isAILoading === 'summary' ? <ArrowPathIcon className="w-3 h-3 animate-spin" /> : <SparklesIcon className="w-3 h-3" />}
                                                <span>AI Magic</span>
                                            </button>
                                        </div>
                                        <textarea
                                            value={course.description}
                                            onChange={(e) => setCourse({ ...course, description: e.target.value })}
                                            rows={4}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            placeholder="Briefly explain what students will learn..."
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Price (ZAR)</label>
                                            <input
                                                type="number"
                                                value={course.price}
                                                onChange={(e) => setCourse({ ...course, price: Number(e.target.value) })}
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            />
                                        </div>
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <label className="block text-sm font-bold text-gray-700">Course Thumbnail</label>
                                                <div className="flex items-center space-x-2">
                                                    <button
                                                        onClick={() => thumbInputRef.current?.click()}
                                                        disabled={'thumb' in uploadProgress}
                                                        className="text-xs font-bold text-blue-600 flex items-center space-x-1 hover:text-blue-500 disabled:opacity-50"
                                                    >
                                                        <PhotoIcon className="w-3 h-3" />
                                                        <span>Upload Image</span>
                                                    </button>
                                                    <span className="text-gray-300">|</span>
                                                    <button
                                                        onClick={generateAIThumbnail}
                                                        disabled={!!isAILoading || !hasGeminiApiKey}
                                                        className="text-xs font-bold text-primary flex items-center space-x-1 hover:text-primary/70 disabled:opacity-50"
                                                        title={hasGeminiApiKey ? 'Generate a course thumbnail' : 'Requires a valid Gemini API key'}
                                                    >
                                                        {isAILoading === 'thumbnail' ? <ArrowPathIcon className="w-3 h-3 animate-spin" /> : <SparklesIcon className="w-3 h-3" />}
                                                        <span>AI Generate</span>
                                                    </button>
                                                </div>
                                            </div>
                                            <input
                                                type="text"
                                                value={typeof course.icon === 'string' ? course.icon : ''}
                                                onChange={(e) => setCourse({ ...course, icon: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm"
                                                placeholder="Paste image URL or upload above..."
                                            />
                                            {'thumb' in uploadProgress && (
                                                <div className="mt-2 space-y-1">
                                                    <div className="flex justify-between text-xs font-bold text-primary">
                                                        <span>Uploading...</span><span>{Math.round(uploadProgress['thumb'])}%</span>
                                                    </div>
                                                    <div className="w-full h-1.5 bg-primary/10 rounded-full overflow-hidden">
                                                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${uploadProgress['thumb']}%` }} />
                                                    </div>
                                                </div>
                                            )}
                                            {typeof course.icon === 'string' && (course.icon.startsWith('data:image') || course.icon.startsWith('http')) && (
                                                <div className="mt-3">
                                                    <img src={course.icon} alt="Thumbnail" className="w-28 h-28 object-cover rounded-xl shadow-sm border border-gray-100" />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-gray-100">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-1">Data & Analytics</h3>
                                                <p className="text-[10px] text-gray-400 font-medium">Download course structure and engagement metrics.</p>
                                            </div>
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => {
                                                        const csvContent = "data:text/csv;charset=utf-8,"
                                                            + "Module,Type,Last Updated\n"
                                                            + course.modules.map(m => `"${m.title}","${m.type}","${new Date().toLocaleDateString()}"`).join("\n");
                                                        const encodedUri = encodeURI(csvContent);
                                                        const link = document.createElement("a");
                                                        link.setAttribute("href", encodedUri);
                                                        link.setAttribute("download", `${course.title.replace(/\s+/g, '_')}_data.csv`);
                                                        document.body.appendChild(link);
                                                        link.click();
                                                        document.body.removeChild(link);
                                                    }}
                                                    className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-[10px] font-black hover:bg-gray-50 transition-all shadow-sm"
                                                >
                                                    EXPORT CSV
                                                </button>
                                                <button
                                                    onClick={exportPdfReport}
                                                    className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-[10px] font-black hover:bg-gray-50 transition-all shadow-sm"
                                                >
                                                    EXPORT PDF
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {metaTab === 'certificates' && (
                                <div className="animate-fade-in">
                                    <CertificateDesigner
                                        course={course}
                                        onUpdate={(updates) => setCourse(prev => ({
                                            ...prev,
                                            certificateTemplate: {
                                                ...(prev.certificateTemplate || {
                                                    issuerName: 'Linda Mabhena-Olagunju',
                                                    issuerTitle: 'Founder & CEO, DLO Energy Resources',
                                                    primaryColor: '#D0A700'
                                                }),
                                                ...updates
                                            }
                                        }))}
                                    />
                                </div>
                            )}

                            {metaTab === 'marketing' && (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="bg-primary/5 border border-primary/10 rounded-3xl p-8 flex items-center justify-between">
                                        <div className="max-w-md">
                                            <h3 className="text-lg font-black text-gray-900 mb-2 uppercase tracking-widest">SEO Engine</h3>
                                            <p className="text-xs text-gray-500 font-medium">Optimize how your course appears on Google and the DLO Marketplace.</p>
                                        </div>
                                        <button
                                            onClick={async () => {
                                                if (!course.title) {
                                                    showToast('Please enter a course title before generating SEO metadata.', 'error');
                                                    return;
                                                }

                                                setIsAILoading('seo');
                                                try {
                                                    const seo = await generateSeoMetadata(course.title, course.description || course.title);
                                                    setCourse(prev => ({ ...prev, seo }));
                                                    showToast('SEO metadata generated.');
                                                } catch (err) {
                                                    console.error(err);
                                                    showToast(err instanceof Error ? err.message : 'Failed to generate SEO metadata.', 'error');
                                                } finally {
                                                    setIsAILoading(null);
                                                }
                                            }}
                                            disabled={!!isAILoading || !hasGeminiApiKey}
                                            className="px-6 py-3 bg-white border border-primary/20 text-primary rounded-2xl text-xs font-black shadow-sm hover:shadow-md transition-all flex items-center space-x-2"
                                            title={hasGeminiApiKey ? 'Generate SEO metadata' : 'Requires a valid Gemini API key'}
                                        >
                                            {isAILoading === 'seo' ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <SparklesIcon className="w-4 h-4" />}
                                            <span>AUTO-OPTIMIZE</span>
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Search Result Title</label>
                                                <input
                                                    type="text"
                                                    value={course.seo?.title || ''}
                                                    onChange={(e) => setCourse({ ...course, seo: { title: e.target.value, description: course.seo?.description || '', keywords: course.seo?.keywords || [], slug: course.seo?.slug || '' } as any })}
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm"
                                                    placeholder="Google Title..."
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Search Result Description</label>
                                                <textarea
                                                    value={course.seo?.description || ''}
                                                    onChange={(e) => setCourse({ ...course, seo: { title: course.seo?.title || '', description: e.target.value, keywords: course.seo?.keywords || [], slug: course.seo?.slug || '' } as any })}
                                                    rows={3}
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm"
                                                    placeholder="Meta description..."
                                                />
                                            </div>
                                        </div>

                                        <div className="bg-gray-50 rounded-3xl p-6 border border-gray-100 flex flex-col justify-center">
                                            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Google Preview</h4>
                                            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                                                <div className="text-blue-700 text-lg hover:underline cursor-pointer font-medium mb-1 truncate">
                                                    {course.seo?.title || course.title || 'Course Title'}
                                                </div>
                                                <div className="text-green-800 text-xs mb-1 truncate">
                                                    https://dlo-academy.com/course/{course.id}
                                                </div>
                                                <div className="text-gray-600 text-xs line-clamp-2">
                                                    {course.seo?.description || course.description || 'Add a meta description to see how this looks in search results...'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="max-w-4xl mx-auto animate-fade-up">
                            <div className="flex items-center justify-between mb-8 border-b pb-6">
                                <div className="flex items-center space-x-3">
                                    <div className={`p-2 rounded-lg 
                                        ${currentModule?.type === 'video' ? 'bg-blue-100 text-blue-600' : ''}
                                        ${currentModule?.type === 'text' ? 'bg-gray-100 text-gray-600' : ''}
                                        ${currentModule?.type === 'interactive' ? 'bg-[#D0A700]/10 text-[#A68500]' : ''}
                                        ${currentModule?.type === 'flashcards' ? 'bg-cyan-100 text-cyan-600' : ''}
                                        ${currentModule?.type === 'podcast' ? 'bg-purple-100 text-purple-600' : ''}
                                        ${currentModule?.type === 'avatar' ? 'bg-pink-100 text-pink-600' : ''}
                                    `}>
                                        {currentModule?.type === 'video' && <VideoCameraIcon className="w-6 h-6" />}
                                        {currentModule?.type === 'text' && <DocumentTextIcon className="w-6 h-6" />}
                                        {currentModule?.type === 'interactive' && <LightBulbIcon className="w-6 h-6" />}
                                        {currentModule?.type === 'flashcards' && <Square3Stack3DIcon className="w-6 h-6" />}
                                        {currentModule?.type === 'podcast' && <MicrophoneIcon className="w-6 h-6" />}
                                        {currentModule?.type === 'avatar' && <UserCircleIcon className="w-6 h-6" />}
                                    </div>
                                    <input
                                        type="text"
                                        value={currentModule?.title}
                                        onChange={(e) => updateModule(activeModule, { title: e.target.value })}
                                        className="text-2xl font-bold text-gray-900 focus:outline-none focus:text-primary transition-colors bg-transparent border-none p-0"
                                        placeholder="Module Title..."
                                    />
                                </div>
                                <button
                                    onClick={() => deleteModule(activeModule)}
                                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                >
                                    <TrashIcon className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="space-y-8">
                                {currentModule?.type === 'video' && (
                                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                                        <div className="flex items-center justify-between mb-4">
                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Video Source (YouTube URL or Local Path)</label>
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={generateAIVideo}
                                                    disabled={isAILoading === 'video' || !hasGeminiApiKey}
                                                    className="text-xs font-bold text-primary flex items-center space-x-2 bg-primary/5 px-3 py-1.5 rounded-full hover:bg-primary/10 transition-all disabled:opacity-50"
                                                    title={hasGeminiApiKey ? 'Generate AI video' : 'Requires a valid Gemini API key'}
                                                >
                                                    {isAILoading === 'video' ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <SparklesIcon className="w-4 h-4" />}
                                                    <span>AI Video</span>
                                                </button>
                                                <button
                                                    onClick={async () => {
                                                        if (!currentModule.title && !currentModule.content) {
                                                            showToast('Add a module title or content before generating interaction suggestions.', 'error');
                                                            return;
                                                        }

                                                        setIsAILoading('video_analysis');
                                                        try {
                                                            const suggestions = await generateVideoInteractionSuggestions(
                                                                currentModule.title || course.title,
                                                                currentModule.content || currentModule.title || ''
                                                            );

                                                            const overlays = suggestions.map((suggestion, index) => ({
                                                                id: `overlay-${Date.now()}-${index}`,
                                                                ...suggestion,
                                                            }));

                                                            updateModule(activeModule, {
                                                                overlays: [...(currentModule.overlays || []), ...overlays].sort((a, b) => a.timestamp - b.timestamp)
                                                            });

                                                            showToast(`AI suggested ${overlays.length} interaction points.`);
                                                        } catch (err) {
                                                            console.error(err);
                                                            showToast(err instanceof Error ? err.message : 'Failed to generate interaction suggestions.', 'error');
                                                        } finally {
                                                            setIsAILoading(null);
                                                        }
                                                    }}
                                                    disabled={isAILoading === 'video_analysis' || !hasGeminiApiKey}
                                                    className="text-xs font-bold text-[#A68500] flex items-center space-x-2 bg-[#D0A700]/10 px-3 py-1.5 rounded-full hover:bg-[#D0A700]/20 transition-all disabled:opacity-50"
                                                    title={hasGeminiApiKey ? 'Generate interaction suggestions' : 'Requires a valid Gemini API key'}
                                                >
                                                    {isAILoading === 'video_analysis' ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <LightBulbIcon className="w-4 h-4" />}
                                                    <span>AI Interaction Suggestions</span>
                                                </button>
                                            </div>
                                        </div>
                                        {!hasGeminiApiKey && (
                                            <p className="mb-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                                                AI video generation requires a valid <code>GEMINI_API_KEY</code> or <code>VITE_GEMINI_API_KEY</code>. Manual video URLs and uploads still work.
                                            </p>
                                        )}
                                        <div className="space-y-3">
                                            <div className="flex space-x-3">
                                                <input
                                                    type="text"
                                                    value={currentModule?.videoUrl || ''}
                                                    onChange={(e) => updateModule(activeModule, { videoUrl: e.target.value })}
                                                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl bg-white text-sm"
                                                    placeholder="Paste YouTube or video URL..."
                                                />
                                                <button
                                                    onClick={() => videoInputRef.current?.click()}
                                                    disabled={activeModule + '_video' in uploadProgress}
                                                    className="flex items-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all disabled:opacity-50 whitespace-nowrap"
                                                >
                                                    <CloudArrowUpIcon className="w-4 h-4" />
                                                    <span>Upload File</span>
                                                </button>
                                            </div>
                                            {/* Upload progress */}
                                            {activeModule + '_video' in uploadProgress && (
                                                <div className="space-y-1">
                                                    <div className="flex justify-between text-xs font-bold text-blue-600">
                                                        <span>Uploading video...</span>
                                                        <span>{Math.round(uploadProgress[activeModule + '_video'])}%</span>
                                                    </div>
                                                    <div className="w-full h-2 bg-blue-100 rounded-full overflow-hidden">
                                                        <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${uploadProgress[activeModule + '_video']}%` }} />
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {videoGenStatus[activeModule] && videoGenStatus[activeModule] !== 'Complete' && !videoGenStatus[activeModule].startsWith('Failed') && (
                                            <div className="mt-4 p-4 bg-primary/10 rounded-xl flex items-center space-x-3 text-primary border border-primary/20">
                                                <ArrowPathIcon className="w-5 h-5 animate-spin" />
                                                <p className="text-sm font-bold">{videoGenStatus[activeModule]}</p>
                                            </div>
                                        )}
                                        {videoGenStatus[activeModule] && videoGenStatus[activeModule].startsWith('Failed') && (
                                            <div className="mt-4 p-4 bg-red-50 rounded-xl text-red-600 border border-red-200">
                                                <p className="text-sm font-bold">{videoGenStatus[activeModule]}</p>
                                            </div>
                                        )}

                                        {currentModule.videoUrl && (
                                            <div className="space-y-6 animate-fade-in">
                                                <div className="aspect-video rounded-3xl bg-black overflow-hidden shadow-2xl flex items-center justify-center text-white/20 relative">
                                                    <video ref={videoRef} className="w-full h-full object-cover" controls src={currentModule.videoUrl}></video>
                                                    <div className="absolute top-4 right-4">
                                                        <button
                                                            onClick={() => addVideoOverlay('quiz')}
                                                            className="bg-primary text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center space-x-2 hover:scale-105 transition-all"
                                                        >
                                                            <SparklesIcon className="w-3 h-3" />
                                                            <span>Capture Timestamp</span>
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Overlays List */}
                                                <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100">
                                                    <div className="flex items-center justify-between mb-4">
                                                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center space-x-2">
                                                            <PlayCircleIcon className="w-4 h-4 text-primary" />
                                                            <span>Interactive Overlays</span>
                                                        </h4>
                                                        <span className="text-[10px] font-bold text-primary/60">Pins will trigger a pause in student view</span>
                                                    </div>

                                                    <div className="space-y-3">
                                                        {(currentModule.overlays || []).length === 0 ? (
                                                            <p className="text-xs text-center py-8 text-gray-400 font-medium italic border-2 border-dashed border-gray-200 rounded-3xl">No interactions added. Scrub to a moment and capture!</p>
                                                        ) : (
                                                            currentModule.overlays?.map((overlay, idx) => (
                                                                <div key={overlay.id} className="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:border-primary transition-all">
                                                                    <div className="flex items-center space-x-4 text-xs font-black">
                                                                        <span className="bg-primary/10 text-primary px-3 py-1.5 rounded-full min-w-[70px] text-center">
                                                                            {Math.floor(overlay.timestamp / 60)}:{(overlay.timestamp % 60).toString().padStart(2, '0')}
                                                                        </span>
                                                                        <span className="text-gray-900 uppercase tracking-widest">
                                                                            {overlay.type === 'quiz' ? 'Interactive Quiz' : 'Info Prompt'}
                                                                        </span>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => removeVideoOverlay(overlay.id)}
                                                                        className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                                                    >
                                                                        <TrashIcon className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {(currentModule?.type === 'text' || currentModule?.type === 'interactive') && (
                                    <>
                                        <div>
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center space-x-6">
                                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Module Content</label>
                                                    <div className="flex bg-gray-100 p-1 rounded-xl">
                                                        <button
                                                            onClick={() => setContentTab('edit')}
                                                            className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all ${contentTab === 'edit' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}
                                                        >
                                                            EDIT
                                                        </button>
                                                        <button
                                                            onClick={() => setContentTab('preview')}
                                                            className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all ${contentTab === 'preview' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}
                                                        >
                                                            PREVIEW
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    {contentTab === 'edit' && (
                                                        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-2 py-1 mr-4 space-x-1">
                                                            <button onClick={() => insertTextAtCursor('**', '**')} className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg text-xs font-bold w-8" title="Bold">B</button>
                                                            <button onClick={() => insertTextAtCursor('*', '*')} className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg text-xs italic w-8" title="Italic">I</button>
                                                            <div className="w-px h-4 bg-gray-200 mx-1" />
                                                            <button onClick={() => insertTextAtCursor('# ')} className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg text-[10px] font-bold" title="H1">H1</button>
                                                            <button onClick={() => insertTextAtCursor('## ')} className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg text-[10px] font-bold" title="H2">H2</button>
                                                            <button onClick={() => insertTextAtCursor('- ')} className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg text-xs" title="List">-</button>
                                                        </div>
                                                    )}

                                                    <div className="relative" ref={aiToolsRef}>
                                                        <button
                                                            onClick={() => setIsAiToolsOpen((open) => !open)}
                                                            disabled={!hasGeminiApiKey}
                                                            className="text-xs font-bold text-primary flex items-center space-x-2 bg-primary/5 px-4 py-2 rounded-xl hover:bg-primary/10 transition-all border border-primary/20 disabled:opacity-50"
                                                            title={hasGeminiApiKey ? 'Open AI tools' : 'Requires a valid Gemini API key'}
                                                        >
                                                            <SparklesIcon className="w-4 h-4" />
                                                            <span>AI Tools</span>
                                                        </button>

                                                        {isAiToolsOpen && (
                                                            <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden z-50">
                                                                <button
                                                                    onClick={() => {
                                                                        setIsAiToolsOpen(false);
                                                                        generateAIModuleContent();
                                                                    }}
                                                                    disabled={!!isAILoading || !hasGeminiApiKey}
                                                                    className="w-full text-left px-4 py-3 text-sm font-medium hover:bg-primary/5 text-gray-700 hover:text-primary transition-colors flex items-center justify-between disabled:opacity-50"
                                                                >
                                                                    <span>Generate Module Content</span>
                                                                    {isAILoading === 'content' && <ArrowPathIcon className="w-4 h-4 animate-spin text-primary" />}
                                                                </button>
                                                                <div className="h-px bg-gray-100 w-full"></div>
                                                                <button
                                                                    onClick={() => {
                                                                        setIsAiToolsOpen(false);
                                                                        generateAIQuiz();
                                                                    }}
                                                                    disabled={!!isAILoading || !hasGeminiApiKey}
                                                                    className="w-full text-left px-4 py-3 text-sm font-medium hover:bg-green-50 text-gray-700 hover:text-green-700 transition-colors flex items-center justify-between disabled:opacity-50"
                                                                >
                                                                    <span>Generate Quiz Questions</span>
                                                                    {isAILoading === 'quiz' && <ArrowPathIcon className="w-4 h-4 animate-spin text-green-600" />}
                                                                </button>
                                                                <div className="h-px bg-gray-100 w-full"></div>
                                                                <button
                                                                    onClick={() => {
                                                                        setIsAiToolsOpen(false);
                                                                        generateAIFlashcards();
                                                                    }}
                                                                    disabled={!!isAILoading || !hasGeminiApiKey}
                                                                    className="w-full text-left px-4 py-3 text-sm font-medium hover:bg-cyan-50 text-gray-700 hover:text-cyan-700 transition-colors flex items-center justify-between disabled:opacity-50"
                                                                >
                                                                    <span>Generate Flashcards</span>
                                                                    {isAILoading === 'flashcards' && <ArrowPathIcon className="w-4 h-4 animate-spin text-cyan-600" />}
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {contentTab === 'edit' ? (
                                                <textarea
                                                    ref={contentTextareaRef}
                                                    value={currentModule?.content}
                                                    onChange={(e) => updateModule(activeModule!, { content: e.target.value })}
                                                    rows={12}
                                                    className="w-full px-6 py-4 border border-gray-200 rounded-2xl font-mono text-sm leading-relaxed focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                                    placeholder="Write your lesson content here..."
                                                />
                                            ) : (
                                                <div
                                                    className="w-full min-h-[300px] px-8 py-8 border border-gray-100 bg-slate-50 shadow-inner rounded-2xl prose prose-slate max-w-none"
                                                    dangerouslySetInnerHTML={{ __html: basicMarkdownToHtml(currentModule?.content || '') }}
                                                />
                                            )}

                                            {wordCount > 0 && (
                                                <div className="flex items-center justify-between mt-4 px-1">
                                                    <div className="flex items-center space-x-4">
                                                        <span className="text-xs text-gray-400 font-medium">{wordCount.toLocaleString()} words</span>
                                                        <span className="text-gray-200">|</span>
                                                        <span className="text-xs text-gray-400 font-medium">~{readingMins} min read</span>
                                                    </div>

                                                    <div className="flex items-center space-x-2 bg-gray-50 border border-gray-100 p-1.5 rounded-2xl">
                                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest px-2">Refine Tone:</span>
                                                        {['Executive', 'Professional', 'Simple', 'Inspiring'].map((tone) => (
                                                            <button
                                                                key={tone}
                                                                onClick={async () => {
                                                                    if (!currentModule.content) return;
                                                                    setIsAILoading('refine');
                                                                    try {
                                                                        const refined = await refineModuleContent(
                                                                            currentModule.content,
                                                                            tone as 'Executive' | 'Professional' | 'Simple' | 'Inspiring'
                                                                        );
                                                                        updateModule(activeModule!, { content: refined });
                                                                        showToast(`Content refined for ${tone} audience.`);
                                                                    } catch (err) {
                                                                        console.error(err);
                                                                        showToast(err instanceof Error ? err.message : `Failed to refine content for ${tone}.`, 'error');
                                                                    } finally {
                                                                        setIsAILoading(null);
                                                                    }
                                                                }}
                                                                disabled={!!isAILoading || !hasGeminiApiKey}
                                                                className="px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-[10px] font-black text-gray-600 hover:text-primary hover:border-primary transition-all disabled:opacity-50"
                                                                title={hasGeminiApiKey ? `Refine content for ${tone} audience` : 'Requires a valid Gemini API key'}
                                                            >
                                                                {tone}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Bongi Introduction Script</label>
                                            <textarea
                                                value={currentModule?.introScript}
                                                onChange={(e) => updateModule(activeModule!, { introScript: e.target.value })}
                                                rows={3}
                                                className="w-full px-6 py-4 border border-gray-200 rounded-2xl text-gray-600 bg-gray-50 focus:bg-white transition-all"
                                                placeholder="The script Bongi will speak when the module loads..."
                                            />
                                        </div>

                                        {/* Module Header Image */}
                                        <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                                            <div className="flex items-center justify-between mb-3">
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Module Header Image</label>
                                                    <p className="text-xs text-gray-400 mt-0.5">Shown as a banner at the top of this module</p>
                                                </div>
                                                <button
                                                    onClick={() => headerImgInputRef.current?.click()}
                                                    disabled={activeModule + '_header' in uploadProgress}
                                                    className="flex items-center space-x-2 px-3 py-2 bg-white border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:border-primary hover:text-primary transition-all disabled:opacity-50"
                                                >
                                                    <PhotoIcon className="w-4 h-4" />
                                                    <span>Upload Image</span>
                                                </button>
                                            </div>
                                            {activeModule + '_header' in uploadProgress && (
                                                <div className="mb-3 space-y-1">
                                                    <div className="flex justify-between text-xs font-bold text-primary">
                                                        <span>Uploading...</span>
                                                        <span>{Math.round(uploadProgress[activeModule + '_header'])}%</span>
                                                    </div>
                                                    <div className="w-full h-1.5 bg-primary/10 rounded-full overflow-hidden">
                                                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${uploadProgress[activeModule + '_header']}%` }} />
                                                    </div>
                                                </div>
                                            )}
                                            {currentModule?.headerImageUrl ? (
                                                <div className="relative">
                                                    <img src={currentModule.headerImageUrl} alt="Module header" className="w-full h-36 object-cover rounded-xl border border-gray-200" />
                                                    <button
                                                        onClick={() => updateModule(activeModule!, { headerImageUrl: '' })}
                                                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div
                                                    onClick={() => headerImgInputRef.current?.click()}
                                                    className="w-full h-24 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center cursor-pointer hover:border-primary transition-all group"
                                                >
                                                    <div className="text-center">
                                                        <PhotoIcon className="w-7 h-7 text-gray-300 group-hover:text-primary mx-auto mb-1 transition-colors" />
                                                        <p className="text-xs text-gray-400">Click to upload header image</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="pt-8 border-t border-gray-100">
                                            <div className="flex items-center justify-between mb-6">
                                                <div>
                                                    <h3 className="text-lg font-bold text-gray-900">Interactive Quiz</h3>
                                                    <p className="text-sm text-gray-500">Add questions to test student knowledge</p>
                                                </div>
                                                <div className="flex space-x-2">
                                                    <select
                                                        value={quizGenType}
                                                        onChange={(e) => setQuizGenType(e.target.value as any)}
                                                        className="px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
                                                    >
                                                        <option value="mcq">Multiple Choice</option>
                                                        <option value="true-false">True / False</option>
                                                        <option value="fill-blank">Fill in Blank</option>
                                                        <option value="scenario">Scenario-based</option>
                                                    </select>
                                                    <button
                                                        onClick={generateAIQuiz}
                                                        disabled={!!isAILoading || !hasGeminiApiKey}
                                                        title="AI Quiz Generator"
                                                        className="flex items-center space-x-2 bg-[#D0A700]/10 text-[#A68500] px-4 py-2 rounded-xl font-bold hover:bg-[#D0A700]/20 transition-all disabled:opacity-50"
                                                    >
                                                        {isAILoading === 'quiz' ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : <SparklesIcon className="w-5 h-5" />}
                                                        <span>Generate</span>
                                                    </button>
                                                </div>
                                            </div>

                                            {currentModule?.interactivePrompt?.questions && (
                                                <div className="space-y-4">
                                                    {currentModule.interactivePrompt.questions.map((q, i) => (
                                                        <div key={q.id} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                                                            <div className="flex justify-between items-start mb-2">
                                                                <span className="text-xs font-bold text-primary uppercase">Question {i + 1} ({q.type})</span>
                                                            </div>
                                                            {q.type === 'scenario' && q.scenario && (
                                                                <div className="mb-3 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-800 italic">
                                                                    {q.scenario}
                                                                </div>
                                                            )}
                                                            <p className="font-semibold text-gray-800 mb-3">{q.questionText}</p>

                                                            <div className="grid grid-cols-2 gap-2">
                                                                {(q.type === 'mcq' || q.type === 'scenario') && q.options && q.options.map((opt, oi) => (
                                                                    <div key={oi} className={`text-xs p-2 rounded-lg border ${opt === q.correctAnswer ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-gray-100 text-gray-500'}`}>
                                                                        {opt}
                                                                    </div>
                                                                ))}
                                                            </div>

                                                            {q.type === 'true-false' && (
                                                                <div className="flex space-x-2 mt-2">
                                                                    <span className={`px-3 py-1 rounded-md text-xs font-bold border ${q.correctAnswer === true ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-gray-200'}`}>True</span>
                                                                    <span className={`px-3 py-1 rounded-md text-xs font-bold border ${q.correctAnswer === false ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-gray-200'}`}>False</span>
                                                                </div>
                                                            )}

                                                            {q.type === 'fill-blank' && (
                                                                <div className="mt-2 text-sm">
                                                                    Answer: <span className="font-bold text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100">{q.correctAnswer as string}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}

                                {currentModule?.type === 'flashcards' && (
                                    <div className="p-6 bg-cyan-50/30 rounded-2xl border border-cyan-100">
                                        <div className="flex items-center justify-between mb-6">
                                            <div>
                                                <h3 className="text-lg font-bold text-cyan-900 flex items-center">
                                                    <Square3Stack3DIcon className="w-5 h-5 mr-2 text-cyan-600" />
                                                    AI Flashcards
                                                </h3>
                                                <p className="text-sm text-cyan-700">Generate intelligent Q&A pairs for active recall.</p>
                                            </div>
                                            <button
                                                onClick={generateAIFlashcards}
                                                disabled={!!isAILoading || !hasGeminiApiKey}
                                                className="flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-4 py-2 rounded-xl font-bold hover:shadow-lg hover:shadow-cyan-500/30 transition-all disabled:opacity-50"
                                                title={hasGeminiApiKey ? 'Generate flashcards' : 'Requires a valid Gemini API key'}
                                            >
                                                {isAILoading === 'flashcards' ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : <SparklesIcon className="w-5 h-5" />}
                                                <span>Generate Flashcards</span>
                                            </button>
                                        </div>

                                        {currentModule.flashcards && currentModule.flashcards.length > 0 ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {currentModule.flashcards.map((card, i) => (
                                                    <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-cyan-100 group">
                                                        <div className="mb-2 pb-2 border-b border-gray-50">
                                                            <span className="text-xs font-bold text-cyan-500 uppercase tracking-widest mb-1 block">Front</span>
                                                            <p className="font-semibold text-gray-800">{card.question}</p>
                                                        </div>
                                                        <div>
                                                            <span className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1 block">Back</span>
                                                            <p className="text-gray-600 text-sm">{card.answer}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-cyan-200">
                                                <Square3Stack3DIcon className="w-12 h-12 text-cyan-200 mx-auto mb-3" />
                                                <p className="text-cyan-600">No flashcards generated yet.</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {currentModule?.type === 'podcast' && (
                                    <div className="p-6 bg-purple-50/30 rounded-2xl border border-purple-100">
                                        <div className="flex items-center justify-between mb-6">
                                            <div>
                                                <h3 className="text-lg font-bold text-purple-900 flex items-center">
                                                    <MicrophoneIcon className="w-5 h-5 mr-2 text-purple-600" />
                                                    AI Studio Podcast
                                                </h3>
                                                <p className="text-sm text-purple-700">Generate conversational scripts for audio learning.</p>
                                            </div>
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={generateAIModulePodcast}
                                                    disabled={!!isAILoading || !hasGeminiApiKey}
                                                    className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white px-4 py-2 rounded-xl font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all disabled:opacity-50"
                                                    title={hasGeminiApiKey ? 'Generate podcast script' : 'Requires a valid Gemini API key'}
                                                >
                                                    {isAILoading === 'podcast' ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : <SparklesIcon className="w-5 h-5" />}
                                                    <span>Write Script</span>
                                                </button>
                                                <button
                                                    onClick={simulateAIAudio}
                                                    disabled={!!isAILoading || !currentModule.podcastScript}
                                                    className="flex items-center space-x-2 bg-white border border-purple-200 text-purple-700 px-4 py-2 rounded-xl font-bold hover:bg-purple-50 transition-all disabled:opacity-50"
                                                >
                                                    {isAILoading === 'audio' ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : <PlayCircleIcon className="w-5 h-5" />}
                                                    <span>Generate Sample Audio</span>
                                                </button>
                                            </div>
                                        </div>
                                        <p className="mb-4 text-xs text-purple-700 bg-purple-50 border border-purple-100 rounded-xl px-3 py-2">
                                            Script generation uses AI. Audio rendering is still a demo preview, not a real TTS export.
                                        </p>

                                        {currentModule.podcastAudioUrl && (
                                            <div className="mb-6 bg-white p-4 rounded-xl border border-purple-100 flex items-center space-x-4">
                                                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                                                    <MicrophoneIcon className="w-6 h-6 text-purple-600" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold text-purple-900 text-sm mb-1">Sample Podcast Audio</p>
                                                    <audio controls src={currentModule.podcastAudioUrl} className="w-full h-8" />
                                                </div>
                                            </div>
                                        )}

                                        <textarea
                                            value={currentModule.podcastScript || ''}
                                            onChange={(e) => updateModule(activeModule!, { podcastScript: e.target.value })}
                                            rows={15}
                                            className="w-full px-6 py-4 border border-purple-100 rounded-2xl bg-white font-serif text-gray-800 leading-relaxed focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                                            placeholder="The conversational podcast script will appear here..."
                                        />
                                    </div>
                                )}

                                {currentModule?.type === 'avatar' && (
                                    <div className="p-6 bg-pink-50/30 rounded-2xl border border-pink-100">
                                        <div className="flex items-center justify-between mb-6">
                                            <div>
                                                <h3 className="text-lg font-bold text-pink-900 flex items-center">
                                                    <UserCircleIcon className="w-5 h-5 mr-2 text-pink-600" />
                                                    Avatar Jada (Demo)
                                                </h3>
                                                <p className="text-sm text-pink-700">Create a demo presenter-led video preview from scripts.</p>
                                            </div>
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={generateAIAvatarScript}
                                                    disabled={!!isAILoading || !hasGeminiApiKey}
                                                    className="flex items-center space-x-2 bg-white border border-pink-200 text-pink-600 px-4 py-2 rounded-xl font-bold hover:bg-pink-50 transition-all disabled:opacity-50"
                                                    title={hasGeminiApiKey ? 'Generate avatar script' : 'Requires a valid Gemini API key'}
                                                >
                                                    {isAILoading === 'avatar-script' ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : <SparklesIcon className="w-5 h-5" />}
                                                    <span>AI Script</span>
                                                </button>
                                                <button
                                                    onClick={generateAIAvatarVideo}
                                                    disabled={!!videoGenStatus[activeModule] && videoGenStatus[activeModule] !== 'Complete' && !videoGenStatus[activeModule].startsWith('Failed')}
                                                    className="flex items-center space-x-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-xl font-bold hover:shadow-lg hover:shadow-pink-500/30 transition-all disabled:opacity-50"
                                                >
                                                    {videoGenStatus[activeModule] && videoGenStatus[activeModule] !== 'Complete' && !videoGenStatus[activeModule].startsWith('Failed') ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <PlayCircleIcon className="w-5 h-5" />}
                                                    <span>Render Demo Avatar</span>
                                                </button>
                                            </div>
                                        </div>
                                        <p className="mb-4 text-xs text-pink-700 bg-pink-50 border border-pink-100 rounded-xl px-3 py-2">
                                            Script generation uses AI. Avatar rendering remains a demo preview until a real avatar provider is integrated.
                                        </p>

                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-xs font-bold text-pink-500 uppercase tracking-widest mb-2">Jada's Script</label>
                                                <textarea
                                                    value={currentModule.avatarScript || ''}
                                                    onChange={(e) => updateModule(activeModule!, { avatarScript: e.target.value })}
                                                    rows={10}
                                                    className="w-full px-4 py-3 border border-pink-100 rounded-xl bg-white text-gray-800 leading-relaxed focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all"
                                                    placeholder="Write what you want Jada to say..."
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-pink-500 uppercase tracking-widest mb-2">Video Preview</label>

                                                {videoGenStatus[activeModule] && videoGenStatus[activeModule] !== 'Complete' && !videoGenStatus[activeModule].startsWith('Failed') && (
                                                    <div className="h-full min-h-[250px] p-6 bg-pink-100/50 rounded-xl flex flex-col items-center justify-center text-pink-600 border border-pink-200">
                                                        <ArrowPathIcon className="w-8 h-8 animate-spin mb-4" />
                                                        <p className="text-sm font-bold text-center">{videoGenStatus[activeModule]}</p>
                                                    </div>
                                                )}

                                                {videoGenStatus[activeModule] && videoGenStatus[activeModule].startsWith('Failed') && (
                                                    <div className="h-full min-h-[250px] p-6 bg-red-50 rounded-xl flex flex-col items-center justify-center text-red-600 border border-red-200">
                                                        <p className="text-sm font-bold text-center">{videoGenStatus[activeModule]}</p>
                                                    </div>
                                                )}

                                                {currentModule.avatarVideoUrl && (
                                                    <div className="aspect-video rounded-xl bg-black overflow-hidden shadow-inner flex items-center justify-center relative border-4 border-white shadow-xl">
                                                        <video className="w-full h-full object-cover" controls src={currentModule.avatarVideoUrl}></video>
                                                    </div>
                                                )}

                                                {!currentModule.avatarVideoUrl && (!videoGenStatus[activeModule] || videoGenStatus[activeModule] === 'Complete') && (
                                                    <div className="h-full min-h-[250px] p-6 bg-white rounded-xl flex flex-col items-center justify-center border border-dashed border-pink-200 text-pink-300">
                                                        <UserCircleIcon className="w-12 h-12 mb-2" />
                                                        <p className="text-sm">Video will appear here.</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </main>
            </div >
            {/* Course Preview Overlay */}
            {
                isPreviewOpen && (
                    <CoursePreviewOverlay
                        course={course}
                        activeModuleId={activeModule || ''}
                        hasUnsavedChanges={hasUnsavedChanges}
                        lastSavedAt={lastSavedAt}
                        onClose={() => setIsPreviewOpen(false)}
                    />
                )
            }
            {
                isBulkImportOpen && (
                    <BulkImporter
                        onClose={() => setIsBulkImportOpen(false)}
                        onImport={(newModules) => {
                            setCourse(prev => ({
                                ...prev,
                                modules: [...prev.modules, ...newModules]
                            }));
                            if (!activeModule && newModules[0]) {
                                setActiveModule(newModules[0].id);
                            }
                            setIsBulkImportOpen(false);
                            showToast(`Successfully imported ${newModules.length} modules!`);
                        }}
                    />
                )
            }
        </div >
    );
};

export default CourseEditor;

