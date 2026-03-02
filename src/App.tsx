import React from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useData } from './context/DataContext';
import { ProtectedLayout } from './components/ProtectedLayout';
import { LoadingSpinner } from './components/LoadingSpinner';

// Page Imports
// Page Imports - Lazy Loading
const LandingPage = React.lazy(() => import('./pages/LandingPage'));
const LoginScreen = React.lazy(() => import('./pages/auth/LoginScreen'));
const SignUpScreen = React.lazy(() => import('./pages/auth/SignUpScreen'));
const ForgotPasswordScreen = React.lazy(() => import('./pages/auth/ForgotPasswordScreen'));

const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const CourseView = React.lazy(() => import('./pages/CourseView'));
const ModuleView = React.lazy(() => import('./pages/ModuleView'));
const CertificateView = React.lazy(() => import('./pages/CertificateView'));
const ProfileView = React.lazy(() => import('./pages/ProfileView'));
const AIStudio = React.lazy(() => import('./pages/AIStudio'));
const LegalPage = React.lazy(() => import('./pages/LegalPage'));

// Facilitator Backend Portal
const FacilitatorLogin = React.lazy(() => import('./pages/facilitator/FacilitatorLogin'));
const FacilitatorDashboard = React.lazy(() => import('./pages/facilitator/FacilitatorDashboard'));
const CourseEditor = React.lazy(() => import('./pages/facilitator/CourseEditor'));
const StudentAnalytics = React.lazy(() => import('./pages/facilitator/StudentAnalytics'));

export const App: React.FC = () => {
    const { user, loading } = useAuth();
    // We can use data loading state specifically if we want to block the whole app, 
    // but usually better to let individual pages handle data loading or ProtectedLayout.
    // const { isLoading: dataLoading } = useData(); 
    const navigate = useNavigate();
    const location = useLocation();

    // Redirect logic
    React.useEffect(() => {
        if (!loading && user && ['/', '/login', '/signup', '/forgot-password'].includes(location.pathname)) {
            navigate('/dashboard');
        }
    }, [user, loading, location.pathname, navigate]);


    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <React.Suspense fallback={<LoadingSpinner />}>
            <Routes>
                {/* Public Student Routes */}
                <Route path="/" element={<LandingPage onNavigateToLogin={() => navigate('/login')} />} />
                <Route path="/login" element={<LoginScreen />} />
                <Route path="/signup" element={<SignUpScreen />} />
                <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
                <Route path="/legal" element={<LegalPage />} />

                {/* Facilitator Portal Silo (Completely separate from student layout/auth) */}
                <Route path="/facilitator/portal" element={<FacilitatorLogin />} />
                <Route path="/facilitator/dashboard" element={<FacilitatorDashboard />} />
                <Route path="/facilitator/course-editor/:courseId?" element={<CourseEditor />} />
                <Route path="/facilitator/analytics" element={<StudentAnalytics />} />

                {/* Protected Student Routes */}
                <Route element={<ProtectedLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/profile" element={<ProfileView />} />
                    <Route path="/course/:courseId" element={<CourseView />} />
                    <Route path="/course/:courseId/module/:moduleId" element={<ModuleView />} />
                    <Route path="/course/:courseId/certificate" element={<CertificateView />} />
                    <Route path="/ai-studio" element={<AIStudio onBack={() => navigate('/dashboard')} />} />
                </Route>

                {/* Catch all */}
                <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} />} />
            </Routes>
        </React.Suspense>
    );
};
