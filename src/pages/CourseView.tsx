import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import {
    BookOpenIcon,
    CheckCircleIcon,
    LockClosedIcon,
    ArrowPathIcon,
    ChevronRightIcon,
    SparklesIcon,
    AcademicCapIcon,
    PlayIcon,
    DevicePhoneMobileIcon,
    TicketIcon,
    Squares2X2Icon,
    UserIcon,
    GlobeAltIcon,
    VideoCameraIcon,
    ChartBarIcon,
    BuildingOffice2Icon
} from '../components/icons';
import { CourseHeroSkeleton, Skeleton } from '../components/Skeleton';

const CourseView: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const { courses, userProgress, isLoading } = useData();
    const navigate = useNavigate();

    if (isLoading) {
        return (
            <div className="min-h-screen bg-white">
                <CourseHeroSkeleton />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="lg:w-2/3 space-y-8">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-96 w-full" />
                    </div>
                </div>
            </div>
        );
    }

    const course = courses.find((c) => c.id === courseId);

    if (!course) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
                <div className="text-2xl font-bold text-gray-800 mb-2">Course not found</div>
                <p className="text-gray-500 mb-6">The course you are looking for doesn't exist or has been removed.</p>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="px-6 py-2 bg-[#D0A700] text-white rounded-lg font-semibold hover:bg-[#A68500] transition-colors font-display"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const progress = userProgress[course.id] || { completedModules: new Set() };
    const completedCount = progress.completedModules.size;
    const totalModules = course.modules.length;
    const percentComplete = Math.round((completedCount / totalModules) * 100);
    const isCourseCompleted = percentComplete === 100;

    // Mock Data for Udemy Look
    const rating = 4.8;
    const ratingCount = "2,450";
    const studentCount = "12,840";
    const instructorName = "Bongi Zuma";
    const lastUpdated = "February 2026";
    const language = "English";
    const courseCover = course.videoThumbnail || (typeof course.icon === 'string' && /^(data:image|https?:\/\/)/.test(course.icon)
        ? course.icon
        : "https://www.dloskillsinitiative.com/wp-content/uploads/2025/02/0G9A0722-1-1024x683.jpg");

    return (
        <div className="min-h-screen bg-white pb-20">
            {/* Dark Hero Banner with Image Background */}
            <div className="relative text-white py-16 lg:py-24 overflow-hidden">
                {/* Background Image with Overlay */}
                <div className="absolute inset-0 z-0">
                    <img
                        src={courseCover}
                        alt=""
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="lg:w-2/3">
                        {/* Breadcrumbs */}
                        <div className="hidden sm:flex items-center space-x-2 text-sm font-bold text-primary mb-6">
                            <button onClick={() => navigate('/dashboard')} className="hover:text-primary/70 transition-colors uppercase tracking-widest text-[10px]">Courses</button>
                            <ChevronRightIcon className="h-4 w-4" />
                            <span className="uppercase tracking-widest text-[10px] opacity-60">{course.title}</span>
                        </div>

                        <h1 className="text-3xl lg:text-4xl font-bold mb-4 leading-tight">{course.title}</h1>
                        <p className="text-lg lg:text-xl text-gray-300 mb-6 max-w-3xl leading-relaxed">
                            {course.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-y-4 gap-x-6 text-sm mb-6">
                            <div className="flex items-center">
                                <span className="font-bold text-[#f3ca8c] mr-1">{rating}</span>
                                <div className="flex text-[#f3ca8c]">
                                    {[...Array(5)].map((_, i) => (
                                        <svg key={i} className={`h-4 w-4 ${i < 4 ? 'fill-current' : 'fill-none stroke-current'}`} viewBox="0 0 24 24">
                                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                        </svg>
                                    ))}
                                </div>
                                <span className="underline ml-2 text-primary">({ratingCount} ratings)</span>
                            </div>
                            <div>{studentCount} students</div>
                            <div className="flex items-center">
                                Created by <span className="underline ml-1 text-primary">{instructorName}</span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm">
                            <div className="flex items-center">
                                <SparklesIcon className="h-4 w-4 mr-1 text-[#f3ca8c]" />
                                Last updated {lastUpdated}
                            </div>
                            <div className="flex items-center">
                                <GlobeAltIcon className="h-4 w-4 mr-1" />
                                {language}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sticky Sidebar (Course Card) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-0 lg:-mt-64 z-10">
                <div className="lg:flex gap-12">
                    {/* Main Content Area */}
                    <div className="lg:w-2/3 pt-12">
                        {/* What You'll Learn */}
                        <div className="border border-gray-200 p-6 sm:p-8 rounded-lg mb-10 bg-white shadow-sm">
                            <h2 className="text-2xl font-bold mb-6 text-gray-900">What you'll learn</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                                {[
                                    "Master the core principles of the Just Energy Transition",
                                    "Understand South Africa's renewable energy landscape",
                                    "Identify key career paths in the green economy",
                                    "Analyze the stakeholders involved in energy projects",
                                    "Compare coal vs. renewable energy value chains",
                                    "Prepare for opportunities in the REIPPPP framework"
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-start">
                                        <CheckCircleIcon className="h-5 w-5 text-gray-600 mt-0.5 mr-3 flex-shrink-0" />
                                        <span className="text-sm text-gray-700">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Course Content */}
                        <div className="mb-12">
                            <h2 className="text-2xl font-bold mb-6 text-gray-900">Course content</h2>
                            <div className="flex justify-between items-center text-sm text-gray-600 mb-4 bg-gray-50 p-4 rounded-t-lg border border-gray-200 border-b-0">
                                <div>
                                    {totalModules} modules • {totalModules * 15} min total length
                                </div>
                                <button className="font-bold text-[#D0A700] hover:text-[#A68500] uppercase text-[10px] tracking-widest">Expand all sections</button>
                            </div>
                            <div className="border border-gray-200 rounded-b-lg overflow-hidden divide-y divide-gray-200">
                                {course.modules.map((module, index) => {
                                    const isCompleted = progress.completedModules.has(module.id);
                                    const isLocked = index > 0 && !progress.completedModules.has(course.modules[index - 1].id) && !isCompleted;
                                    const canAccess = !isLocked;

                                    return (
                                        <div
                                            key={module.id}
                                            onClick={() => canAccess && navigate(`/course/${course.id}/module/${module.id}`)}
                                            className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer group flex items-center justify-between ${canAccess ? '' : 'opacity-60 bg-gray-50 cursor-not-allowed'}`}
                                        >
                                            <div className="flex items-center min-w-0">
                                                <div className="flex-shrink-0 mr-4">
                                                    {module.type === 'video' ? (
                                                        <PlayIcon className="h-4 w-4 text-gray-400 group-hover:text-gray-900 transition-colors" />
                                                    ) : (
                                                        <BookOpenIcon className="h-4 w-4 text-gray-400 group-hover:text-gray-900 transition-colors" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className={`text-sm sm:text-base font-medium truncate ${isCompleted ? 'text-[#D0A700]' : 'text-gray-900'}`}>
                                                        {index + 1}. {module.title}
                                                    </h3>
                                                    <div className="flex items-center text-xs text-gray-500 mt-1">
                                                        <span className="capitalize">{module.type}</span>
                                                        <span className="mx-1">•</span>
                                                        <span>15min</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center ml-4">
                                                {isCompleted ? (
                                                    <CheckCircleIcon className="h-5 w-5 text-green-500" />
                                                ) : isLocked ? (
                                                    <LockClosedIcon className="h-5 w-5 text-gray-300" />
                                                ) : (
                                                    <span className="text-xs font-bold text-[#D0A700] opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">Preview</span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Requirements */}
                        <div className="mb-12">
                            <h2 className="text-2xl font-bold mb-4 text-gray-900">Requirements</h2>
                            <ul className="list-disc pl-5 space-y-2 text-gray-700">
                                <li>No prior experience in the energy sector is required.</li>
                                <li>An interest in sustainability and Africa's development.</li>
                                <li>A basic understanding of social and economic issues.</li>
                            </ul>
                        </div>

                        {/* Description */}
                        <div className="mb-12">
                            <h2 className="text-2xl font-bold mb-4 text-gray-900">Description</h2>
                            <div className="text-gray-700 leading-relaxed space-y-4">
                                <p>
                                    This course provides a comprehensive introduction to the Just Energy Transition (JET), with a specific focus on the complex landscape of South Africa. As the world moves away from coal and towards cleaner energy sources, it is vital that this transition happens in a way that is fair for everyone.
                                </p>
                                <p>
                                    Throughout this journey, we'll explore the five pillars of a JET, delve into the challenges faced by local communities in coal-mining regions like Mpumalanga, and uncover the wealth of new opportunities being created in the renewable energy sector.
                                </p>
                            </div>
                        </div>

                        {/* Instructor */}
                        <div className="mb-12">
                            <h2 className="text-2xl font-bold mb-4 text-gray-900">Instructor</h2>
                            <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
                                <img
                                    src="https://ui-avatars.com/api/?name=Bongi+Zuma&background=c59931&color=fff&size=200"
                                    alt={instructorName}
                                    className="w-32 h-32 rounded-full border-4 border-[#f0e6cc] shadow-md"
                                />
                                <div>
                                    <h3 className="text-xl font-bold text-[#D0A700] underline decoration-2 underline-offset-4 mb-2 font-display">{instructorName}</h3>
                                    <p className="text-gray-600 font-medium mb-4">Senior Energy Transition Advisor, DLO Academy</p>
                                    <div className="flex flex-wrap gap-4 text-sm font-bold text-gray-800 mb-4">
                                        <div className="flex items-center">
                                            <svg className="h-4 w-4 mr-1 fill-current" viewBox="0 0 24 24">
                                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                            </svg>
                                            4.8 Instructor Rating
                                        </div>
                                        <div className="flex items-center">
                                            <TicketIcon className="h-4 w-4 mr-1 text-gray-600" />
                                            15,420 Reviews
                                        </div>
                                        <div className="flex items-center">
                                            <UserIcon className="h-4 w-4 mr-1 text-gray-600" />
                                            85,400 Students
                                        </div>
                                        <div className="flex items-center">
                                            <PlayIcon className="h-4 w-4 mr-1 text-gray-600" />
                                            12 Courses
                                        </div>
                                    </div>
                                    <p className="text-gray-700 leading-relaxed text-sm">
                                        Bongi Zuma is a leading voice in South Africa's renewable energy space. With over 15 years of experience in project development and community engagement, she focuses on ensuring the energy transition benefits marginalized communities and creates sustainable long-term jobs.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Sidebar Column */}
                    <div className="lg:w-1/3 lg:block">
                        <div className="bg-white border border-gray-200 shadow-2xl rounded-none lg:sticky lg:top-8 overflow-hidden transform transition-all duration-300">
                            {/* Course Preview Image */}
                            <div className="relative aspect-video group cursor-pointer border-b border-gray-100">
                                <img
                                    src={course.videoThumbnail || "https://www.dloskillsinitiative.com/wp-content/uploads/2025/02/0G9A0722-1-1024x683.jpg"}
                                    alt={course.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="bg-white/90 rounded-full p-4 group-hover:scale-110 transition-transform">
                                        <PlayIcon className="h-8 w-8 text-black fill-current" />
                                    </div>
                                </div>
                                <div className="absolute bottom-4 left-0 right-0 text-center font-bold text-white tracking-widest text-sm drop-shadow-md">
                                    PREVIEW THIS COURSE
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="flex items-baseline mb-6">
                                    <span className="text-3xl font-bold text-gray-900 mr-2">Free</span>
                                    <span className="text-gray-500 line-through text-lg font-medium">ZAR {course.price}</span>
                                    <span className="ml-auto text-sm font-medium text-gray-900 italic">100% off</span>
                                </div>

                                <div className="space-y-3 mb-8">
                                    <button
                                        onClick={() => navigate(`/course/${course.id}/module/${course.modules[0].id}`)}
                                        className="w-full bg-[#D0A700] hover:bg-[#A68500] text-white py-4 font-black uppercase tracking-[0.2em] rounded-none transition-all"
                                    >
                                        Start Learning Now
                                    </button>
                                    <button className="w-full border-2 border-gray-900 hover:bg-gray-50 text-gray-900 py-4 font-bold rounded-none transition-colors">
                                        Add to wishlist
                                    </button>
                                </div>

                                <div className="text-xs text-center text-gray-600 mb-8 font-medium italic">
                                    Risk-free: No credit card required to start
                                </div>

                                <div>
                                    <h4 className="text-base font-bold text-gray-900 mb-4 tracking-tight">This course includes:</h4>
                                    <ul className="space-y-4">
                                        <li className="flex items-center text-sm text-gray-700">
                                            <VideoCameraIcon className="h-5 w-5 mr-3 text-gray-600" />
                                            <span>2.5 hours on-demand video</span>
                                        </li>
                                        <li className="flex items-center text-sm text-gray-700">
                                            <BookOpenIcon className="h-5 w-5 mr-3 text-gray-600" />
                                            <span>12 downloadable articles</span>
                                        </li>
                                        <li className="flex items-center text-sm text-gray-700">
                                            <DevicePhoneMobileIcon className="h-5 w-5 mr-3 text-gray-600" />
                                            <span>Access on mobile and TV</span>
                                        </li>
                                        <li className="flex items-center text-sm text-gray-700">
                                            <AcademicCapIcon className="h-5 w-5 mr-3 text-gray-600" />
                                            <span>Certificate of completion</span>
                                        </li>
                                        <li className="flex items-center text-sm text-gray-700">
                                            <TicketIcon className="h-5 w-5 mr-3 text-gray-600" />
                                            <span>Lifetime access to updates</span>
                                        </li>
                                    </ul>
                                </div>

                                <div className="mt-8 pt-8 border-t border-gray-100 flex justify-between items-center font-bold text-gray-900">
                                    <button className="text-[10px] font-black uppercase tracking-widest underline decoration-2 decoration-[#D0A700] underline-offset-4 hover:text-[#D0A700] transition-colors">Share</button>
                                    <button className="text-[10px] font-black uppercase tracking-widest underline decoration-2 decoration-[#D0A700] underline-offset-4 hover:text-[#D0A700] transition-colors">Gift this course</button>
                                    <button className="text-[10px] font-black uppercase tracking-widest underline decoration-2 decoration-[#D0A700] underline-offset-4 hover:text-[#D0A700] transition-colors">Apply Coupon</button>
                                </div>
                            </div>
                        </div>

                        {/* Extra Sidebar Content for Businesses */}
                        <div className="mt-8 p-6 border border-gray-200 shadow-sm rounded-none">
                            <h4 className="text-lg font-bold text-gray-900 mb-2">Training 5 or more people?</h4>
                            <p className="text-sm text-gray-600 mb-4">Get your team access to DLO Academy's top courses anytime, anywhere.</p>
                            <button className="w-full border-2 border-gray-900 hover:bg-gray-50 text-gray-900 py-3 font-bold rounded-none transition-colors">
                                Try DLO for Business
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseView;
