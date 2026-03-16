import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    ArrowLeftIcon,
    UsersIcon,
    BookOpenIcon,
    ChartBarIcon,
    CheckCircleIcon,
    ArrowDownTrayIcon,
    MagnifyingGlassIcon,
    CursorArrowRaysIcon,
    ChevronRightIcon
} from '@heroicons/react/24/outline';
import { useData } from '../../context/DataContext';
import { getAllLearners, getAllProgress } from '../../services/databaseService';
import { User, UserProgress, Course } from '../../types';

interface LearnerStats {
    user: User;
    courseProgress: {
        courseId: string;
        courseTitle: string;
        completedCount: number;
        totalCount: number;
        percentage: number;
        isUnlocked: boolean;
    }[];
    overallCompletion: number;
}

interface AnalyticsLocationState {
    search?: string;
    courseId?: string;
    learnerId?: string;
}

const StudentAnalytics: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { courses } = useData();
    const [learners, setLearners] = useState<User[]>([]);
    const [allProgress, setAllProgress] = useState<Record<string, UserProgress>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'overview' | 'engagement'>('overview');
    const [selectedLearnerId, setSelectedLearnerId] = useState<string | null>(null);
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
    const locationState = (location.state || {}) as AnalyticsLocationState;

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [learnersData, progressData] = await Promise.all([
                    getAllLearners(),
                    getAllProgress()
                ]);
                setLearners(learnersData);
                setAllProgress(progressData);
            } catch (error) {
                console.error("Error fetching analytics data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (locationState.search) {
            setSearchQuery(locationState.search);
        }
        if (locationState.courseId) {
            setActiveTab('engagement');
            setSelectedCourseId(locationState.courseId);
        }
        if (locationState.learnerId) {
            setSelectedLearnerId(locationState.learnerId);
        }
    }, [locationState.search, locationState.courseId, locationState.learnerId]);

    // Calculate learner stats
    const learnerStats: LearnerStats[] = learners.map(learner => {
        const progress = allProgress[learner.id] || {};
        const courseProgress = courses.map(course => {
            const courseProgressState = progress[course.id];
            const completed = (progress[course.id]?.completedModules?.size || 0);
            const total = course.modules.length;
            return {
                courseId: course.id,
                courseTitle: course.title,
                completedCount: completed,
                totalCount: total,
                percentage: total > 0 ? (completed / total) * 100 : 0,
                isUnlocked: Boolean(courseProgressState?.isUnlocked),
            };
        }).filter(cp => cp.completedCount > 0 || cp.isUnlocked); // Include enrolled learners even before first completion

        const overallCompletion = courseProgress.length > 0
            ? courseProgress.reduce((acc, curr) => acc + curr.percentage, 0) / courseProgress.length
            : 0;

        return {
            user: learner,
            courseProgress,
            overallCompletion
        };
    });

    const filteredLearners = learnerStats.filter(stat =>
        stat.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        stat.user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Calculate global stats
    const totalLearners = learners.length;
    const activeLearnerCount = learnerStats.filter(s => s.courseProgress.length > 0).length;
    const avgOverallCompletion = learnerStats.length > 0
        ? learnerStats.reduce((acc, curr) => acc + curr.overallCompletion, 0) / learnerStats.length
        : 0;
    const selectedLearner = learnerStats.find(stat => stat.user.id === selectedLearnerId) || null;
    const selectedCourse = courses.find(course => course.id === selectedCourseId) || null;
    const selectedCourseHeatmap = selectedCourse ? learnerStats
        .map(stat => {
            const progress = stat.courseProgress.find(courseProgress => courseProgress.courseId === selectedCourse.id);
            return {
                learner: stat.user,
                progress,
            };
        })
        .filter(entry => entry.progress) : [];

    const downloadFile = (filename: string, mimeType: string, content: string) => {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const exportCsv = () => {
        const rows = [
            ['Learner Name', 'Email', 'Started Courses', 'Overall Progress'],
            ...filteredLearners.map(stat => [
                stat.user.name,
                stat.user.email,
                String(stat.courseProgress.length),
                `${Math.round(stat.overallCompletion)}%`,
            ]),
        ];

        const csv = rows
            .map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(','))
            .join('\n');

        downloadFile('student-analytics.csv', 'text/csv;charset=utf-8', csv);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                    <p className="text-gray-500 font-medium animate-pulse">Loading Academy Insights...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-40 backdrop-blur-md bg-white/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate('/facilitator/dashboard')}
                            className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-all"
                        >
                            <ArrowLeftIcon className="w-5 h-5" />
                        </button>
                        <div className="h-8 w-px bg-gray-200 mx-1" />
                        <div>
                            <h1 className="text-xl font-extrabold text-[#1E293B] tracking-tight">Student Analytics</h1>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Performance Insights</p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-3">
                        <button
                            onClick={exportCsv}
                            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
                        >
                            <ArrowDownTrayIcon className="w-4 h-4" />
                            <span>Export CSV</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Top Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50 flex items-center space-x-5">
                        <div className="bg-blue-50 p-4 rounded-2xl text-blue-600">
                            <UsersIcon className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Learners</p>
                            <h2 className="text-3xl font-black text-gray-900">{totalLearners}</h2>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50 flex items-center space-x-5">
                        <div className="bg-green-50 p-4 rounded-2xl text-green-600">
                            <CursorArrowRaysIcon className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Active Now</p>
                            <h2 className="text-3xl font-black text-gray-900">{activeLearnerCount}</h2>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50 flex items-center space-x-5">
                        <div className="bg-[#D0A700]/10 p-4 rounded-2xl text-[#A68500]">
                            <ChartBarIcon className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Avg. Completion</p>
                            <h2 className="text-3xl font-black text-gray-900">{Math.round(avgOverallCompletion)}%</h2>
                        </div>
                    </div>
                </div>

                {/* Tabs & Search */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div className="flex bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm w-fit">
                        <button
                            onClick={() => setActiveTab('overview')}
                            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'overview' ? 'bg-[#1E293B] text-white shadow-lg' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Learner Overview
                        </button>
                        <button
                            onClick={() => setActiveTab('engagement')}
                            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'engagement' ? 'bg-[#1E293B] text-white shadow-lg' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Course Engagement
                        </button>
                    </div>

                    <div className="relative flex-1 md:max-w-md">
                        <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none text-sm font-medium shadow-sm"
                        />
                    </div>
                </div>

                {activeTab === 'overview' ? (
                    <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden animate-fade-up">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/50">
                                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Learner</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Started Courses</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Overall Progress</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {filteredLearners.length > 0 ? filteredLearners.map((stat, idx) => (
                                        <tr key={stat.user.id} className="group hover:bg-gray-50/80 transition-all">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center space-x-4">
                                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/10 overflow-hidden shadow-inner">
                                                        {stat.user.profilePicture ? (
                                                            <img src={stat.user.profilePicture} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <span className="text-primary font-bold text-lg">{stat.user.name.charAt(0)}</span>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900 group-hover:text-primary transition-colors">{stat.user.name}</p>
                                                        <p className="text-xs text-gray-400 font-medium">{stat.user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-wrap gap-2">
                                                    {stat.courseProgress.length > 0 ? stat.courseProgress.map(cp => (
                                                        <span key={cp.courseId} className="px-3 py-1 bg-white border border-gray-100 rounded-full text-[10px] font-bold text-gray-600 shadow-sm">
                                                            {cp.courseTitle}: {cp.completedCount}/{cp.totalCount}
                                                        </span>
                                                    )) : (
                                                        <span className="text-xs text-gray-300 italic">No courses started</span>
                                                    )}
                                                </div>

                                                {/* Intervention Flag */}
                                                {stat.overallCompletion < 20 && stat.courseProgress.length > 0 && (
                                                    <div className="mt-2 flex items-center space-x-1 text-red-500 bg-red-50 px-2 py-1 rounded-md text-[10px] font-bold w-max border border-red-100">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                                                        <span className="uppercase tracking-widest">Needs Attention</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="w-full max-w-[200px]">
                                                    <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase mb-1.5">
                                                        <span>Progress</span>
                                                        <span>{Math.round(stat.overallCompletion)}%</span>
                                                    </div>
                                                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden shadow-inner">
                                                        <div
                                                            className="h-full bg-primary rounded-full transition-all duration-700"
                                                            style={{ width: `${stat.overallCompletion}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <button
                                                    onClick={() => setSelectedLearnerId(stat.user.id)}
                                                    className="inline-flex items-center space-x-2 px-3 py-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                                                    title="View learner detail"
                                                    aria-label={`View details for ${stat.user.name}`}
                                                >
                                                    <ChevronRightIcon className="w-5 h-5" />
                                                    <span className="hidden sm:inline text-xs font-bold">View</span>
                                                </button>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={4} className="px-8 py-20 text-center">
                                                <div className="flex flex-col items-center">
                                                    <MagnifyingGlassIcon className="w-12 h-12 text-gray-200 mb-4" />
                                                    <p className="text-gray-400 font-medium">No students found matching your search.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-up">
                        {courses.map(course => {
                            // Calculate metrics for this course
                            const studentsEnrolled = learnerStats.filter(s => s.courseProgress.some(cp => cp.courseId === course.id)).length;
                            const avgComp = learnerStats.length > 0
                                ? learnerStats.reduce((acc, curr) => acc + (curr.courseProgress.find(cp => cp.courseId === course.id)?.percentage || 0), 0) / Math.max(1, studentsEnrolled)
                                : 0;

                            return (
                                <div key={course.id} className="bg-white p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col h-full">
                                    <div className="flex items-start justify-between mb-8">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
                                                <BookOpenIcon className="w-7 h-7" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-black text-gray-900 leading-tight">{course.title}</h3>
                                                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">{course.modules.length} Modules</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-black text-gray-900">{studentsEnrolled}</p>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Learners</p>
                                        </div>
                                    </div>

                                    <div className="space-y-6 flex-1">
                                        <div>
                                            <div className="flex justify-between items-center mb-2">
                                                <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Enrollment Success</label>
                                                <span className="text-xs font-bold text-indigo-600">{Math.round(studentsEnrolled / Math.max(1, totalLearners) * 100)}%</span>
                                            </div>
                                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner flex">
                                                <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${(studentsEnrolled / Math.max(1, totalLearners) * 100)}%` }} />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex justify-between items-center mb-2">
                                                <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Average Completion</label>
                                                <span className="text-xs font-bold text-green-600">{Math.round(avgComp)}%</span>
                                            </div>
                                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner flex">
                                                <div className="h-full bg-green-500 transition-all duration-1000" style={{ width: `${avgComp}%` }} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
                                        <div className="flex items-center space-x-2 text-xs font-bold text-gray-400">
                                            <CheckCircleIcon className="w-4 h-4 text-green-500" />
                                            <span>Active Course</span>
                                        </div>
                                        <button
                                            onClick={() => setSelectedCourseId(course.id)}
                                            className="text-sm font-black text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-widest"
                                        >
                                            View Heatmap
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            {selectedLearner && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
                    <div className="w-full max-w-3xl rounded-[2rem] bg-white shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
                            <div>
                                <h2 className="text-xl font-black text-slate-900">{selectedLearner.user.name}</h2>
                                <p className="text-sm text-slate-500">{selectedLearner.user.email}</p>
                            </div>
                            <button
                                onClick={() => setSelectedLearnerId(null)}
                                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-sm font-bold hover:bg-slate-200 transition-colors"
                            >
                                Close
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-8 py-6 border-b border-slate-100 bg-slate-50">
                            <div className="rounded-2xl bg-white border border-slate-100 p-4">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Started Courses</p>
                                <p className="text-2xl font-black text-slate-900">{selectedLearner.courseProgress.length}</p>
                            </div>
                            <div className="rounded-2xl bg-white border border-slate-100 p-4">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Overall Progress</p>
                                <p className="text-2xl font-black text-slate-900">{Math.round(selectedLearner.overallCompletion)}%</p>
                            </div>
                            <div className="rounded-2xl bg-white border border-slate-100 p-4">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Status</p>
                                <p className="text-sm font-black text-slate-900">
                                    {selectedLearner.overallCompletion >= 70 ? 'On Track' : selectedLearner.overallCompletion > 0 ? 'Needs Attention' : 'Not Started'}
                                </p>
                            </div>
                        </div>

                        <div className="px-8 py-6 space-y-4 max-h-[50vh] overflow-y-auto">
                            {selectedLearner.courseProgress.length > 0 ? selectedLearner.courseProgress.map(progress => (
                                <div key={progress.courseId} className="rounded-2xl border border-slate-100 p-5">
                                    <div className="flex items-center justify-between gap-4 mb-3">
                                        <div>
                                            <h3 className="text-base font-black text-slate-900">{progress.courseTitle}</h3>
                                            <p className="text-xs text-slate-500 font-medium">{progress.completedCount} of {progress.totalCount} modules completed</p>
                                        </div>
                                        <span className="text-sm font-black text-primary">{Math.round(progress.percentage)}%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                        <div className="h-full rounded-full bg-primary" style={{ width: `${progress.percentage}%` }} />
                                    </div>
                                </div>
                            )) : (
                                <div className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-slate-400 font-medium">
                                    This learner has not started any courses yet.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {selectedCourse && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
                    <div className="w-full max-w-4xl rounded-[2rem] bg-white shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
                            <div>
                                <h2 className="text-xl font-black text-slate-900">{selectedCourse.title}</h2>
                                <p className="text-sm text-slate-500">Learner heatmap by completion band</p>
                            </div>
                            <button
                                onClick={() => setSelectedCourseId(null)}
                                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-sm font-bold hover:bg-slate-200 transition-colors"
                            >
                                Close
                            </button>
                        </div>

                        <div className="px-8 py-6 space-y-4 max-h-[60vh] overflow-y-auto">
                            {selectedCourseHeatmap.length > 0 ? selectedCourseHeatmap.map(({ learner, progress }) => {
                                const percentage = Math.round(progress!.percentage);
                                const bandClass = percentage >= 80
                                    ? 'bg-green-100 text-green-700'
                                    : percentage >= 40
                                        ? 'bg-amber-100 text-amber-700'
                                        : 'bg-red-100 text-red-700';

                                return (
                                    <div key={learner.id} className="rounded-2xl border border-slate-100 p-5">
                                        <div className="flex items-center justify-between gap-4 mb-3">
                                            <div>
                                                <h3 className="text-base font-black text-slate-900">{learner.name}</h3>
                                                <p className="text-xs text-slate-500">{learner.email}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${bandClass}`}>
                                                {percentage}%
                                            </span>
                                        </div>
                                        <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                                            <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${percentage}%` }} />
                                        </div>
                                        <p className="mt-2 text-xs text-slate-500 font-medium">
                                            {progress!.completedCount} of {progress!.totalCount} modules completed
                                        </p>
                                    </div>
                                );
                            }) : (
                                <div className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-slate-400 font-medium">
                                    No learners have started this course yet.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentAnalytics;
