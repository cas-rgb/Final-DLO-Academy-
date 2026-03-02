import React from 'react';
import { useNavigate, Outlet, Navigate } from 'react-router-dom';
import { Header } from './Header';
import { Chatbot } from './Chatbot';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export const ProtectedLayout: React.FC = () => {
    const { user } = useAuth();
    const { courses, userProgress } = useData();
    const navigate = useNavigate();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 flex-col">
            <Header />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col transition-all duration-300 w-full overflow-hidden">
                <main className="flex-1 overflow-y-auto scroll-smooth">
                    <Outlet />
                </main>
            </div>

            <Chatbot user={user} courses={courses} userProgress={userProgress} />
        </div>
    );
};
