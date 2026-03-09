import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { deleteCourse, saveCourse, getAllLearners } from '../../services/databaseService';
import { Course } from '../../types';
import {
    PlusIcon,
    PencilSquareIcon,
    TrashIcon,
    ArrowLeftOnRectangleIcon,
    PresentationChartLineIcon,
    UsersIcon,
    VideoCameraIcon,
    MagnifyingGlassIcon,
    EyeIcon,
    EyeSlashIcon,
    CheckCircleIcon,
    DocumentDuplicateIcon,
    ArrowsUpDownIcon,
} from '@heroicons/react/24/outline';
import dloLogo from '../../assets/dlo-logo-official.svg';

const FacilitatorDashboard: React.FC = () => {
    const { courses, isLoading: dataLoading, refreshData } = useData();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [deleteModal, setDeleteModal] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [togglingId, setTogglingId] = useState<string | null>(null);
    const [isStatsLoading, setIsStatsLoading] = useState(true);
    const [learnerCount, setLearnerCount] = useState(0);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    useEffect(() => {
        const fetchData = async () => {
            setIsStatsLoading(true);
            try {
                // courses are fetched by useData hook
                const learners = await getAllLearners();
                setLearnerCount(learners.length);
            } catch (err) {
                console.error("Error fetching initial dashboard data:", err);
                showToast('Failed to load dashboard data.', 'error');
            } finally {
                setIsStatsLoading(false);
            }
        };
        fetchData();
    }, []); // Run once on component mount

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleDelete = async () => {
        if (!deleteModal) return;
        setIsDeleting(true);
        try {
            await deleteCourse(deleteModal);
            await refreshData();
            // Re-fetch learner count after course deletion if it might affect learner data (unlikely, but good practice if there's a dependency)
            const learners = await getAllLearners();
            setLearnerCount(learners.length);
            showToast('Course deleted successfully.');
        } catch (err) {
            console.error(err);
            showToast('Failed to delete course.', 'error');
        } finally {
            setIsDeleting(false);
            setDeleteModal(null);
        }
    };

    const handleDuplicateCourse = async (course: Course) => {
        const clone: Course = {
            ...course,
            id: `course-${Date.now()}`,
            title: `${course.title} (Copy)`,
            isPublished: false,
            modules: course.modules.map(m => ({ ...m, id: `m-${Date.now()}-${Math.random().toString(36).slice(2)}` })),
        };
        try {
            await saveCourse(clone);
            await refreshData();
            showToast(`"${clone.title}" created as a draft.`);
        } catch {
            showToast('Failed to duplicate course.', 'error');
        }
    };

    const handleTogglePublish = async (course: Course) => {
        setTogglingId(course.id);
        try {
            await saveCourse({ ...course, isPublished: !course.isPublished });
            await refreshData();
            showToast(course.isPublished ? 'Course set to Draft.' : 'Course published! Students can now see it.');
        } catch (err) {
            console.error(err);
            showToast('Failed to update course status.', 'error');
        } finally {
            setTogglingId(null);
        }
    };

    const [sortBy, setSortBy] = useState<'newest' | 'alphabetical'>('newest');

    const filteredCourses = courses.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => {
        if (sortBy === 'alphabetical') {
            return a.title.localeCompare(b.title);
        }
        // Fallback to sorting by id or creation (simulated here as 'newest' by id)
        return b.id.localeCompare(a.id);
    });

    const publishedCount = courses.filter(c => c.isPublished).length;
    const draftCount = courses.length - publishedCount;
    const totalModules = courses.reduce((sum, c) => sum + (c.modules?.length || 0), 0);

    if (dataLoading || isStatsLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            {/* Toast */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 flex items-center space-x-3 px-5 py-4 rounded-2xl shadow-2xl animate-fade-up text-white font-bold text-sm transition-all ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-500'}`}>
                    <CheckCircleIcon className="w-5 h-5 flex-shrink-0" />
                    <span>{toast.message}</span>
                </div>
            )}

            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <img src={dloLogo} alt="DLO" className="h-12 w-auto cursor-pointer" onClick={() => navigate('/')} />
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">Facilitator Studio</h1>
                            <p className="text-xs text-gray-500 font-medium">Energy Academy Backend</p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-6">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-gray-900">{user?.name || 'Facilitator'}</p>
                            <p className="text-xs text-gray-500 uppercase tracking-tighter">Content Manager</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            title="Logout"
                        >
                            <ArrowLeftOnRectangleIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Stats / Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                        <div className="bg-primary/10 p-4 rounded-xl">
                            <PresentationChartLineIcon className="w-8 h-8 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Total Courses</p>
                            <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                        <div className="bg-green-100 p-4 rounded-xl">
                            <EyeIcon className="w-8 h-8 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Published</p>
                            <p className="text-2xl font-bold text-gray-900">{publishedCount}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                        <div className="bg-[#D0A700]/10 p-4 rounded-xl">
                            <EyeSlashIcon className="w-8 h-8 text-[#A68500]" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Drafts</p>
                            <p className="text-2xl font-bold text-gray-900">{draftCount}</p>
                        </div>
                    </div>

                    <div
                        onClick={() => navigate('/facilitator/analytics')}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4 cursor-pointer hover:border-primary/30 hover:shadow-md transition-all group"
                    >
                        <div className="bg-blue-50 p-4 rounded-xl group-hover:bg-blue-100 transition-colors">
                            <UsersIcon className="w-8 h-8 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mb-0.5">Learners</p>
                            <div className="flex items-center space-x-2">
                                <p className="text-2xl font-black text-gray-900">{learnerCount}</p>
                                <span className="text-[10px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-full uppercase tracking-tighter">View Insights</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* AI Intervention Section */}
                <div className="mb-10 animate-fade-up">
                    <div className="flex items-center space-x-2 mb-4">
                        <div className="bg-red-500 w-2 h-2 rounded-full animate-pulse" />
                        <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">AI Intervention Needed</h2>
                        <span className="bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded-full">Demo Feature</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { name: 'Thandi Khumalo', course: 'Solar ROI Masterclass', status: 'Low Quiz Score (40%)', action: 'Send Quiz Support' },
                            { name: 'Kabelo Mokoena', course: 'Project Management', status: 'Inactive for 5 days', action: 'Nudge to Continue' },
                            { name: 'Sarah Jacobs', course: 'DLO Leadership', status: 'Stuck on Module 2', action: 'Send Explanation' }
                        ].map((alert, idx) => (
                            <div key={idx} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-black text-gray-900 mb-0.5">{alert.name}</p>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mb-2">{alert.course}</p>
                                    <div className="flex items-center space-x-2">
                                        <span className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-bold">{alert.status}</span>
                                    </div>
                                </div>
                                <button className="p-2 bg-primary/5 text-primary rounded-xl hover:bg-primary hover:text-white transition-all">
                                    <PlusIcon className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Course List Header */}
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Managed Courses</h2>
                        <p className="text-gray-500">Edit content, upload videos, and manage curriculum</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Search */}
                        <div className="relative">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search courses..."
                                className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all bg-white"
                            />
                        </div>

                        <div className="relative group">
                            <button className="flex items-center space-x-2 bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-all">
                                <ArrowsUpDownIcon className="w-4 h-4 text-gray-400" />
                                <span className="font-medium whitespace-nowrap">Sort: {sortBy === 'newest' ? 'Newest' : 'A-Z'}</span>
                            </button>
                            {/* Sort Dropdown - invisible until hover */}
                            <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                <button
                                    onClick={() => setSortBy('newest')}
                                    className={`w-full text-left px-4 py-3 text-sm font-medium hover:bg-gray-50 transition-colors ${sortBy === 'newest' ? 'text-primary bg-primary/5' : 'text-gray-700'}`}
                                >
                                    Newest First
                                </button>
                                <button
                                    onClick={() => setSortBy('alphabetical')}
                                    className={`w-full text-left px-4 py-3 text-sm font-medium hover:bg-gray-50 transition-colors ${sortBy === 'alphabetical' ? 'text-primary bg-primary/5' : 'text-gray-700'}`}
                                >
                                    Alphabetical (A-Z)
                                </button>
                            </div>
                        </div>

                        <button
                            onClick={() => navigate('/facilitator/course-editor')}
                            className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold flex items-center space-x-2 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:scale-[1.02] whitespace-nowrap"
                        >
                            <PlusIcon className="w-5 h-5" />
                            <span>New Course</span>
                        </button>
                    </div>
                </div>

                {/* Course Cards */}
                <div className="space-y-4">
                    {filteredCourses.map(course => (
                        <div
                            key={course.id}
                            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-primary/30 transition-all group"
                        >
                            <div className="flex items-center space-x-5">
                                {/* Thumbnail */}
                                {typeof course.icon === 'string' && course.icon.startsWith('data:image') ? (
                                    <img
                                        src={course.icon}
                                        alt={course.title}
                                        className="w-20 h-20 rounded-xl object-cover border border-gray-100 flex-shrink-0"
                                    />
                                ) : course.videoThumbnail ? (
                                    <div className="w-28 h-18 rounded-xl bg-gray-100 overflow-hidden relative border border-gray-200 flex-shrink-0">
                                        <video className="w-full h-full object-cover opacity-80" muted>
                                            <source src={course.videoThumbnail} type="video/mp4" />
                                        </video>
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                                            <VideoCameraIcon className="w-8 h-8 text-white opacity-50" />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-16 h-16 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10 flex-shrink-0">
                                        <PresentationChartLineIcon className="w-8 h-8 text-primary/40" />
                                    </div>
                                )}

                                <div>
                                    <div className="flex items-center space-x-3 mb-1">
                                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors">{course.title}</h3>
                                        <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${course.isPublished ? 'bg-green-100 text-green-700' : 'bg-[#D0A700]/10 text-[#A68500]'}`}>
                                            {course.isPublished ? '● Live' : '○ Draft'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-1 max-w-md">{course.description}</p>
                                    <div className="flex items-center space-x-4 mt-2">
                                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-bold uppercase tracking-wider">
                                            {course.modules?.length || 0} Modules
                                        </span>
                                        <span className="text-xs text-primary font-bold">R{course.price}</span>

                                        {/* Mock Metric for visual improvement */}
                                        <div className="flex items-center space-x-1.5 bg-green-50 px-2 py-1 rounded-md border border-green-100 hidden sm:flex">
                                            <UsersIcon className="w-3.5 h-3.5 text-green-600" />
                                            <span className="text-[10px] font-bold text-green-700 uppercase tracking-widest">{Math.floor(Math.random() * 40 + 10)} Students</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center space-x-2 ml-auto flex-shrink-0">
                                {/* Publish Toggle */}
                                <button
                                    onClick={() => handleTogglePublish(course)}
                                    disabled={togglingId === course.id}
                                    title={course.isPublished ? 'Set to Draft' : 'Publish Course'}
                                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border ${course.isPublished
                                        ? 'text-green-700 bg-green-50 hover:bg-green-100 border-green-200'
                                        : 'text-[#A68500] bg-[#D0A700]/10 hover:bg-[#D0A700]/20 border-[#D0A700]/20'
                                        } disabled:opacity-50`}
                                >
                                    {togglingId === course.id ? (
                                        <div className="w-4 h-4 border-2 border-current rounded-full border-t-transparent animate-spin" />
                                    ) : course.isPublished ? (
                                        <EyeIcon className="w-4 h-4" />
                                    ) : (
                                        <EyeSlashIcon className="w-4 h-4" />
                                    )}
                                    <span>{course.isPublished ? 'Live' : 'Draft'}</span>
                                </button>

                                <button
                                    onClick={() => navigate(`/facilitator/course-editor/${course.id}`)}
                                    className="p-2.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                                    title="Edit Course"
                                >
                                    <PencilSquareIcon className="w-5 h-5" />
                                </button>

                                <button
                                    onClick={() => handleDuplicateCourse(course)}
                                    className="p-2.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all"
                                    title="Duplicate Course"
                                >
                                    <DocumentDuplicateIcon className="w-5 h-5" />
                                </button>

                                <button
                                    onClick={() => setDeleteModal(course.id)}
                                    className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                    title="Delete Course"
                                >
                                    <TrashIcon className="w-5 h-5" />
                                </button>

                                <button
                                    onClick={() => navigate(`/course/${course.id}`)}
                                    className="ml-1 text-sm font-bold text-primary hover:underline whitespace-nowrap"
                                >
                                    View as Student →
                                </button>
                            </div>
                        </div>
                    ))}

                    {filteredCourses.length === 0 && (
                        <div className="text-center py-20 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl">
                            <PresentationChartLineIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-900">
                                {searchQuery ? 'No matching courses' : 'No courses found'}
                            </h3>
                            <p className="text-gray-500 mb-8">
                                {searchQuery ? `Try a different search term.` : 'Start by creating your first facilitator-led course.'}
                            </p>
                            {!searchQuery && (
                                <button
                                    onClick={() => navigate('/facilitator/course-editor')}
                                    className="bg-primary text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/20"
                                >
                                    Get Started
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </main>

            {/* Delete Confirmation Modal */}
            {deleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-fade-up">
                        <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <TrashIcon className="w-7 h-7 text-red-500" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Delete Course?</h3>
                        <p className="text-gray-500 mb-6 text-center text-sm">This will permanently remove the course for all students. This action cannot be undone.</p>
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setDeleteModal(null)}
                                disabled={isDeleting}
                                className="flex-1 px-4 py-3 bg-gray-100 rounded-xl font-bold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="flex-1 px-4 py-3 bg-red-500 rounded-xl font-bold text-white hover:bg-red-600 shadow-lg shadow-red-200 disabled:opacity-50 flex items-center justify-center space-x-2"
                            >
                                {isDeleting ? <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" /> : null}
                                <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FacilitatorDashboard;
