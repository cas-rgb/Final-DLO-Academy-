import React, { useEffect, useState } from 'react';
import {
    SparklesIcon,
    GlobeAltIcon,
    ArrowRightStartOnRectangleIcon,
    BoltIcon,
    AcademicCapIcon,
    PlayIcon,
    UserGroupIcon,
    CheckBadgeIcon,
    LockClosedIcon,
    DevicePhoneMobileIcon,
    ChartBarIcon,
    BuildingOffice2Icon,
    SunIcon,
    CloudIcon,
    RectangleGroupIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    XMarkIcon
} from '../components/icons';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';

import TechDivider from '../components/TechDivider';
import DataTicker from '../components/DataTicker';
import SectionTechBackground from '../components/SectionTechBackground';
import TechCard from '../components/TechCard';
import LavaLampBackground from '../components/LavaLampBackground';
import DepthLayer from '../components/DepthLayer';

// Lazy load heavy components below the fold
const ImpactCalculator = React.lazy(() => import('../components/ImpactCalculator'));
const CurriculumMap = React.lazy(() => import('../components/CurriculumMap'));
const CommandCenterFooter = React.lazy(() => import('../components/CommandCenterFooter'));

import dloLogo from '../assets/dlo-logo-official.svg';
import welcomeVideo from '../assets/videos/welcome-to-dlo.mp4';
import animatedLogoVideo from '../assets/animated-logo-footer.mp4';
import certificateImg from '../assets/images/certificate-image.jpg';
import jetFlagshipBg from '../assets/images/jet-flagship-bg.jpg';
import jetFlagshipBg2 from '../assets/images/jet-flagship-bg-2.jpg';
import classroomSession from '/assets/images/classroom-session.jpg';
import heroBg from '/assets/images/hero-bg.jpg';
import solarFarm from '../assets/images/solar-farm.jpg';
import windFarm from '../assets/images/wind-farm.jpg';

// Import client logos
import eskomNew from '../assets/logos/eskom-new.jpg';
import sasolNew from '../assets/logos/sasol-new.png';
import absaNew from '../assets/logos/absa-new.jpg';
import dbsaLogo from '../assets/logos/dbsa.svg';
import saicaLogo from '../assets/logos/saica.svg';
import ewsetaLogo from '../assets/logos/ewseta.jpg';

const INTRO_CAPTION = "Welcome to DLO Academy, an online learning platform for sustainable energy.";

// --- Sub-components used in LandingPage ---

const TechList: React.FC<{ title: string; items: string[] }> = ({ title, items }) => (
    <div className="space-y-4">
        <h4 className="text-xl font-bold text-white mb-4">{title}</h4>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item, idx) => (
                <li key={idx} className="flex items-center space-x-3 text-white/80 group">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary group-hover:scale-150 transition-transform"></div>
                    <span className="text-sm md:text-base font-medium">{item}</span>
                </li>
            ))}
        </ul>
    </div>
);

const LandingPage: React.FC<{ onNavigateToLogin: () => void }> = ({ onNavigateToLogin }) => {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [activeTechTab, setActiveTechTab] = useState<'strategic' | 'technical'>('strategic');
    const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
    const [ambientAudio] = useState(new Audio('/audio/ambient_tech.mp3'));
    const [scrollProgress, setScrollProgress] = useState(0);
    const [currentCourseIndex, setCurrentCourseIndex] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const learningPaths = [
        { title: 'Solar Energy Fundamentals', icon: SunIcon, id: 'solar' },
        { title: 'Wind Energy & Grid Integration', icon: CloudIcon, id: 'wind' },
        { title: 'Energy Storage & Systems', icon: BoltIcon, id: 'storage' },
        { title: 'RE for Entrepreneurs', icon: UserGroupIcon, id: 'entrepreneur' },
        { title: 'Sustainable Energy Intro', icon: GlobeAltIcon, id: 'sustainable' }
    ];

    const allCourses = [
        {
            title: 'Solar Energy Fundamentals',
            category: 'Technical',
            desc: 'A practical introduction to solar energy systems, applications, and career pathways.',
            meta: ['Online', 'Self-paced', 'Certificate'],
            icon: SunIcon,
            image: solarFarm
        },
        {
            title: 'Wind Power Generation',
            category: 'Engineering',
            desc: 'Deep dive into wind turbine technology, site assessment, and grid connection.',
            meta: ['Online', '12 Weeks', 'Industry Project'],
            icon: CloudIcon,
            image: windFarm
        },
        {
            title: 'Just Energy Transition (JET)',
            category: 'Strategic',
            desc: 'Learn the critical pillars of South Africa\'s transition to a low-carbon, resilient economy.',
            meta: ['JET Flagship', 'High Impact'],
            icon: BoltIcon,
            image: heroBg
        },
        {
            title: 'Energy Storage & Systems',
            category: 'Technical',
            desc: 'Master the technologies behind batteries, storage systems, and grid stability.',
            meta: ['Technical', '6 Weeks', 'Hands-on'],
            icon: BoltIcon,
            image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=800'
        },
        {
            title: 'RE for Entrepreneurs',
            category: 'Business',
            desc: 'A business-focused guide to starting and scaling renewable energy ventures in Africa.',
            meta: ['Strategic', 'Mentorship'],
            icon: UserGroupIcon,
            image: jetFlagshipBg2
        }
    ];

    const nextCourse = () => {
        setCurrentCourseIndex((prev) => (prev + 1) % allCourses.length);
    };

    const prevCourse = () => {
        setCurrentCourseIndex((prev) => (prev - 1 + allCourses.length) % allCourses.length);
    };

    useEffect(() => {
        ambientAudio.loop = true;
        if (isAmbientPlaying) {
            ambientAudio.play().catch(e => console.error("Ambient audio failed", e));
        } else {
            ambientAudio.pause();
        }
        return () => ambientAudio.pause();
    }, [isAmbientPlaying]);

    const { scrollY } = useScroll();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
            const current = window.scrollY;
            const total = document.body.scrollHeight - window.innerHeight;
            setScrollProgress(Math.round((current / total) * 100));
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Parallax and Opacity transforms
    const contentOpacity = useTransform(scrollY, [0, 300], [1, 1]); // Keep visible
    const contentTranslateY = useTransform(scrollY, [0, 500], [0, 0]);

    const [introStarted, setIntroStarted] = useState(false);
    const [introStage, setIntroStage] = useState<'message' | 'video'>('message');
    const [currentCaption, setCurrentCaption] = useState("");
    const [showStartPrompt, setShowStartPrompt] = useState(true);

    useEffect(() => {
        // Clear session on fresh load to always show intro for user
        sessionStorage.removeItem('dlo_intro_completed');
        setShowStartPrompt(true);
    }, []);

    const handleStartIntro = () => {
        setShowStartPrompt(false);
        setIntroStage('message');

        const audio = new Audio('/audio/thandi_intro.mp3');

        const captions = [
            { time: 0, text: "Welcome to DLO Academy," },
            { time: 2, text: "An online learning platform" },
            { time: 4, text: "For sustainable energy." }
        ];

        // Safety fallback timer (12 seconds) in case audio fails to play or end
        const safetyTimer = setTimeout(() => {
            finishIntro();
        }, 12000);

        const finishIntro = () => {
            clearTimeout(safetyTimer);
            setIntroStage('video');
            setIntroStarted(true);
            sessionStorage.setItem('dlo_intro_completed', 'true');
            audio.pause();
        };

        audio.ontimeupdate = () => {
            const currentTime = audio.currentTime;
            const activeCaption = [...captions].reverse().find(c => currentTime >= c.time);
            if (activeCaption) {
                setCurrentCaption(activeCaption.text);
            }
        };

        audio.play().catch(e => {
            console.error("Audio playback failed", e);
            // If audio fails immediately, use captions with a simple interval
            let step = 0;
            const captionInterval = setInterval(() => {
                if (step < captions.length) {
                    setCurrentCaption(captions[step].text);
                    step++;
                } else {
                    clearInterval(captionInterval);
                    finishIntro();
                }
            }, 2500);
        });

        audio.onended = () => {
            setTimeout(finishIntro, 1000);
        };
    };

    // Auto-scroll logic after video stage (30 seconds)
    useEffect(() => {
        if (introStage === 'video' && !sessionStorage.getItem('dlo_intro_completed')) {
            const scrollTimer = setTimeout(() => {
                const contentSection = document.getElementById('main-content');
                if (contentSection) {
                    contentSection.scrollIntoView({ behavior: 'smooth' });
                    sessionStorage.setItem('dlo_intro_completed', 'true');
                }
            }, 30000);

            return () => clearTimeout(scrollTimer);
        }
    }, [introStage]);

    return (
        <div className="font-sans text-text-main overflow-x-hidden bg-slate-50 relative min-h-screen">
            {/* Scroll HUD */}
            <div className="fixed right-6 top-1/2 -translate-y-1/2 z-[100] hidden lg:flex flex-col items-center space-y-4">
                <div className="text-[10px] font-black text-primary rotate-90 mb-4 tracking-widest">SYNC_STATUS</div>
                <div className="w-0.5 h-32 bg-gray-200 relative overflow-hidden rounded-full">
                    <motion.div
                        className="absolute top-0 left-0 w-full bg-primary"
                        style={{ height: `${scrollProgress}%` }}
                    />
                </div>
                <div className="text-[10px] font-black text-gray-400 rotate-90 mt-4 tracking-widest">{scrollProgress}%</div>
            </div>

            {/* Ambient Background Blobs */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-white">
                <div className="absolute top-[-5%] right-[-5%] w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] opacity-40"></div>
                <div className="absolute bottom-[-5%] left-[-5%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] opacity-30"></div>
            </div>

            {/* Minimal High-Authority Header */}
            <header className={`fixed top-0 left-0 w-full z-[100] transition-all duration-500 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm py-0' : 'bg-transparent py-0'}`}>
                <div className="max-w-7xl mx-auto px-6 relative flex items-center justify-center">
                    <div className="flex items-center">
                        <img
                            src={dloLogo}
                            alt="DLO Academy"
                            className={`${scrolled ? 'h-20 md:h-24' : 'h-32 md:h-48'} w-auto transition-all duration-500`}
                        />
                    </div>

                    <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center space-x-4">
                        <div className="hidden md:flex items-center space-x-6 mr-6">
                            <button
                                onClick={() => navigate('/login')}
                                className={`text-[10px] font-black uppercase tracking-widest transition-all duration-300 hover:text-primary ${scrolled ? 'text-black' : 'text-white'}`}
                            >
                                Student Login
                            </button>
                            <div className={`w-1 h-1 rounded-full ${scrolled ? 'bg-black/20' : 'bg-white/20'}`}></div>
                            <button
                                onClick={() => navigate('/facilitator/portal')}
                                className={`text-[10px] font-black uppercase tracking-widest transition-all duration-300 hover:text-primary ${scrolled ? 'text-black' : 'text-white'}`}
                            >
                                Facilitator
                            </button>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowMenu(true)}
                            className={`flex items-center space-x-3 px-6 py-2.5 rounded-full border transition-all duration-300 ${scrolled
                                ? 'bg-black text-white border-black hover:bg-gray-800'
                                : 'bg-white text-black border-white hover:bg-gray-100'
                                }`}
                        >
                            <span className="text-[10px] font-black uppercase tracking-widest font-display">MENU</span>
                            <div className="flex flex-col space-y-1">
                                <div className={`w-4 h-0.5 ${scrolled ? 'bg-white' : 'bg-black'}`}></div>
                                <div className={`w-3 h-0.5 ${scrolled ? 'bg-white' : 'bg-black'}`}></div>
                                <div className={`w-4 h-0.5 ${scrolled ? 'bg-white' : 'bg-black'}`}></div>
                            </div>
                        </motion.button>
                    </div>
                </div>
            </header>


            {/* Cinematic Intro State */}
            <AnimatePresence>
                {!introStarted && (
                    <motion.div
                        key="intro-overlay"
                        initial={{ opacity: 1 }}
                        exit={{
                            opacity: 0,
                            transition: { duration: 1.5, ease: [0.43, 0.13, 0.23, 0.96] }
                        }}
                        className="fixed inset-0 z-[200] bg-slate-50 flex items-center justify-center px-10"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 0.5 }}
                            className="text-center w-full max-w-5xl"
                        >
                            <motion.img
                                src={dloLogo}
                                alt="DLO"
                                className="h-48 md:h-72 w-auto mx-auto mb-16"
                                initial={{ scale: 0.9 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 2, ease: "easeOut" }}
                            />

                            {showStartPrompt ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex flex-col items-center"
                                >
                                    <button
                                        onClick={handleStartIntro}
                                        className="px-12 py-5 rounded-full bg-black text-white font-black uppercase tracking-widest text-sm hover:bg-primary transition-all flex items-center space-x-3 shadow-2xl"
                                    >
                                        <span className="font-display">Start Experience</span>
                                        <PlayIcon className="w-5 h-5 text-primary" />
                                    </button>
                                    <p className="mt-6 text-gray-400 font-bold uppercase tracking-widest text-[10px]">Ensure volume is on for audio intro</p>
                                </motion.div>
                            ) : (
                                <motion.h3
                                    key={currentCaption}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-3xl md:text-5xl font-black text-black leading-tight max-w-4xl mx-auto font-display"
                                >
                                    {currentCaption}
                                </motion.h3>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content Reveal */}
            <motion.div
                id="main-content"
                style={{ opacity: contentOpacity, y: contentTranslateY }}
                className="relative z-30"
            >
                {/* Header Section (Hero) */}
                <section className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-gray-900">
                    <div className="absolute inset-0 z-0">
                        <img
                            src="https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&q=80&w=2000"
                            className="w-full h-full object-cover opacity-80"
                            style={{ objectPosition: 'bottom' }}
                            alt="Solar Panels"
                        />
                        <div className="absolute inset-0 bg-futuristic-grid-subtle opacity-20"></div>
                        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/40"></div>
                    </div>

                    <div className="relative z-10 max-w-4xl mx-auto px-12">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center mt-10 md:mt-16"
                        >
                            <h1 className="text-4xl md:text-7xl font-black text-white mb-10 leading-tight tracking-tighter font-display drop-shadow-2xl text-center">
                                <span className="block mb-2">Renewable Energy</span>
                                <span className="text-luminous-authority text-2xl md:text-4xl block mt-4 opacity-90 uppercase tracking-[0.2em]">AI-Enhanced Online Academy</span>
                            </h1>

                            <div className="flex flex-col md:flex-row items-center justify-center space-y-6 md:space-y-0 md:space-x-10">
                                <button
                                    onClick={() => navigate('/login')}
                                    className="px-12 py-5 rounded-2xl bg-black text-white font-black uppercase tracking-widest text-sm hover:bg-primary hover:scale-105 transition-all shadow-xl"
                                >
                                    <span className="font-display">Launch Career</span>
                                </button>

                                <button
                                    onClick={() => setShowVideoModal(true)}
                                    className="px-12 py-5 rounded-2xl bg-white border-2 border-primary text-black font-black uppercase tracking-widest text-sm hover:bg-primary hover:text-white hover:scale-105 transition-all shadow-xl flex items-center space-x-3"
                                >
                                    <PlayIcon className="w-5 h-5 flex-shrink-0" />
                                    <span className="font-display">Watch DLO Short film</span>
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Built on Experience Section (Institutional Frame) */}
                <section id="vision-section" className="relative min-h-screen pt-48 pb-24 bg-white flex flex-col items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-dot-pattern opacity-40 pointer-events-none"></div>
                    <div className="max-w-7xl mx-auto px-12 text-center relative z-10">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="space-y-6"
                        >
                            <h2 className="text-4xl md:text-5xl font-black text-black leading-tight font-display">
                                Built on Experience. <br />
                                <span className="text-primary">Designed for Africa.</span>
                            </h2>
                            <div className="w-16 h-1 bg-primary mx-auto rounded-full"></div>
                            <p className="text-gray-700 text-lg md:text-xl leading-relaxed font-medium max-w-4xl mx-auto">
                                DLO Academy is grounded in over two decades of combined energy sector experience. We equip individuals and organizations with the skills needed to participate meaningfully in Africa’s just energy transition.
                            </p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
                                {[
                                    { icon: DevicePhoneMobileIcon, label: "Mobile Optimized" },
                                    { icon: GlobeAltIcon, label: "Pan-African Reach" },
                                    { icon: ChartBarIcon, label: "Practical Metrics" },
                                    { icon: UserGroupIcon, label: "Community Focused" }
                                ].map((item, i) => (
                                    <div key={i} className="bg-gray-50 p-8 rounded-[2.5rem] border border-gray-100 group hover:border-primary transition-all hover:shadow-xl hover:-translate-y-2">
                                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                                            <item.icon className="w-8 h-8 text-primary" />
                                        </div>
                                        <p className="text-[11px] font-black uppercase tracking-widest text-gray-500 group-hover:text-primary transition-colors">{item.label}</p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Independent Video Section (Leadership) */}
                <section id="leadership-section" className="min-h-screen pt-48 pb-24 bg-black relative flex flex-col items-center justify-center">
                    <div className="max-w-7xl mx-auto px-12 relative z-10">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                            >
                                <span className="text-primary font-black uppercase tracking-widest text-xs mb-4 block">Enhanced Learning</span>
                                <h2 className="text-4xl md:text-5xl font-black text-white mb-8 leading-tight">
                                    Using AI to Support <br />
                                    <span className="text-primary">Practical Energy Training.</span>
                                </h2>
                                <p className="text-gray-400 text-lg leading-relaxed font-medium mb-10 max-w-xl">
                                    DLO Academy applies AI to enhance learning delivery, track progress, and support skills development across diverse African contexts.
                                </p>
                                <div className="h-1 w-20 bg-primary mb-12"></div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="relative aspect-video rounded-[3rem] overflow-hidden border-8 border-white/5 shadow-2xl bg-gray-900 group"
                            >
                                <video
                                    src={welcomeVideo}
                                    className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-500"
                                    loop playsInline controls
                                />
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none group-hover:opacity-0 transition-opacity duration-500">
                                    <div className="w-24 h-24 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/50 flex items-center justify-center mb-6">
                                        <PlayIcon className="w-10 h-10 text-white" />
                                    </div>
                                    <span className="text-white font-black uppercase tracking-[0.3em] text-sm">Tap to Watch Film</span>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>


                {/* Accreditation & Certification Section */}
                <section id="certification-section" className="min-h-screen pt-48 pb-24 bg-gray-50 flex flex-col items-center justify-center overflow-hidden">
                    <div className="max-w-7xl mx-auto px-6">
                        <div className="grid lg:grid-cols-2 gap-20 items-center">
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                            >
                                <span className="px-5 py-2 bg-primary/10 text-primary-dark rounded-full text-[10px] font-black uppercase tracking-widest mb-6 inline-block">Industry Verified</span>
                                <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">Accreditation that <br /><span className="text-primary">Matters.</span></h2>
                                <p className="text-gray-600 text-lg leading-relaxed font-medium mb-8">
                                    Our curriculum is built in partnership with leading global institutions. Every graduate joins a network of verified professionals ready to lead Africa's green revolution.
                                </p>
                                <ul className="space-y-4 mb-10">
                                    {['EWSETA Accredited Modules', 'South African Just Transition Standards', 'ESG Compliance Training', 'Verified Industry Placement'].map((item, i) => (
                                        <li key={i} className="flex items-center space-x-3 text-gray-700 font-bold">
                                            <CheckBadgeIcon className="w-6 h-6 text-primary" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                                <button className="px-10 py-4 bg-black text-white rounded-full font-black uppercase tracking-widest text-xs hover:bg-primary transition-all">Learn About Certification</button>
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="relative"
                            >
                                <div className="absolute -inset-4 bg-primary/5 rounded-[4rem] -rotate-2"></div>
                                <img src={classroomSession} alt="Classroom Session" className="relative z-10 w-full h-auto rounded-[3.5rem] shadow-2xl border-8 border-white" />
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Curriculum Section (Carousel) */}
                <section id="academy-section" className="min-h-screen pt-12 pb-24 bg-white flex flex-col items-center justify-center overflow-hidden">
                    <div className="max-w-7xl mx-auto px-12 mb-8">
                        <div className="flex flex-col items-center text-center">
                            <span className="text-primary font-black uppercase tracking-widest text-[10px] mb-2 block">Academy Paths</span>
                            <h2 className="text-3xl md:text-5xl font-black text-gray-900 leading-tight mb-2 font-display">
                                Choose Your <span className="text-luminous-authority">Path.</span>
                            </h2>
                        </div>
                    </div>

                    <div className="relative px-12 w-full max-w-[100vw] overflow-hidden">
                        {/* Side Navigation Arrows */}
                        <div className="absolute inset-y-0 left-0 z-20 flex items-center pl-4 md:pl-12 pointer-events-none">
                            <button
                                onClick={prevCourse}
                                className="w-12 h-12 rounded-full bg-white/90 backdrop-blur-md shadow-2xl border border-gray-100 flex items-center justify-center hover:bg-primary group transition-all pointer-events-auto"
                            >
                                <ChevronLeftIcon className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
                            </button>
                        </div>
                        <div className="absolute inset-y-0 right-0 z-20 flex items-center pr-4 md:pr-12 pointer-events-none">
                            <button
                                onClick={nextCourse}
                                className="w-12 h-12 rounded-full bg-white/90 backdrop-blur-md shadow-2xl border border-gray-100 flex items-center justify-center hover:bg-primary group transition-all pointer-events-auto"
                            >
                                <ChevronRightIcon className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
                            </button>
                        </div>

                        <div className="relative flex items-center justify-center h-full">
                            <div
                                className="flex transition-transform duration-700 ease-out"
                                style={{
                                    transform: isMobile
                                        ? `translateX(-${(currentCourseIndex + allCourses.length) * 100}%)`
                                        : `translateX(calc(-${(currentCourseIndex + allCourses.length) * (100 / 3)}% + 33.33%))`,
                                    width: isMobile ? '300%' : `${(allCourses.length * 300) / 3}%`,
                                }}
                            >
                                {/* Infinite Loop Logic */}
                                {[...allCourses, ...allCourses, ...allCourses].map((course, index) => {
                                    const actualIndex = index % allCourses.length;
                                    const isActive = actualIndex === currentCourseIndex && (index >= allCourses.length && index < allCourses.length * 2);
                                    return (
                                        <motion.div
                                            key={index}
                                            animate={{
                                                scale: isActive ? 1.05 : 0.85,
                                                opacity: isActive ? 1 : 0.4,
                                                zIndex: isActive ? 10 : 0
                                            }}
                                            className={`${isMobile ? 'w-full' : 'w-1/3'} flex-shrink-0 px-4 transition-all duration-500`}
                                        >
                                            <div className={`relative aspect-[5/6] max-h-[50vh] rounded-[3rem] overflow-hidden group shadow-2xl border-4 ${isActive ? 'border-primary' : 'border-transparent'}`}>
                                                <img
                                                    src={course.image}
                                                    alt={course.title}
                                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80" />

                                                <div className="absolute bottom-0 left-0 w-full p-6 md:p-8">
                                                    <div className="backdrop-blur-xl bg-white/10 p-5 rounded-3xl border border-white/20 shadow-2xl">
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                                                                <course.icon className="w-5 h-5 text-white" />
                                                            </div>
                                                            <div className="flex space-x-2">
                                                                {course.meta.map((m, i) => (
                                                                    <span key={i} className="px-2.5 py-1 bg-white/10 rounded-full text-[7px] font-black text-white uppercase tracking-widest border border-white/10">
                                                                        {m}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <span className="text-primary font-black uppercase tracking-[0.2em] text-[8px] mb-1.5 block">
                                                            {course.category}
                                                        </span>
                                                        <h3 className="text-lg md:text-xl font-black text-white mb-2 leading-tight">
                                                            {course.title}
                                                        </h3>
                                                        <p className="text-white/60 text-[10px] md:text-xs font-medium leading-relaxed line-clamp-2">
                                                            {course.desc}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center space-x-2 mt-8">
                        {allCourses.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentCourseIndex(i)}
                                className={`transition-all duration-500 h-1 rounded-full ${i === currentCourseIndex ? 'w-8 bg-primary' : 'w-1.5 bg-gray-200 hover:bg-gray-300'}`}
                            />
                        ))}
                    </div>
                </section>

                {/* Impact Calculator (Strategic Impact) */}
                <section id="impact-section" className="min-h-screen pt-48 pb-24 bg-black flex flex-col items-center justify-center px-6 overflow-hidden">
                    <div className="w-full max-w-7xl mx-auto">
                        <React.Suspense fallback={<div className="h-96 flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>}>
                            <ImpactCalculator />
                        </React.Suspense>
                    </div>
                </section>

                {/* Closing Branding Section - CLEAN WHITE BACKGROUND */}
                <section className="relative py-0 bg-white flex flex-col items-center justify-center text-center overflow-hidden">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        className="relative z-10 w-full max-w-6xl mx-auto px-6 py-0 mb-[-5rem]"
                    >
                        <video
                            src={animatedLogoVideo}
                            autoPlay loop muted playsInline
                            className="w-full max-w-2xl mx-auto mix-blend-multiply filter brightness-110"
                        />
                    </motion.div>
                </section>

                <section id="partners-section" className="relative pb-24 flex flex-col items-center justify-center bg-white overflow-hidden">
                    <div className="max-w-7xl mx-auto px-12">
                        <div className="text-center mb-16">
                            <span className="text-primary font-black uppercase tracking-widest text-xs mb-4 block">Strategic Network</span>
                            <h2 className="text-4xl md:text-5xl font-black text-black">Our Trusted <span className="text-primary">Partners.</span></h2>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center justify-items-center">
                            {[eskomNew, sasolNew, absaNew, dbsaLogo, saicaLogo, ewsetaLogo].map((logo, i) => (
                                <div key={i} className="group flex items-center justify-center p-4">
                                    <img
                                        src={logo}
                                        alt="Partner"
                                        className="h-16 md:h-20 w-auto grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500 cursor-pointer object-contain filter hover:scale-105 mix-blend-multiply"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <React.Suspense fallback={<div className="h-64 bg-black"></div>}>
                    <CommandCenterFooter />
                </React.Suspense>
            </motion.div>

            {/* Global Menu Overlay */}
            <AnimatePresence>
                {showMenu && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowMenu(false)}
                            className="fixed inset-0 z-[190] bg-black/60 backdrop-blur-sm"
                        />

                        {/* Side Menu Drawer */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 h-full w-full md:w-[400px] z-[200] bg-[#0A0A0A] border-l border-white/10 flex flex-col shadow-2xl"
                        >
                            {/* Drawer Content */}
                            <div className="flex flex-col h-full p-8 md:p-12 relative overflow-hidden">
                                {/* Subtle Background Accents */}
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                                <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] -ml-32 -mb-32"></div>

                                {/* Header / Close */}
                                <div className="flex justify-end mb-12 relative z-10">
                                    <button
                                        onClick={() => setShowMenu(false)}
                                        className="group p-3 rounded-full border border-white/10 hover:border-primary transition-all overflow-hidden relative"
                                    >
                                        <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-10 transition-opacity"></div>
                                        <XMarkIcon className="w-6 h-6 text-white group-hover:rotate-90 transition-transform duration-300" />
                                    </button>
                                </div>

                                {/* Navigation List */}
                                <div className="flex-grow space-y-2 relative z-10">
                                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-8 block opacity-50">Navigation</span>
                                    {[
                                        { name: 'Our Vision', id: 'vision-section' },
                                        { name: 'Academy Paths', id: 'academy-section' },
                                        { name: 'Certification', id: 'certification-section' },
                                        { name: 'Strategic Impact', id: 'impact-section' },
                                        { name: 'Leadership & AI', id: 'leadership-section' },
                                        { name: 'Strategic Network', id: 'partners-section' },
                                        { name: 'Student Login', path: '/login' },
                                        { name: 'Facilitator Portal', path: '/facilitator/portal' }
                                    ].map((item, idx) => (
                                        <motion.div
                                            key={idx}
                                            whileHover={{ x: 10 }}
                                            onClick={() => {
                                                if ('id' in item && item.id) {
                                                    const el = document.getElementById(item.id);
                                                    if (el) {
                                                        el.scrollIntoView({ behavior: 'smooth' });
                                                        setShowMenu(false);
                                                    }
                                                } else if ('path' in item && item.path) {
                                                    navigate(item.path);
                                                    setShowMenu(false);
                                                }
                                            }}
                                            className="group py-4 cursor-pointer border-b border-white/5 flex items-center justify-between"
                                        >
                                            <h4 className="text-2xl font-black text-white/40 group-hover:text-gold-shimmer group-hover:text-white transition-all uppercase tracking-tight font-display">
                                                {item.name}
                                            </h4>
                                            <span className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Video Film Modal */}
            <AnimatePresence>
                {showVideoModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[300] flex items-center justify-center px-4"
                    >
                        <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={() => setShowVideoModal(false)}></div>
                        <div className="relative z-10 w-full max-w-6xl aspect-video bg-black rounded-[3rem] overflow-hidden shadow-2xl border border-white/10">
                            <button
                                onClick={() => setShowVideoModal(false)}
                                className="absolute top-8 right-8 z-20 p-4 bg-black/50 hover:bg-primary rounded-full text-white transition-all scale-100 active:scale-90"
                            >
                                <XMarkIcon className="w-8 h-8" />
                            </button>
                            <iframe
                                className="w-full h-full"
                                src="https://www.youtube.com/embed/EKuuFPUOBdc?autoplay=1"
                                title="DLO Academy Film"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
};

export default LandingPage;
