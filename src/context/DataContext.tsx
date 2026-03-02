import React, { createContext, useContext, useEffect, useState } from 'react';
import { Course, UserProgress } from '../types';
import {
    getCourses,
    getUserProgress,
    updateUserProgress as updateUserProgressInDb,
    onConnectionStateChanged,
} from '../services/databaseService';
import { seedCourses } from '../services/seedData';
import { useAuth } from './AuthContext';

interface DataContextType {
    courses: Course[];
    userProgress: UserProgress;
    isLoading: boolean;
    isOffline: boolean;
    completeModule: (courseId: string, moduleId: string) => Promise<void>;
    refreshData: () => Promise<void>;
    unlockCourse: (courseId: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [courses, setCourses] = useState<Course[]>(seedCourses);
    const [userProgress, setUserProgress] = useState<UserProgress>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isOffline, setIsOffline] = useState(false);

    useEffect(() => {
        const unsubscribeConnection = onConnectionStateChanged(user?.uid || 'guest', setIsOffline);
        return () => unsubscribeConnection();
    }, [user]);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const coursesData = await getCourses();
                if (coursesData && coursesData.length > 0) {
                    setCourses(coursesData);
                }

                if (user) {
                    const progressData = await getUserProgress(user.uid);
                    if (progressData) {
                        setUserProgress(progressData);
                    }
                } else {
                    setUserProgress({});
                }
            } catch (error) {
                console.error("Error loading data:", error);
                setIsOffline(true);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [user]);

    const completeModule = async (courseId: string, moduleId: string) => {
        if (!user) return;

        // Optimistic Update
        setUserProgress(prev => {
            const courseProgress = prev[courseId] || { completedModules: new Set() };
            const newCompletedModules = new Set(courseProgress.completedModules);
            newCompletedModules.add(moduleId);
            return {
                ...prev,
                [courseId]: { ...courseProgress, completedModules: newCompletedModules }
            };
        });

        try {
            await updateUserProgressInDb(user.uid, courseId, moduleId);
        } catch (error) {
            console.error("Failed to save progress:", error);
        }
    };

    const refreshData = async () => {
        const coursesData = await getCourses();
        setCourses(coursesData);
    };

    const unlockCourse = async (courseId: string) => {
        if (!user) return;

        // Optimistic Update
        setUserProgress(prev => {
            const courseProgress = prev[courseId] || { completedModules: new Set() };
            return {
                ...prev,
                [courseId]: { ...courseProgress, isUnlocked: true }
            };
        });

        try {
            // We need to import unlockCourseInDb from databaseService
            // But since I can't easily add the import in this same replace_file_content block if it's far away,
            // I will assume I will add the import in a separate step or check if I can just call it if I exported it.
            // Wait, I need to add the import string too.
            // Let's do the implementation first.
            const { unlockCourseInDb } = await import('../services/databaseService');
            await unlockCourseInDb(user.uid, courseId);
        } catch (error) {
            console.error("Failed to unlock course:", error);
        }
    };

    const value = {
        courses,
        userProgress,
        isLoading,
        isOffline,
        completeModule,
        refreshData,
        unlockCourse
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};
