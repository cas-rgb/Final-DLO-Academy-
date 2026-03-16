import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { LockClosedIcon } from '../components/icons';
import CheckoutModal from '../components/commerce/CheckoutModal';
import { Course } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const { courses, userProgress, isLoading, unlockCourse } = useData();
    const navigate = useNavigate();
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    if (isLoading) {
        return <LoadingSpinner message="Accessing Energy Intelligence..." />;
    }

    const handleCourseClick = (course: Course, isUnlocked: boolean) => {
        if (isUnlocked) {
            navigate(`/course/${course.id}`);
        } else {
            setSelectedCourse(course);
            setIsCheckoutOpen(true);
        }
    };

    const filteredCourses = courses;
    const getCourseCover = (course: Course) => {
        if (course.videoThumbnail) return course.videoThumbnail;
        if (typeof course.icon === 'string' && /^(data:image|https?:\/\/)/.test(course.icon)) {
            return course.icon;
        }
        return 'https://www.dloskillsinitiative.com/wp-content/uploads/2025/02/0G9A0722-1-1024x683.jpg';
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-text-main">Welcome back, <span className="text-gold-gradient">{user?.name.split(' ')[0]}</span>!</h1>
                <p className="mt-2 text-text-muted">Continue your journey in the Green Economy.</p>
            </div>

            <div className="bg-white rounded-2xl p-6 mb-8 border border-gray-100 shadow-sm">
                <h2 className="text-xl font-semibold text-text-main mb-4">Your Progress</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <div className="text-primary-dark font-display font-bold text-2xl">{filteredCourses.length}</div>
                        <div className="text-text-muted text-sm font-medium">Available Courses</div>
                    </div>
                    <div className="bg-green-50/50 p-4 rounded-xl border border-green-100">
                        <div className="text-green-700 font-display font-bold text-2xl">
                            {Object.values(userProgress).filter(p => p.completedModules.size > 0).length}
                        </div>
                        <div className="text-green-700/80 text-sm font-medium">Courses Started</div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <div className="text-secondary font-display font-bold text-2xl">
                            {Object.values(userProgress).reduce((acc, curr) => acc + curr.completedModules.size, 0)}
                        </div>
                        <div className="text-text-muted text-sm font-medium">Modules Completed</div>
                    </div>
                </div>
            </div>

            <h2 className="text-2xl font-bold text-text-main mb-6">Available Courses</h2>
            <div className="flex flex-col space-y-6">
                {filteredCourses.map((course) => {
                    const progress = userProgress[course.id] || { completedModules: new Set() };
                    const completedCount = progress.completedModules.size;
                    const totalModules = course.modules.length;
                    const percentComplete = Math.round((completedCount / totalModules) * 100);
                    const isUnlocked = progress.isUnlocked || completedCount > 0;

                    return (
                        <div
                            key={course.id}
                            onClick={() => handleCourseClick(course, isUnlocked)}
                            className="group bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col md:flex-row w-full"
                        >
                            <div className="md:w-1/3 aspect-video relative overflow-hidden">
                                <img
                                    src={getCourseCover(course)}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    alt={course.title}
                                />
                                {!isUnlocked && (
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <LockClosedIcon className="h-10 w-10 text-white" />
                                    </div>
                                )}
                            </div>

                            <div className="p-6 flex flex-col flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#D0A700] transition-colors">
                                        {course.title}
                                    </h3>
                                    {!isUnlocked && <span className="text-lg font-bold text-gray-900">ZAR {course.price}</span>}
                                </div>
                                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                    {course.description || 'Master the foundations of the Just Energy Transition and position yourself for the green economy.'}
                                </p>
                                <p className="text-xs text-gray-500 mb-4 font-medium uppercase tracking-wider">Instructor: Bongi Zuma</p>

                                <div className="flex items-center space-x-4 text-sm text-gray-500 mb-6">
                                    <div className="flex items-center">
                                        <span className="text-[#A68500] font-bold mr-1">4.8</span>
                                        <div className="flex text-[#D0A700]">
                                            {[...Array(5)].map((_, i) => (
                                                <svg key={i} className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                                </svg>
                                            ))}
                                        </div>
                                    </div>
                                    <span>(2,450 students)</span>
                                    <span>| {totalModules} Modules</span>
                                </div>

                                <div className="mt-auto">
                                    {isUnlocked ? (
                                        <div className="w-full max-w-xs">
                                            <div className="flex justify-between text-[10px] font-bold mb-1">
                                                <span className="text-gray-900">{percentComplete}% Complete</span>
                                            </div>
                                            <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                                                <div
                                                    className="bg-[#D0A700] h-full transition-all duration-500"
                                                    style={{ width: `${percentComplete}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    ) : (
                                        <button className="px-6 py-2 bg-[#D0A700] text-white rounded font-bold hover:bg-[#A68500] transition-colors uppercase tracking-widest text-xs">
                                            Unlock Now
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {selectedCourse && (
                <CheckoutModal
                    course={selectedCourse}
                    isOpen={isCheckoutOpen}
                    onClose={() => setIsCheckoutOpen(false)}
                    onUnlock={unlockCourse}
                />
            )}
        </div>
    );
};

export default Dashboard;
