// FIX: Removed unused import of 'mockCourses' which was causing an error.
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Course, Module, User, UserProgress, QuizQuestion, MCQQuestion, TrueFalseQuestion, FillBlankQuestion, ScenarioQuestion, ReflectionQuestion, UserRole } from './types';
import { getQuizFeedback, generateImageFromPrompt, validateReflectionAnswer, generateVideoFromPrompt } from './services/geminiService';
import { onAuthStateChangedListener, createUserProfileDocument, getUserProfile, getCourses, getUserProgress, updateUserProgress, loginWithEmailAndPassword, signUpWithEmailAndPassword, socialLogin, logout, onConnectionStateChanged, updateUserProfile as updateUserProfileInDb, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink } from './services/databaseService';
// FIX: Import the auth object from firebase services to be used for password reset functionality.
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from './services/firebase';
import Header from './components/Header';
import Chatbot from './components/Chatbot';
import { ChevronRightIcon, CheckCircleIcon, SpeakerWaveIcon, BookOpenIcon, LightBulbIcon, PresentationChartLineIcon, GlobeAltIcon, SparklesIcon, ArrowDownTrayIcon, EnvelopeIcon, LockClosedIcon, UserIcon, ArrowPathIcon, PhotoIcon, XMarkIcon, VideoCameraIcon } from './components/icons';
// FIX: Moved mockUser to its own file (services/mockData.ts) to centralize mock data and fix errors.
import { mockUser } from './services/mockData';

// Add declaration for CDN-loaded library
declare var html2canvas: any;

const iconMap: { [key:string]: React.ElementType } = {
    BookOpenIcon,
    LightBulbIcon,
    PresentationChartLineIcon,
    GlobeAltIcon,
};


// --- UI Components ---

// Certificate View
const CertificateView: React.FC<{
  user: User;
  course: Course;
  onBack: () => void;
}> = ({ user, course, onBack }) => {
  const certificateRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    if (certificateRef.current) {
      html2canvas(certificateRef.current, { 
        scale: 3, // Use a higher scale for better resolution
        backgroundColor: null, // Use transparent background
        logging: false,
        useCORS: true // Handle cross-origin images
      }).then((canvas) => {
        const link = document.createElement('a');
        link.download = `DLO_Academy_Certificate_${course.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      });
    }
  };

  const certificateImageUrl = 'https://images.pexels.com/photos/1109541/pexels-photo-1109541.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2';

  return (
    <div className="bg-gray-200 min-h-screen py-10 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-5xl mb-6 flex justify-between items-center">
          <button onClick={onBack} className="text-sm font-medium text-gray-700 hover:text-[#c59931] bg-white px-4 py-2 rounded-lg shadow">&larr; Back to Course</button>
          <button onClick={handleDownload} className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg flex items-center space-x-2">
            <ArrowDownTrayIcon className="h-5 w-5" />
            <span>Download Certificate</span>
          </button>
      </div>

      <div ref={certificateRef} className="w-full max-w-5xl shadow-2xl" style={{ aspectRatio: '1.414 / 1' }}>
        <div className="relative w-full h-full bg-white">
          <img src={certificateImageUrl} crossOrigin="anonymous" alt="Certificate of Completion" className="absolute inset-0 w-full h-full object-contain" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            
            {/* User Name - Positioned absolutely */}
            <div className="absolute w-full" style={{ top: '45.5%', left: '50%', transform: 'translate(-50%, -50%)' }}>
               <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.5rem, 4.5vw, 3.5rem)'}} className="font-bold text-gray-800">
                  {user.name}
               </h1>
            </div>

          </div>
        </div>
      </div>
       <p className="text-xs text-gray-500 mt-4">Note: If fonts appear incorrect in the download, please use your browser's "Print to PDF" or "Save as Image" feature for the best result.</p>
    </div>
  );
};


// Landing Page
const LandingPage: React.FC<{ onNavigateToLogin: () => void }> = ({ onNavigateToLogin }) => {
  return (
    <div className="bg-white text-gray-800">
      {/* Hero Section */}
      <section
        className="relative bg-cover bg-center text-white"
        style={{ backgroundImage: "url('https://images.pexels.com/photos/433308/pexels-photo-433308.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')" }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-60"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">Africa's First AI-Powered Energy Skills Platform</h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-8">Born from our acclaimed workshop series, now evolved into an intelligent digital learning app. Master renewable energy skills with AI-enhanced support, anytime, anywhere.</p>
          <div className="flex justify-center">
            <button onClick={onNavigateToLogin} className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform transform hover:scale-105">
              Launch Your Energy Career
            </button>
          </div>
        </div>
      </section>

      {/* AI Enhanced Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <span className="text-4xl">🤖</span>
            <h2 className="text-3xl font-bold mb-4">AI-Enhanced Solar Skills Training</h2>
            <p className="text-lg text-gray-600 mb-6">From Workshop to Smartphone: After delivering transformative in-person solar training workshops across South Africa, we've digitized our expertise into an intelligent learning app. Our enhanced platform brings the same quality training that industry leaders praised - now accessible 24/7 from any smartphone.</p>
            <p className="text-lg text-gray-600">Experience enhanced learning with our intelligent features, interactive simulations, and real-time progress tracking. Whether you're starting your energy career or scaling your green enterprise, our app supports your learning journey and pace.</p>
          </div>
          <div>
            <img src="https://www.dloskillsinitiative.com/wp-content/uploads/2025/02/0G9A0722-1-1024x683.jpg" alt="A technician performing a skilled task on energy equipment" className="rounded-lg shadow-xl w-full" />
          </div>
        </div>
      </section>
      
       {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold mb-12">Revolutionary Learning Technology</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
                <div className="flex flex-col items-center"><p className="font-semibold mt-2">Smart Learning Support</p><p className="text-sm text-gray-600">Intelligent assistance 24/7</p></div>
                <div className="flex flex-col items-center"><p className="font-semibold mt-2">Smart Mobile Learning</p><p className="text-sm text-gray-600">Optimized for African smartphone usage</p></div>
                <div className="flex flex-col items-center"><p className="font-semibold mt-2">Workshop-to-App Evolution</p><p className="text-sm text-gray-600">Proven training methods now digital</p></div>
                <div className="flex flex-col items-center"><p className="font-semibold mt-2">Interactive Learning</p><p className="text-sm text-gray-600">Engaging multimedia support</p></div>
                <div className="flex flex-col items-center"><p className="font-semibold mt-2">Instant Progress Tracking</p><p className="text-sm text-gray-600">See your growth in real-time</p></div>
            </div>
        </div>
      </section>

      {/* From Workshops to Smartphone Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
           <div>
            <img src="https://www.dloskillsinitiative.com/wp-content/uploads/2025/02/0G9A0968-1-scaled.jpg" alt="A renewable energy worker using a smartphone in the field with wind turbines" className="rounded-lg shadow-xl w-full" />
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-bold mb-4">From Workshops to Smartphone Learning</h2>
            <p className="text-lg text-gray-600 mb-6">The Digital Evolution: DLO Energy Skills Initiative pioneered hands-on green skills workshops that earned acclaim from industry leaders at Eskom, Sasol, and Duke CE. Now we've transformed this proven methodology into an intelligent mobile app that brings expert training directly to your phone.</p>
            <p className="text-lg text-gray-600">Our intelligent learning app combines 20+ years of energy sector expertise with enhanced digital coaching. Every lesson, quiz, and career guidance feature is designed for African learners - making world-class energy education accessible whether you're in Johannesburg, Lagos, or rural communities across the continent.</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <img src="https://images.pexels.com/photos/414837/pexels-photo-414837.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" alt="DLO Energy field training and hands-on learning" className="rounded-lg shadow-xl w-full mb-8" />
            <h2 className="text-3xl font-bold mb-4">From Acclaimed Workshops to Digital Innovation</h2>
            <p className="text-lg text-gray-300 mb-12">"These testimonials from industry leaders validate our workshop expertise - the same quality content now enhanced with smart technology in our mobile app:"</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div className="bg-gray-800 p-6 rounded-lg"><p className="italic">"A truly informative workshop..."</p><p className="font-bold mt-4">- Pindi Mabena</p><p className="text-sm text-gray-400">General Manager, Eskom Transmission</p></div>
            <div className="bg-gray-800 p-6 rounded-lg"><p className="italic">"This is a well curated and insightful workshop..."</p><p className="font-bold mt-4">- Jabulile Ratsibe</p><p className="text-sm text-gray-400">Head of ESD, Sasol</p></div>
            <div className="bg-gray-800 p-6 rounded-lg"><p className="italic">"Detail-oriented workshop with practical insights..."</p><p className="font-bold mt-4">- Natasha Mahlati</p><p className="text-sm text-gray-400">Programme Manager, Duke CE</p></div>
            <div className="bg-gray-800 p-6 rounded-lg"><p className="italic">"A practical workshop on financial modelling..."</p><p className="font-bold mt-4">- Tshegofatso Mahuma</p><p className="text-sm text-gray-400">CEO, MGIRAS</p></div>
          </div>
        </div>
      </section>

      {/* Certificates Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Earn Recognized Certificates</h2>
            <p className="text-lg text-gray-600 mb-8">Industry-recognized credentials to advance your career.</p>
            <ul className="space-y-4">
              <li className="flex items-start"><span className="text-green-500 mr-3 mt-1">&#10003;</span><div><h3 className="font-semibold">Industry Recognition</h3><p className="text-gray-600">Certificates accepted by employers across Africa and globally.</p></div></li>
              <li className="flex items-start"><span className="text-green-500 mr-3 mt-1">&#10003;</span><div><h3 className="font-semibold">Downloadable & Sharable</h3><p className="text-gray-600">Share your achievements on LinkedIn, CV, or portfolio.</p></div></li>
              <li className="flex items-start"><span className="text-green-500 mr-3 mt-1">&#10003;</span><div><h3 className="font-semibold">On-Demand Access</h3><p className="text-gray-600">View and download your earned certificates anytime.</p></div></li>
            </ul>
          </div>
          <div>
            <img src="https://images.pexels.com/photos/8853502/pexels-photo-8853502.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" alt="A solar technician installing a solar panel on a rooftop." className="rounded-lg shadow-xl w-full" />
          </div>
        </div>
      </section>
      
      {/* Course CTA Section */}
       <section className="py-20 bg-[#1a202c] text-white">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h2 className="text-3xl font-bold">Just Energy Transition 101: Enhanced Mobile Learning</h2>
                <p className="mt-4 text-lg text-gray-300">Transform your career with Africa's most innovative energy education app. Our proven Just Energy Transition curriculum, previously delivered through acclaimed workshops, is now available as an intelligent, interactive mobile experience with enhanced learning support.</p>
                <div className="mt-8 max-w-2xl mx-auto text-left bg-gray-800 p-6 rounded-lg">
                    <ul className="space-y-3">
                       <li className="flex items-center"><span className="text-green-400 mr-3">&#10003;</span> What is the Just Energy Transition</li>
                        <li className="flex items-center"><span className="text-green-400 mr-3">&#10003;</span> South Africa's decarbonization strategy</li>
                        <li className="flex items-center"><span className="text-green-400 mr-3">&#10003;</span> Technical introduction to renewable energy projects</li>
                        <li className="flex items-center"><span className="text-green-400 mr-3">&#10003;</span> Legal and commercial structuring of projects</li>
                        <li className="flex items-center"><span className="text-green-400 mr-3">&#10003;</span> Deep dive into the solar industry value chain</li>
                        <li className="flex items-center"><span className="text-green-400 mr-3">&#10003;</span> How to access tender opportunities</li>
                        <li className="flex items-center"><span className="text-green-400 mr-3">&#10003;</span> How to fund your solar startup</li>
                        <li className="flex items-center"><span className="text-green-400 mr-3">&#10003;</span> Deep dive into funding solutions</li>
                    </ul>
                </div>
                 <button onClick={onNavigateToLogin} className="mt-8 bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform transform hover:scale-105">
                    Access Digital Platform
                </button>
            </div>
        </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center">
                <h3 className="font-bold text-lg mb-4">DLO Skills Initiative</h3>
                <p className="text-gray-400">Powering Africa's Future with Skills</p>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-500">
                <p>&copy; {new Date().getFullYear()} DLO Skills Initiative. All rights reserved.</p>
            </div>
        </div>
      </footer>
    </div>
  );
};


// Login Screen
const LoginScreen: React.FC<{
  onLogin: (email: string, password: string) => Promise<any>;
  onSendSignInLink: (email: string) => Promise<void>;
  onSocialLogin: (provider: 'google' | 'facebook' | 'apple') => Promise<any>;
  onNavigateToSignUp: () => void;
  onNavigateToForgotPassword: () => void;
}> = ({ onLogin, onSendSignInLink, onSocialLogin, onNavigateToSignUp, onNavigateToForgotPassword }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'password' | 'link'>('password');
  const [linkSent, setLinkSent] = useState(false);
  const [isBrowserOffline, setIsBrowserOffline] = useState(!navigator.onLine);
  const logoUrl = 'https://www.dloskillsinitiative.com/wp-content/uploads/2024/08/cropped-ENERGY-SKILLS-LOGO-2-3-768x219.png';

  useEffect(() => {
    const handleOnline = () => setIsBrowserOffline(false);
    const handleOffline = () => setIsBrowserOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const mapFirebaseAuthError = (errorCode: string) => {
    switch (errorCode) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Invalid email or password.';
      case 'auth/too-many-requests':
        return 'Access to this account has been temporarily disabled due to many failed login attempts. You can immediately restore it by resetting your password or you can try again later.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    setLinkSent(false);

    if (loginMethod === 'password') {
        try {
            await onLogin(email, password);
        } catch (err: any) {
            setError(mapFirebaseAuthError(err.code));
        } finally {
            setIsLoading(false);
        }
    } else { // 'link' method
        try {
            await onSendSignInLink(email);
            setLinkSent(true);
        } catch (err: any) {
            setError("Could not send link. Please check the email address and try again.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
    setError('');
    setIsLoading(true);
    try {
        await onSocialLogin(provider);
        // The onAuthStateChanged listener will handle successful login and navigation.
    } catch (err: any) {
        console.error("Social login error:", err);
        if (err.code === 'auth/popup-closed-by-user') {
            setError('Sign-in cancelled. Please try again.');
        } else if (err.code === 'auth/popup-blocked') {
            setError('Popup blocked by browser. Please allow popups for this site and try again.');
        } else {
            setError('Failed to sign in with ' + provider + '. Please try again.');
        }
    } finally {
        setIsLoading(false);
    }
  };
  
  // Inline SVG for social icons
  const GoogleIcon = () => <svg className="w-5 h-5" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path><path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.223 0-9.605-3.657-11.28-8.584l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.574l6.19 5.238C42.021 35.596 44 30.032 44 24c0-1.341-.138-2.65-.389-3.917z"></path></svg>;
  const FacebookIcon = () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"></path></svg>;
  const AppleIcon = () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.01,16.22c-1.42,0-2.94-1.15-2.94-3.21c0-2.16,1.62-3.31,3.04-3.31c1.38,0,2.83,1.15,2.83,3.21 C14.94,15.17,13.43,16.22,12.01,16.22z M17.92,17.47c-0.66,1.81-1.95,3.31-3.73,3.31c-1.57,0-2.2-0.84-3.59-0.84 c-1.42,0-2.13,0.84-3.59,0.84c-1.81,0-3.31-1.64-4.23-4.23c-1.12-3.14-0.45-6.89,1.75-9.15c0.97-1.02,2.49-1.64,4.1-1.64 c1.52,0,2.6,0.84,3.59,0.84c0.97,0,2.25-0.84,3.83-0.84c1.47,0,2.83,0.62,3.73,1.54C17.15,8.81,17.3,13.26,17.92,17.47z"></path></svg>;


  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full">
        <div className="text-center mb-6">
            <img src={logoUrl} alt="DLO Academy Logo" className="h-auto w-64 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800">DLO Academy Login</h1>
          <p className="text-gray-500">Welcome back! Please enter your details.</p>
        </div>

        {/* Login Method Tabs */}
        <div className="flex justify-center border-b border-gray-200 mb-6">
            <button onClick={() => { setLoginMethod('password'); setError(''); setLinkSent(false); }} className={`px-4 py-2 text-sm font-medium transition-colors ${loginMethod === 'password' ? 'border-b-2 border-[#c59931] text-[#c59931]' : 'text-gray-500 hover:text-gray-700'}`}>
                Password
            </button>
            <button onClick={() => { setLoginMethod('link'); setError(''); setLinkSent(false); }} className={`px-4 py-2 text-sm font-medium transition-colors ${loginMethod === 'link' ? 'border-b-2 border-[#c59931] text-[#c59931]' : 'text-gray-500 hover:text-gray-700'}`}>
                Sign-In Link
            </button>
        </div>
        
        {isBrowserOffline && (
            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6" role="alert">
                <p className="font-bold">You are offline</p>
                <p>Please connect to the internet to sign in.</p>
            </div>
        )}
        
        {linkSent ? (
            <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 my-6 text-center" role="alert">
                <p className="font-bold">Link Sent!</p>
                <p>Check your email inbox at <strong>{email}</strong> for a link to sign in.</p>
            </div>
        ) : (
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading || isBrowserOffline}
                />
            </div>
          </div>
          {loginMethod === 'password' && (
            <div className="mb-4">
                <div className="flex justify-between items-baseline">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                        Password
                    </label>
                    <button type="button" onClick={onNavigateToForgotPassword} className="text-sm text-[#c59931] hover:underline" disabled={isBrowserOffline}>Forgot Password?</button>
                </div>
                 <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <LockClosedIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                      id="password"
                      type="password"
                      placeholder="******************"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={isLoading || isBrowserOffline}
                    />
                </div>
            </div>
          )}
          {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
          <div className="mb-6">
            <button
              className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-4 rounded focus:outline-none focus:shadow-outline w-full text-lg disabled:bg-yellow-200 disabled:cursor-not-allowed flex items-center justify-center"
              type="submit"
              disabled={isLoading || isBrowserOffline || !email}
            >
              {isLoading ? (
                  <>
                    <ArrowPathIcon className="animate-spin h-5 w-5 mr-3" />
                    <span>{loginMethod === 'password' ? 'Signing In...' : 'Sending Link...'}</span>
                  </>
              ) : (loginMethod === 'password' ? 'Sign In' : 'Send Sign-In Link')}
            </button>
          </div>
        </form>
        )}

         <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">OR</span>
          </div>
        </div>

        <div className="space-y-3">
            <button onClick={() => handleSocialLogin('google')} disabled={isLoading || isBrowserOffline} className="w-full inline-flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                <GoogleIcon />
                <span className="ml-3">Continue with Google</span>
            </button>
            <button onClick={() => handleSocialLogin('facebook')} disabled={true} className="w-full inline-flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                <FacebookIcon />
                <span className="ml-3">Continue with Facebook (soon)</span>
            </button>
            <button onClick={() => handleSocialLogin('apple')} disabled={true} className="w-full inline-flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                <AppleIcon />
                <span className="ml-3">Continue with Apple (soon)</span>
            </button>
        </div>

         <div className="text-center mt-6 text-sm text-gray-500">
            <p>Don't have an account? <button onClick={onNavigateToSignUp} className="font-medium text-[#c59931] hover:underline" disabled={isBrowserOffline}>Sign Up</button></p>
        </div>
      </div>
    </div>
  );
};


// Sign Up Screen
const SignUpScreen: React.FC<{
  onSignUp: (name: string, email: string, password: string) => Promise<any>;
  onNavigateToLogin: () => void;
}> = ({ onSignUp, onNavigateToLogin }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isBrowserOffline, setIsBrowserOffline] = useState(!navigator.onLine);
    const logoUrl = 'https://www.dloskillsinitiative.com/wp-content/uploads/2024/08/cropped-ENERGY-SKILLS-LOGO-2-3-768x219.png';

    useEffect(() => {
        const handleOnline = () => setIsBrowserOffline(false);
        const handleOffline = () => setIsBrowserOffline(true);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const mapFirebaseAuthError = (errorCode: string) => {
        switch (errorCode) {
        case 'auth/email-already-in-use':
            return 'An account with this email already exists. Please sign in instead.';
        case 'auth/weak-password':
            return 'Password is too weak. It should be at least 6 characters long.';
        case 'auth/invalid-email':
            return 'The email address is not valid.';
        default:
            return 'An unexpected error occurred. Please try again.';
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        
        setIsLoading(true);
        try {
            await onSignUp(name, email, password);
            // On success, the onAuthStateChanged listener will handle navigation
        } catch (err: any) {
            setError(mapFirebaseAuthError(err.code));
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
     <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full">
        <div className="text-center mb-8">
            <img src={logoUrl} alt="DLO Academy Logo" className="h-auto w-64 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800">Create Your Account</h1>
          <p className="text-gray-500">Join DLO Academy to start learning.</p>
        </div>
        {isBrowserOffline && (
            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6" role="alert">
                <p className="font-bold">You are offline</p>
                <p>Please connect to the internet to create an account.</p>
            </div>
        )}
        <form onSubmit={handleSubmit}>
            <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
                Full Name
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <UserIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                        id="name"
                        type="text"
                        placeholder="e.g. Jane Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        disabled={isLoading || isBrowserOffline}
                    />
                </div>
            </div>
            <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email-signup">
                Email Address
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                        id="email-signup"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={isLoading || isBrowserOffline}
                    />
                </div>
            </div>
            <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password-signup">
                    Password
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <LockClosedIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                        id="password-signup"
                        type="password"
                        placeholder="******************"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        disabled={isLoading || isBrowserOffline}
                    />
                </div>
            </div>
             <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="confirm-password">
                    Confirm Password
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <LockClosedIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                        id="confirm-password"
                        type="password"
                        placeholder="******************"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        disabled={isLoading || isBrowserOffline}
                    />
                </div>
            </div>

            {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
            
            <div className="mb-6">
                <button
                    className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-4 rounded focus:outline-none focus:shadow-outline w-full text-lg disabled:bg-yellow-200 disabled:cursor-not-allowed flex items-center justify-center"
                    type="submit"
                    disabled={isLoading || isBrowserOffline}
                >
                     {isLoading ? (
                        <>
                            <ArrowPathIcon className="animate-spin h-5 w-5 mr-3" />
                            <span>Creating Account...</span>
                        </>
                    ) : 'Sign Up'}
                </button>
            </div>
        </form>
         <div className="text-center mt-6 text-sm text-gray-500">
            <p>Already have an account? <button onClick={onNavigateToLogin} className="font-medium text-[#c59931] hover:underline" disabled={isBrowserOffline}>Sign In</button></p>
        </div>
      </div>
    </div>
    );
};

// --- START OF NEWLY ADDED COMPONENTS ---

const ForgotPasswordScreen: React.FC<{ onNavigateToLogin: () => void }> = ({ onNavigateToLogin }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const logoUrl = 'https://www.dloskillsinitiative.com/wp-content/uploads/2024/08/cropped-ENERGY-SKILLS-LOGO-2-3-768x219.png';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage('Password reset email sent! Check your inbox.');
    } catch (err: any) {
      setError('Failed to send password reset email. Please check the address and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full">
        <div className="text-center mb-8">
            <img src={logoUrl} alt="DLO Academy Logo" className="h-auto w-64 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800">Reset Your Password</h1>
          <p className="text-gray-500">Enter your email and we'll send you a link to get back into your account.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email-reset">
              Email Address
            </label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  id="email-reset"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
            </div>
          </div>
          {message && <p className="text-green-500 text-sm mb-4">{message}</p>}
          {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
          <div className="mb-6">
            <button
              className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-4 rounded focus:outline-none focus:shadow-outline w-full text-lg disabled:bg-yellow-200 disabled:cursor-not-allowed flex items-center justify-center"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                  <>
                    <ArrowPathIcon className="animate-spin h-5 w-5 mr-3" />
                    <span>Sending...</span>
                  </>
              ) : 'Send Reset Link'}
            </button>
          </div>
        </form>
         <div className="text-center mt-6 text-sm text-gray-500">
            <p>Remember your password? <button onClick={onNavigateToLogin} className="font-medium text-[#c59931] hover:underline">Sign In</button></p>
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC<{
  user: User;
  courses: Course[];
  userProgress: UserProgress;
  onSelectCourse: (course: Course) => void;
}> = ({ user, courses, userProgress, onSelectCourse }) => {
    return (
        <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome back, {user.name.split(' ')[0]}!</h1>
            <p className="text-lg text-gray-600 mb-8">Let's continue your learning journey.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {courses.map(course => {
                    const progress = userProgress[course.id] || { completedModules: new Set() };
                    const progressPercentage = course.modules.length > 0 ? Math.round((progress.completedModules.size / course.modules.length) * 100) : 0;
                    const isCompleted = progressPercentage === 100;
                    const IconComponent = typeof course.icon === 'string' ? iconMap[course.icon] : course.icon;

                    return (
                        <div key={course.id} onClick={() => onSelectCourse(course)} className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col">
                            <div className="p-6 flex-grow">
                                <div className="flex items-center mb-4">
                                    <div className="p-3 rounded-full bg-[#fdf5e3] mr-4">
                                        {IconComponent && <IconComponent className="h-6 w-6 text-[#c59931]" />}
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-800">{course.title}</h2>
                                </div>
                                <p className="text-gray-600 mb-4 h-20 overflow-hidden">{course.description}</p>
                            </div>
                            <div className="px-6 pb-6">
                                <div className="mb-2">
                                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                                        <span>Progress</span>
                                        <span>{progressPercentage}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div className="bg-[#c59931] h-2.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
                                    </div>
                                </div>
                                <button className="w-full mt-4 bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                    {isCompleted ? 'Review Course' : 'Continue Learning'}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const CourseView: React.FC<{
  course: Course;
  userProgress: UserProgress;
  onSelectModule: (module: Module) => void;
  onBack: () => void;
  onViewCertificate: () => void;
}> = ({ course, userProgress, onSelectModule, onBack, onViewCertificate }) => {
    const progress = userProgress[course.id] || { completedModules: new Set() };
    const isCourseCompleted = course.modules.length > 0 && progress.completedModules.size === course.modules.length;

    return (
        <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <button onClick={onBack} className="text-sm font-medium text-gray-700 hover:text-[#c59931] mb-6">&larr; Back to Dashboard</button>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">{course.title}</h1>
            <p className="text-lg text-gray-600 mb-8">{course.description}</p>
            
            {isCourseCompleted && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-8" role="alert">
                    <p className="font-bold">Congratulations!</p>
                    <p>You have completed this course. You can now view and download your certificate.</p>
                    <button onClick={onViewCertificate} className="mt-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded">
                        View Certificate
                    </button>
                </div>
            )}

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <ul className="divide-y divide-gray-200">
                    {course.modules.map((module, index) => {
                        const isCompleted = progress.completedModules.has(module.id);
                        return (
                            <li key={module.id} onClick={() => onSelectModule(module)} className="p-6 hover:bg-gray-50 cursor-pointer transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <span className="text-2xl font-bold text-[#c59931] mr-6">{index + 1}</span>
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-800">{module.title}</h3>
                                            <p className="text-sm text-gray-500 capitalize">{module.type} Module</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        {isCompleted && <CheckCircleIcon className="h-6 w-6 text-green-500" />}
                                        <ChevronRightIcon className="h-6 w-6 text-gray-400" />
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
};

// --- START OF NEWLY IMPLEMENTED COMPONENTS ---

const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading Academy...' }) => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
    <div className="w-16 h-16 border-4 border-[#c59931] border-t-transparent rounded-full animate-spin"></div>
    <p className="mt-4 text-lg text-gray-600 font-semibold">{message}</p>
  </div>
);

const ModuleView: React.FC<{
  module: Module;
  onBack: () => void;
  onComplete: () => void;
}> = ({ module, onBack, onComplete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const introUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const contentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const playerRef = useRef<any>(null); // For YouTube player instance

  // Effect for Text-to-Speech cleanup
  useEffect(() => {
    return () => {
      if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
      }
    };
  }, [module.id]);
  
  // Effect for YouTube Player API
  useEffect(() => {
    if (module.type !== 'video' || !module.videoUrl) return;

    const videoId = module.videoUrl.split('v=')[1]?.split('&')[0];
    if (!videoId) return;

    const onPlayerStateChange = (event: any) => {
      // YT.PlayerState.ENDED is 0
      if (event.data === 0) {
        onComplete();
      }
    };

    const setupPlayer = () => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }
      playerRef.current = new (window as any).YT.Player('youtube-player-container', {
        videoId: videoId,
        playerVars: { 'autoplay': 0, 'controls': 1 },
        events: {
          'onStateChange': onPlayerStateChange,
        },
      });
    };

    if (!(window as any).YT || !(window as any).YT.Player) {
      const tag = document.createElement('script');
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode!.insertBefore(tag, firstScriptTag);
      (window as any).onYouTubeIframeAPIReady = setupPlayer;
    } else {
      setupPlayer();
    }
    
    return () => {
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [module.id, module.type, module.videoUrl, onComplete]);


  const handleTextToSpeech = async () => {
    if (isPlaying) {
      speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = module.content;
    const plainTextContent = tempDiv.textContent || tempDiv.innerText || "";
    if (!plainTextContent && !module.introScript) return;
    
    const voices = speechSynthesis.getVoices();
    let ziziVoice = voices.find(voice => voice.name === 'Tessa') ||
                    voices.find(voice => voice.lang === 'en-ZA') ||
                    voices.find(voice => ['en-NG', 'en-KE', 'en-GH'].includes(voice.lang)) ||
                    voices.find(voice => voice.lang.startsWith('en') && voice.name.toLowerCase().includes('female')) ||
                    voices.find(voice => voice.lang.startsWith('en'));

    const contentUtterance = new SpeechSynthesisUtterance(plainTextContent);
    if (ziziVoice) contentUtterance.voice = ziziVoice;
    contentUtteranceRef.current = contentUtterance;
    
    // Auto-complete when the main content finishes speaking
    contentUtterance.onend = () => {
        setIsPlaying(false);
        onComplete();
    };
    
    if (module.introScript) {
        const introUtterance = new SpeechSynthesisUtterance(module.introScript);
        if (ziziVoice) introUtterance.voice = ziziVoice;
        introUtteranceRef.current = introUtterance;
        introUtterance.onend = () => {
          if (contentUtteranceRef.current) {
            speechSynthesis.speak(contentUtteranceRef.current);
          }
        };
        speechSynthesis.speak(introUtterance);
    } else {
        speechSynthesis.speak(contentUtterance);
    }
    
    setIsPlaying(true);
  };
  
  const getInteractiveContent = () => {
      if (!module.interactivePrompt) return null;
      switch (module.interactivePrompt.type) {
        case 'quiz':
          return <QuizView questions={module.interactivePrompt.questions!} onCompleteQuiz={onComplete} />;
        case 'image-gen':
          return <ImageGenView prompt={module.interactivePrompt.prompt || ''} onComplete={onComplete} />;
        case 'video-gen':
          return <VideoGenView prompt={module.interactivePrompt.prompt || ''} onComplete={onComplete} />;
        default:
          return <p>Interactive content coming soon.</p>;
      }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <button onClick={onBack} className="text-sm font-medium text-gray-700 hover:text-[#c59931] mb-6">&larr; Back to Course</button>
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {module.headerImageUrl && <img src={module.headerImageUrl} alt={module.title} className="w-full h-64 object-cover" />}
        <div className="p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">{module.title}</h1>
          <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: module.content }} />
          
           {module.type === 'text' && (
                <div className="mt-8 flex items-center space-x-4">
                     <button 
                        onClick={handleTextToSpeech} 
                        className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 px-4 rounded-full flex items-center space-x-2 transition"
                     >
                        <SpeakerWaveIcon className={`h-5 w-5 ${isPlaying ? 'text-blue-500 animate-pulse' : ''}`} />
                        <span>{isPlaying ? 'Stop' : 'Read Aloud'}</span>
                    </button>
                    {isPlaying && <p className="text-sm text-gray-500 italic">Zizi is reading...</p>}
                </div>
            )}
            
            {module.type === 'video' && module.videoUrl && (
                <div className="aspect-w-16 aspect-h-9 mt-6 rounded-lg overflow-hidden shadow-md bg-black">
                    <div id="youtube-player-container" className="w-full h-full"></div>
                </div>
            )}

          {module.type === 'interactive' && <div className="mt-8 pt-8 border-t">{getInteractiveContent()}</div>}
        </div>
      </div>
    </div>
  );
};


const QuizView: React.FC<{
  questions: QuizQuestion[];
  onCompleteQuiz: () => void;
}> = ({ questions, onCompleteQuiz }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [feedback, setFeedback] = useState<Record<string, string | null>>({});
  const [isSubmitted, setIsSubmitted] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  
  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    setFeedback(prev => ({...prev, [questionId]: null }));
    setIsSubmitted(prev => ({...prev, [questionId]: false }));
  };
  
  const renderFeedback = (questionId: string) => {
      if (!isSubmitted[questionId] || feedback[questionId] === null) return null;
      
      let isCorrect = false;
      const question = questions.find(q => q.id === questionId);
      if (question) {
          if (question.type === 'mcq' || question.type === 'scenario' || question.type === 'fill-blank') {
              isCorrect = answers[questionId]?.toString().toLowerCase() === question.correctAnswer.toString().toLowerCase();
          } else if (question.type === 'true-false') {
              isCorrect = answers[questionId] === question.correctAnswer;
          } else if (question.type === 'reflection') {
              const reflectionFeedback = JSON.parse(feedback[questionId] || '{}');
              isCorrect = reflectionFeedback.isValid;
          }
      }

      const feedbackText = question?.type === 'reflection' ? JSON.parse(feedback[questionId] || '{}').feedback : feedback[questionId];

      return (
          <div className={`mt-4 p-4 rounded-lg ${isCorrect ? 'bg-green-100 border-green-200' : 'bg-red-100 border-red-200'} border`}>
              <p className={`font-bold ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                  {isCorrect ? 'Correct!' : 'Feedback'}
              </p>
              <p className={`text-sm ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                  {isLoading && !feedbackText ? 'Thinking...' : feedbackText}
              </p>
          </div>
      );
  };
  
  const handleCheckAnswer = async (questionId: string) => {
    setIsLoading(true);
    const question = questions.find(q => q.id === questionId);
    const userAnswer = answers[questionId];
    
    if (!question || userAnswer === undefined) {
      setIsLoading(false);
      return;
    }
    
    let feedbackStream;
    let fullFeedback = "";

    if (question.type === 'reflection') {
        const { isValid, feedback: reflectionFeedback } = await validateReflectionAnswer(userAnswer, question.validationKeywords);
        fullFeedback = JSON.stringify({ isValid, feedback: reflectionFeedback });
    } else {
        feedbackStream = getQuizFeedback(question.questionText, userAnswer);
        for await (const chunk of feedbackStream) {
            fullFeedback += chunk;
            setFeedback(prev => ({ ...prev, [questionId]: fullFeedback }));
        }
    }
    
    setFeedback(prev => ({ ...prev, [questionId]: fullFeedback }));
    setIsSubmitted(prev => ({ ...prev, [questionId]: true }));
    setIsLoading(false);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setQuizComplete(true);
    }
  };

  const renderQuestion = (question: QuizQuestion) => {
    const isQuestionSubmitted = isSubmitted[question.id];
    
    switch (question.type) {
      case 'mcq':
      case 'scenario':
        return (
          <div>
            {question.type === 'scenario' && <p className="mb-4 p-4 bg-gray-100 rounded-md italic">"{question.scenario}"</p>}
            <p className="font-semibold text-lg mb-4">{question.questionText}</p>
            <div className="space-y-3">
              {(question as MCQQuestion | ScenarioQuestion).options.map(option => (
                <button
                  key={option}
                  onClick={() => handleAnswerChange(question.id, option)}
                  disabled={isQuestionSubmitted}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                    answers[question.id] === option 
                      ? 'bg-[#c59931] text-white border-[#c59931]' 
                      : 'bg-white hover:bg-yellow-50 border-gray-200'
                  } ${isQuestionSubmitted ? 'cursor-not-allowed opacity-70' : ''}`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        );
      case 'true-false':
        return (
          <div>
            <p className="font-semibold text-lg mb-4">{question.questionText}</p>
            <div className="flex space-x-4">
              {[true, false].map(option => (
                <button
                  key={String(option)}
                  onClick={() => handleAnswerChange(question.id, option)}
                  disabled={isQuestionSubmitted}
                  className={`w-full p-4 rounded-lg border-2 transition-colors ${
                    answers[question.id] === option 
                      ? 'bg-[#c59931] text-white border-[#c59931]' 
                      : 'bg-white hover:bg-yellow-50 border-gray-200'
                  } ${isQuestionSubmitted ? 'cursor-not-allowed opacity-70' : ''}`}
                >
                  {option ? 'True' : 'False'}
                </button>
              ))}
            </div>
          </div>
        );
      case 'fill-blank':
        return (
            <div>
                <p className="font-semibold text-lg mb-4" dangerouslySetInnerHTML={{ __html: question.questionText.replace('______', '<span class="font-mono text-xl">______</span>') }}></p>
                <input
                    type="text"
                    value={answers[question.id] || ''}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    disabled={isQuestionSubmitted}
                    className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c59931]"
                    placeholder="Type your answer here..."
                />
            </div>
        );
      case 'reflection':
          return (
            <div>
              <p className="font-semibold text-lg mb-2">{question.questionText}</p>
              <p className="text-sm text-gray-500 mb-4">Your answer will be checked by Zizi for relevance.</p>
              <textarea
                value={answers[question.id] || ''}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                disabled={isQuestionSubmitted}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c59931] h-32"
                placeholder="Share your thoughts..."
              />
            </div>
          );
      default:
        return null;
    }
  };

  if (quizComplete) {
    return (
      <div className="text-center p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Quiz Complete!</h2>
        <p className="text-gray-600 mb-6">Great job on completing this section. You are one step closer to finishing the course.</p>
        <button onClick={onCompleteQuiz} className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-8 rounded-lg">
          Complete Module
        </button>
      </div>
    );
  }

  return (
    <div>
        <div className="mb-4 text-sm text-gray-500">
            Question {currentQuestionIndex + 1} of {questions.length}
        </div>
      {renderQuestion(currentQuestion)}
      {renderFeedback(currentQuestion.id)}
      <div className="mt-6 flex justify-end">
        {!isSubmitted[currentQuestion.id] ? (
          <button
            onClick={() => handleCheckAnswer(currentQuestion.id)}
            disabled={answers[currentQuestion.id] === undefined || isLoading}
            className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-2 px-6 rounded-lg disabled:bg-yellow-200 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Checking...' : 'Check Answer'}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="bg-gray-700 hover:bg-gray-800 text-white font-bold py-2 px-6 rounded-lg"
          >
            {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          </button>
        )}
      </div>
    </div>
  );
};


const ImageGenView: React.FC<{ prompt: string; onComplete: () => void }> = ({ prompt, onComplete }) => {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fullPrompt = `As a learning exercise, create an image based on the following prompt from the DLO Academy curriculum: "${prompt}". The style should be photorealistic and inspiring, reflecting the potential of renewable energy in Africa.`;


  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    try {
      const imageUrl = await generateImageFromPrompt(fullPrompt);
      setGeneratedImage(imageUrl);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDownload = () => {
      if(generatedImage) {
          const link = document.createElement('a');
          link.href = generatedImage;
          link.download = 'dlo-academy-ai-image.jpeg';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      }
  }

  return (
    <div className="text-center p-4">
      <h3 className="text-xl font-bold mb-2">AI Image Generation Studio</h3>
      <p className="text-gray-600 mb-4 italic">"{prompt}"</p>
      
      {!generatedImage && !isLoading && (
        <button
          onClick={handleGenerate}
          className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 inline-flex items-center space-x-2"
        >
          <SparklesIcon className="h-5 w-5" />
          <span>Generate Your Vision</span>
        </button>
      )}

      {isLoading && (
         <div className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600 font-semibold">Zizi is creating your image... this may take a moment.</p>
        </div>
      )}
      
      {error && <p className="text-red-500 mt-4">{error}</p>}
      
      {generatedImage && (
        <div className="mt-6 flex flex-col items-center">
            <img src={generatedImage} alt="AI generated image" className="rounded-lg shadow-lg max-w-full h-auto mb-4" />
            <div className="flex space-x-4">
                 <button
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-400"
                  >
                    Regenerate
                </button>
                <button
                    onClick={handleDownload}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center space-x-2"
                 >
                    <ArrowDownTrayIcon className="h-5 w-5" />
                    <span>Download</span>
                 </button>
            </div>
             <button onClick={onComplete} className="mt-8 bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-8 rounded-lg">
                Complete Module
            </button>
        </div>
      )}
    </div>
  );
};


// FIX: This entire component has been implemented to support video generation modules.
const VideoGenView: React.FC<{ prompt: string; onComplete: () => void }> = ({ prompt, onComplete }) => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fullPrompt = `As a learning exercise, create a video based on the following prompt from the DLO Academy curriculum: "${prompt}". The style should be cinematic and inspiring, reflecting the future of renewable energy in Africa.`;

  const handleGenerate = async () => {
    setStatus(null);
    setError(null);
    setVideoUrl(null);
    try {
      const generator = generateVideoFromPrompt(fullPrompt);
      for await (const result of generator) {
        setStatus(result.status);
        if (result.videoUrl) {
          setVideoUrl(result.videoUrl);
        }
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setStatus(null);
    }
  };

  const handleDownload = () => {
    if (videoUrl) {
      const link = document.createElement('a');
      link.href = videoUrl;
      link.download = 'dlo-academy-ai-video.mp4';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const isLoading = status !== null && status !== 'Complete';

  return (
    <div className="text-center p-4">
      <h3 className="text-xl font-bold mb-2">AI Video Generation Studio</h3>
      <p className="text-gray-600 mb-4 italic">"{prompt}"</p>

      {!videoUrl && !isLoading && (
        <button
          onClick={handleGenerate}
          className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 inline-flex items-center space-x-2"
        >
          <SparklesIcon className="h-5 w-5" />
          <span>Generate Your Video</span>
        </button>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-lg">
          <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600 font-semibold">{status || 'Initializing...'}</p>
        </div>
      )}

      {error && <p className="text-red-500 mt-4">{error}</p>}

      {videoUrl && (
        <div className="mt-6 flex flex-col items-center">
          <video src={videoUrl} controls className="rounded-lg shadow-lg max-w-full h-auto mb-4 bg-black" />
          <div className="flex space-x-4">
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-400"
            >
              Regenerate
            </button>
            <button
              onClick={handleDownload}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center space-x-2"
            >
              <ArrowDownTrayIcon className="h-5 w-5" />
              <span>Download</span>
            </button>
          </div>
          <button onClick={onComplete} className="mt-8 bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-8 rounded-lg">
            Complete Module
          </button>
        </div>
      )}
    </div>
  );
};

const ProfileView: React.FC<{ user: User; onBack: () => void; onUpdateProfile: (data: Partial<User>) => Promise<void> }> = ({ user, onBack, onUpdateProfile }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user.name || '',
        bio: user.bio || '',
        location: user.location || '',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        setSuccessMessage('');
        try {
            await onUpdateProfile(formData);
            setSuccessMessage('Profile updated successfully!');
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to update profile", error);
        } finally {
            setIsSaving(false);
            setTimeout(() => setSuccessMessage(''), 3000); // Clear message after 3 seconds
        }
    };
    
    return (
        <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <button onClick={onBack} className="text-sm font-medium text-gray-700 hover:text-[#c59931] mb-6">&larr; Back to Dashboard</button>
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="p-8">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-6 sm:space-y-0 sm:space-x-8">
                        <img src={user.profilePicture} alt="Profile" className="w-32 h-32 rounded-full ring-4 ring-[#c59931] object-cover" />
                        <div className="flex-1 text-center sm:text-left">
                           {isEditing ? (
                               <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="text-3xl font-bold text-gray-800 mb-2 w-full border-b-2 p-1"/>
                           ) : (
                                <h1 className="text-3xl font-bold text-gray-800 mb-2">{formData.name}</h1>
                           )}
                           <p className="text-gray-500 mb-4">{user.email}</p>
                           {isEditing ? (
                               <textarea name="bio" value={formData.bio} onChange={handleInputChange} className="text-gray-700 w-full border-b-2 p-1" rows={3}></textarea>
                           ) : (
                                <p className="text-gray-700">{formData.bio}</p>
                           )}
                             <div className="mt-4">
                               <span className="text-sm font-medium text-gray-500">Location:</span>
                               {isEditing ? (
                                   <input type="text" name="location" value={formData.location} onChange={handleInputChange} className="text-gray-700 ml-2 border-b-2 p-1" />
                               ) : (
                                    <span className="text-gray-700 ml-2">{formData.location}</span>
                               )}
                           </div>
                        </div>
                         <div>
                            {isEditing ? (
                                <div className="flex flex-col space-y-2">
                                    <button onClick={handleSave} disabled={isSaving} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg disabled:bg-green-300">
                                        {isSaving ? 'Saving...' : 'Save'}
                                    </button>
                                    <button onClick={() => setIsEditing(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-lg">Cancel</button>
                                </div>
                            ) : (
                                <button onClick={() => setIsEditing(true)} className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-2 px-4 rounded-lg">Edit Profile</button>
                            )}
                        </div>
                    </div>
                     {successMessage && <div className="mt-6 p-3 bg-green-100 text-green-700 rounded-lg text-center">{successMessage}</div>}
                </div>
            </div>
        </div>
    );
};

const AIStudio: React.FC<{ onBack: () => void; type: 'image' | 'video' }> = ({ onBack, type }) => {
    const [prompt, setPrompt] = useState('');
    const [generatedMedia, setGeneratedMedia] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [videoStatus, setVideoStatus] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!prompt) return;
        setIsLoading(true);
        setError(null);
        setGeneratedMedia(null);
        setVideoStatus(null);
        
        try {
            if (type === 'image') {
                const imageUrl = await generateImageFromPrompt(prompt);
                setGeneratedMedia(imageUrl);
            } else {
                 const generator = generateVideoFromPrompt(prompt);
                 for await (const result of generator) {
                    setVideoStatus(result.status);
                    if (result.videoUrl) {
                      setGeneratedMedia(result.videoUrl);
                    }
                 }
            }
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = () => {
      if(generatedMedia) {
          const link = document.createElement('a');
          link.href = generatedMedia;
          link.download = `dlo-academy-ai-${type}.${type === 'image' ? 'jpeg' : 'mp4'}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      }
    };

    return (
        <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <button onClick={onBack} className="text-sm font-medium text-gray-700 hover:text-[#c59931] mb-6">&larr; Back to Dashboard</button>
            <div className="bg-white rounded-lg shadow-lg p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">AI {type === 'image' ? 'Image' : 'Video'} Studio</h1>
                    <p className="text-gray-600 mt-2">Bring your ideas to life. Describe what you want to create.</p>
                </div>
                
                <div className="flex flex-col sm:flex-row items-stretch gap-2 mb-6">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={type === 'image' ? "e.g., A futuristic solar-powered city in the heart of the Karoo" : "e.g., A time-lapse of a wind turbine being constructed"}
                        className="flex-grow p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c59931] resize-none"
                        rows={3}
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || !prompt}
                        className="bg-[#c59931] hover:bg-[#b4892a] text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-yellow-200 disabled:cursor-not-allowed flex items-center justify-center sm:w-auto w-full"
                    >
                       {isLoading ? (
                           <ArrowPathIcon className="h-5 w-5 animate-spin" />
                       ) : (
                           type === 'image' ? <PhotoIcon className="h-5 w-5" /> : <VideoCameraIcon className="h-5 w-5" />
                       )}
                       <span className="ml-2">Generate</span>
                    </button>
                </div>
                 {error && <div className="text-center p-3 bg-red-100 text-red-700 rounded-lg mb-6">{error}</div>}

                <div className="bg-gray-100 rounded-lg p-4 min-h-[300px] flex items-center justify-center">
                   {isLoading ? (
                        <div className="flex flex-col items-center justify-center text-center">
                            <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                            <p className="mt-4 text-gray-600 font-semibold">{videoStatus || 'Zizi is working its magic...'}</p>
                        </div>
                   ) : generatedMedia ? (
                        <div className="w-full">
                           {type === 'image' ? (
                                <img src={generatedMedia} alt="AI generated" className="rounded-lg shadow-md w-full" />
                           ) : (
                                <video src={generatedMedia} controls className="rounded-lg shadow-md w-full bg-black" />
                           )}
                           <div className="text-center mt-4">
                                <button
                                    onClick={handleDownload}
                                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center space-x-2"
                                 >
                                    <ArrowDownTrayIcon className="h-5 w-5" />
                                    <span>Download</span>
                                 </button>
                           </div>
                        </div>
                   ) : (
                        <div className="text-center text-gray-500">
                           <div className="flex justify-center mb-2">
                               {type === 'image' ? <PhotoIcon className="h-12 w-12" /> : <VideoCameraIcon className="h-12 w-12" />}
                           </div>
                           <p>Your generated content will appear here.</p>
                        </div>
                   )}
                </div>
            </div>
        </div>
    );
};

// --- Main App Component ---

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress>({});
  const [currentView, setCurrentView] = useState('loading'); // loading, landing, login, signup, forgot-password, dashboard, course, module, certificate, profile, image-studio, video-studio
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  // Authentication and Data Loading Effect
  useEffect(() => {
    
    // --- START: LOGIN BYPASS FOR DEVELOPMENT ---
    const bypassLogin = false; // Set to true to bypass login and view as learner
    if (bypassLogin) {
      console.warn("--- DEVELOPMENT MODE: Bypassing login as Learner ---");
      setUser(mockUser);
      setCurrentView('dashboard');
      setIsLoading(false);
      // Fetch course data needed for all views
      getCourses().then(setCourses);
      return; // Skip real auth listeners
    }
    // --- END: LOGIN BYPASS FOR DEVELOPMENT ---

    // Handle magic link sign-in on page load
    if (isSignInWithEmailLink(window.location.href)) {
        let email = window.localStorage.getItem('emailForSignIn');
        if (!email) {
            // This can happen if the user opens the link on a different device.
            // We can prompt the user for their email.
            email = window.prompt('Please provide your email for confirmation');
        }
        if (email) {
            signInWithEmailLink(email, window.location.href)
                .catch((error) => {
                    console.error("Sign in with email link error", error);
                    // Handle error, e.g., show a message to the user.
                    // Clear the URL to avoid the loop.
                    window.history.replaceState(null, '', window.location.pathname);
                })
                .finally(() => {
                    window.localStorage.removeItem('emailForSignIn');
                });
        }
    }

    const unsubscribeAuth = onAuthStateChangedListener(async (firebaseUser) => {
      if (firebaseUser) {
        // If it's a new user from sign-up, create their profile document first
        await createUserProfileDocument(firebaseUser);
        const userProfile = await getUserProfile(firebaseUser.uid);
        if (userProfile) {
          setUser(userProfile);
          setCurrentView(userProfile.role === UserRole.ADMIN ? 'dashboard' : 'dashboard'); // Both roles see dashboard for now
        } else {
          // Fallback if profile creation failed or is delayed
          setUser({
            id: firebaseUser.uid,
            name: firebaseUser.displayName || 'Learner',
            email: firebaseUser.email!,
            role: UserRole.LEARNER
          });
          setCurrentView('dashboard');
        }
      } else {
        setUser(null);
        setCurrentView('landing');
      }
      setIsLoading(false);
    });

    // Fetch course data
    const fetchCourses = async () => {
        const courseData = await getCourses();
        setCourses(courseData);
    };

    fetchCourses();
    
    // Cleanup subscriptions on unmount
    return () => {
        unsubscribeAuth();
    };
  }, []);

  // User-specific data loading effect
  useEffect(() => {
    let unsubscribeProgress: (() => void) | undefined;
    let unsubscribeConnection: (() => void) | undefined;

    if (user && user.id) {
        const fetchUserProgress = async () => {
            const progressData = await getUserProgress(user.id);
            setUserProgress(progressData);
        };
        fetchUserProgress();
        
        // Setup connection state listener
        unsubscribeConnection = onConnectionStateChanged(user.id, (offline) => {
            setIsOffline(offline);
        });

    } else {
      // Clear progress if user logs out
      setUserProgress({});
    }

    // Cleanup listeners
    return () => {
      if (unsubscribeProgress) unsubscribeProgress();
      if (unsubscribeConnection) unsubscribeConnection();
    };
  }, [user]);

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    setCurrentView('course');
  };

  const handleSelectModule = (module: Module) => {
    setSelectedModule(module);
    setCurrentView('module');
  };

  const handleCompleteModule = async () => {
    if (user && selectedCourse && selectedModule) {
      // Prevent duplicate completion calls
      const currentProgress = userProgress[selectedCourse.id]?.completedModules || new Set();
      if (currentProgress.has(selectedModule.id)) {
        setCurrentView('course');
        return;
      }
      
      await updateUserProgress(user.id, selectedCourse.id, selectedModule.id);
      // Refresh progress data
      const progressData = await getUserProgress(user.id);
      setUserProgress(progressData);
      setCurrentView('course');
    }
  };
  
  const handleUpdateProfile = async (data: Partial<User>) => {
      if(user) {
          await updateUserProfileInDb(user.id, data);
          // Refresh user data
          const updatedUser = await getUserProfile(user.id);
          if (updatedUser) setUser(updatedUser);
      }
  };
  
  const handleLogout = async () => {
      await logout();
      setUser(null);
      setCurrentView('login');
  };
  
  // --- START: New Auth Handler Functions ---
  const handleLogin = (email: string, password: string) => {
      return loginWithEmailAndPassword(email, password);
  }

  const handleSendSignInLink = (email: string) => {
      return sendSignInLinkToEmail(email);
  }

  const handleSignUp = async (name: string, email: string, password: string) => {
      const { user: firebaseUser } = await signUpWithEmailAndPassword(email, password);
      // Pass the name to the profile creation function
      await createUserProfileDocument(firebaseUser, { name });
  }

  const handleSocialLogin = (provider: 'google' | 'facebook' | 'apple') => {
      if (provider === 'google') {
        // Bypass for demo purposes as requested
        console.warn("--- DEMO MODE: Bypassing Google login ---");
        setUser(mockUser);
        setCurrentView('dashboard');
        // The LoginScreen expects a promise.
        return Promise.resolve();
      }
      return socialLogin(provider);
  }
  // --- END: New Auth Handler Functions ---
  
  const renderContent = () => {
    if (isLoading) {
        return <LoadingSpinner />;
    }

    switch (currentView) {
      case 'landing':
        return <LandingPage onNavigateToLogin={() => setCurrentView('login')} />;
      case 'login':
        return <LoginScreen onLogin={handleLogin} onSendSignInLink={handleSendSignInLink} onSocialLogin={handleSocialLogin} onNavigateToSignUp={() => setCurrentView('signup')} onNavigateToForgotPassword={() => setCurrentView('forgot-password')} />;
      case 'signup':
        return <SignUpScreen onSignUp={handleSignUp} onNavigateToLogin={() => setCurrentView('login')} />;
      case 'forgot-password':
        // FIX: Added ForgotPasswordScreen component to the render switch.
        return <ForgotPasswordScreen onNavigateToLogin={() => setCurrentView('login')} />;
      case 'dashboard':
        return user && <Dashboard user={user} courses={courses} userProgress={userProgress} onSelectCourse={handleSelectCourse} />;
      case 'course':
        return selectedCourse && <CourseView course={selectedCourse} userProgress={userProgress} onSelectModule={handleSelectModule} onBack={() => setCurrentView('dashboard')} onViewCertificate={() => setCurrentView('certificate')} />;
      case 'module':
        return selectedModule && <ModuleView module={selectedModule} onBack={() => setCurrentView('course')} onComplete={handleCompleteModule} />;
      case 'certificate':
        return user && selectedCourse && <CertificateView user={user} course={selectedCourse} onBack={() => setCurrentView('course')} />;
      case 'profile':
        return user && <ProfileView user={user} onBack={() => setCurrentView('dashboard')} onUpdateProfile={handleUpdateProfile} />;
      case 'image-studio':
        return <AIStudio onBack={() => setCurrentView('dashboard')} type="image" />;
      case 'video-studio':
        return <AIStudio onBack={() => setCurrentView('dashboard')} type="video" />;
      default:
        return <LandingPage onNavigateToLogin={() => setCurrentView('login')} />;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen" style={{ fontFamily: "'Inter', sans-serif" }}>
      {isOffline && (
        <div className="bg-yellow-500 text-white text-center p-2 font-semibold">
            You are currently offline. Some features may be limited.
        </div>
      )}
      {user && (currentView === 'dashboard' || currentView === 'course' || currentView === 'module' || currentView === 'certificate' || currentView === 'profile' || currentView === 'image-studio' || currentView === 'video-studio') && (
        <>
            <Header 
              user={user} 
              onLogout={handleLogout} 
              onNavigateToProfile={() => setCurrentView('profile')} 
              onNavigateToImageStudio={() => setCurrentView('image-studio')} 
              onNavigateToVideoStudio={() => setCurrentView('video-studio')}
            />
            <Chatbot user={user} />
        </>
      )}
      <main>
        {renderContent()}
      </main>
    </div>
  );
};