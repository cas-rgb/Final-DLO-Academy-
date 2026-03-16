import { User as FirebaseUser, onAuthStateChanged, signInWithEmailAndPassword, sendSignInLinkToEmail as firebaseSendSignInLink, isSignInWithEmailLink as firebaseIsSignInLink, signInWithEmailLink as firebaseSignInLink, createUserWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, runTransaction, onSnapshot, orderBy, serverTimestamp, addDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { auth, firestore, storage, googleProvider } from './firebase';
import { User, UserRole, Course, UserProgress, ChatMessage } from '../types';
import { seedCourses } from './seedData';
import { mockUser } from './mockData';
import { BookOpenIcon, GlobeAltIcon, LightBulbIcon, PresentationChartLineIcon } from '../components/icons';

// --- Mock Data Store for Demo Mode ---
const mockData = {
    progress: {} as UserProgress,
    chatHistory: [] as ChatMessage[],
    profile: { ...mockUser }
};
const mockChatListeners: ((messages: ChatMessage[]) => void)[] = [];
const LOCAL_QA_FACILITATOR_ID = 'dev-facilitator-local';
const LOCAL_QA_COURSES_STORAGE_KEY = 'dlo-dev-facilitator-courses';
const isLocalQaUser = (uid: string) => uid === mockUser.id || uid === LOCAL_QA_FACILITATOR_ID;

const iconComponentByName = {
    BookOpenIcon,
    GlobeAltIcon,
    LightBulbIcon,
    PresentationChartLineIcon,
} as const;

const getStoredIconName = (icon: Course['icon']) => {
    if (typeof icon === 'string') {
        return icon;
    }

    const matchedEntry = Object.entries(iconComponentByName).find(([, component]) => component === icon);
    return matchedEntry?.[0] || 'BookOpenIcon';
};

const sanitizeKnownEncodingArtifacts = (value: string | undefined) => {
    if (!value) {
        return value || '';
    }

    return value
        .replace(/ðŸ“„\s*/g, 'PDF ')
        .replace(/ðŸ˜‚\s*/g, '')
        .replace(/â€¢/g, '|');
};

const normalizeProgressMap = (data: Record<string, any> | undefined): UserProgress => {
    const progress: UserProgress = {};

    if (!data) {
        return progress;
    }

    for (const courseId in data) {
        progress[courseId] = {
            completedModules: new Set(data[courseId]?.completedModules || []),
            isUnlocked: Boolean(data[courseId]?.isUnlocked),
        };
    }

    return progress;
};

const normalizeModuleRecord = (module: any) => ({
    ...module,
    title: sanitizeKnownEncodingArtifacts(module?.title || ''),
    content: sanitizeKnownEncodingArtifacts(module?.content || ''),
    headerImageUrl: module?.headerImageUrl || '',
    podcastScript: sanitizeKnownEncodingArtifacts(module?.podcastScript || ''),
    avatarScript: sanitizeKnownEncodingArtifacts(module?.avatarScript || ''),
    flashcards: Array.isArray(module?.flashcards) ? module.flashcards : [],
    overlays: Array.isArray(module?.overlays) ? module.overlays : [],
});

const normalizeCourseRecord = (course: Course): Course => ({
    ...course,
    title: sanitizeKnownEncodingArtifacts(course.title || ''),
    description: sanitizeKnownEncodingArtifacts(course.description || ''),
    modules: Array.isArray(course.modules) ? course.modules.map(normalizeModuleRecord) : [],
    icon: typeof course.icon === 'string' && course.icon in iconComponentByName
        ? iconComponentByName[course.icon as keyof typeof iconComponentByName]
        : course.icon,
    isPublished: course.isPublished ?? true,
});

const readLocalQaCourses = (): Course[] => {
    const storedCourses = window.localStorage.getItem(LOCAL_QA_COURSES_STORAGE_KEY);
    if (!storedCourses) {
        const seededCourses = seedCourses.map(normalizeCourseRecord);
        window.localStorage.setItem(
            LOCAL_QA_COURSES_STORAGE_KEY,
            JSON.stringify(seededCourses.map((course) => ({ ...course, icon: getStoredIconName(course.icon) })))
        );
        return seededCourses;
    }

    try {
        const parsedCourses = JSON.parse(storedCourses) as Course[];
        return Array.isArray(parsedCourses) ? parsedCourses.map(normalizeCourseRecord) : seedCourses.map(normalizeCourseRecord);
    } catch (error) {
        console.error('Failed to read local QA courses, resetting store:', error);
        const seededCourses = seedCourses.map(normalizeCourseRecord);
        window.localStorage.setItem(
            LOCAL_QA_COURSES_STORAGE_KEY,
            JSON.stringify(seededCourses.map((course) => ({ ...course, icon: getStoredIconName(course.icon) })))
        );
        return seededCourses;
    }
};

const writeLocalQaCourses = (courses: Course[]) => {
    const serializedCourses = courses.map((course) => ({
        ...normalizeCourseRecord(course),
        icon: getStoredIconName(course.icon),
    }));
    window.localStorage.setItem(LOCAL_QA_COURSES_STORAGE_KEY, JSON.stringify(serializedCourses));
};

const hasLocalQaCourseStore = () => Boolean(window.localStorage.getItem(LOCAL_QA_COURSES_STORAGE_KEY));


// --- Authentication ---

export const onAuthStateChangedListener = (callback: (user: FirebaseUser | null) => void) =>
    onAuthStateChanged(auth, callback);

export const loginWithEmailAndPassword = async (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
};

// --- START: New Passwordless Sign-In Functions ---
export const sendSignInLinkToEmail = (email: string) => {
    const actionCodeSettings = {
        // This URL must be whitelisted in the Firebase Console.
        url: window.location.href,
        handleCodeInApp: true,
    };
    // We save the email locally to retrieve it when the user returns.
    window.localStorage.setItem('emailForSignIn', email);
    return firebaseSendSignInLink(auth, email, actionCodeSettings);
};

export const isSignInWithEmailLink = (url: string) => {
    return firebaseIsSignInLink(auth, url);
};

export const signInWithEmailLink = (email: string, url: string) => {
    return firebaseSignInLink(auth, email, url);
};
// --- END: New Passwordless Sign-In Functions ---

export const signUpWithEmailAndPassword = async (email: string, password: string, name: string) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    // Create the user profile immediately with the provided name
    await createUserProfileDocument(result.user, { name });
    return result;
};

export const socialLogin = (provider: 'google' | 'facebook' | 'apple') => {
    switch (provider) {
        case 'google':
            return signInWithPopup(auth, googleProvider);
        // Add cases for other providers here
        default:
            throw new Error('Unsupported social login provider');
    }
};

export const logout = () => signOut(auth);

// --- User Profile Management ---

export const createUserProfileDocument = async (userAuth: FirebaseUser, additionalData: Partial<User> = {}) => {
    if (!userAuth) return;

    const userRef = doc(firestore, `users/${userAuth.uid}`);
    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) {
        const { displayName, email, photoURL } = userAuth;

        try {
            await setDoc(userRef, {
                id: userAuth.uid,
                name: additionalData.name || displayName || 'New Learner',
                email: email!,
                role: UserRole.LEARNER,
                profilePicture: additionalData.profilePicture || photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(additionalData.name || displayName || 'N A')}&background=c59931&color=fff&size=128`,
                bio: additionalData.bio || 'New learner at DLO Academy.',
                location: additionalData.location || 'Not specified',
                createdAt: serverTimestamp(),
                ...additionalData
            });
        } catch (error) {
            console.error("Error creating user profile in Firestore:", error);
        }
    }
    return userRef;
};

export const getUserProfile = async (uid: string): Promise<User | null> => {
    if (uid === mockUser.id) {
        return mockData.profile;
    }
    if (uid === LOCAL_QA_FACILITATOR_ID) {
        return {
            id: LOCAL_QA_FACILITATOR_ID,
            name: 'Local Facilitator',
            email: 'facilitator.local@dlo.dev',
            role: UserRole.FACILITATOR,
            profilePicture: 'https://ui-avatars.com/api/?name=Local+Facilitator&background=0f172a&color=fff',
            bio: 'Local-only facilitator session for QA.',
            location: 'Local QA',
        };
    }
    const userRef = doc(firestore, `users/${uid}`);
    const snapshot = await getDoc(userRef);
    if (snapshot.exists()) {
        return snapshot.data() as User;
    }
    return null;
};

export const updateUserProfile = async (uid: string, data: Partial<User>) => {
    if (uid === mockUser.id) {
        mockData.profile = { ...mockData.profile, ...data };
        return;
    }
    if (uid === LOCAL_QA_FACILITATOR_ID) {
        return;
    }
    const userRef = doc(firestore, `users/${uid}`);
    return updateDoc(userRef, data);
};

export const onConnectionStateChanged = (uid: string, callback: (isOffline: boolean) => void): (() => void) => {
    if (isLocalQaUser(uid)) {
        callback(false); // Demo mode is always "online"
        return () => { }; // Return a no-op unsubscribe function
    }
    const userRef = doc(firestore, `users/${uid}`);
    const unsubscribe = onSnapshot(
        userRef,
        { includeMetadataChanges: true },
        (snapshot) => {
            callback(snapshot.metadata.fromCache);
        },
        (error) => {
            console.error("Connection state listener failed:", error);
            // In case of a listener error, assume we are offline.
            callback(true);
        }
    );
    return unsubscribe;
};

// --- Course Data ---

export const getCourses = async (options?: { includeDrafts?: boolean }): Promise<Course[]> => {
    const includeDrafts = options?.includeDrafts ?? false;

    if (window.localStorage.getItem('dlo-dev-facilitator-session') || hasLocalQaCourseStore()) {
        const fallbackCourses = readLocalQaCourses();
        return includeDrafts ? fallbackCourses : fallbackCourses.filter(course => course.isPublished !== false);
    }

    try {
        const coursesCollection = collection(firestore, 'courses');
        const snapshot = await getDocs(coursesCollection);

        if (!snapshot.empty) {
            const courses = snapshot.docs.map(doc => normalizeCourseRecord({
                id: doc.id,
                ...doc.data()
            } as Course));
            return includeDrafts ? courses : courses.filter(course => course.isPublished !== false);
        }

        // Fallback to seed data if Firestore is empty or unreachable
        const fallbackCourses = seedCourses.map(normalizeCourseRecord);
        return includeDrafts ? fallbackCourses : fallbackCourses.filter(course => course.isPublished !== false);
    } catch (error) {
        console.error("Error fetching courses from Firestore, using seed data:", error);
        const fallbackCourses = seedCourses.map(normalizeCourseRecord);
        return includeDrafts ? fallbackCourses : fallbackCourses.filter(course => course.isPublished !== false);
    }
};

export const saveCourse = async (course: Course) => {
    if (window.localStorage.getItem('dlo-dev-facilitator-session')) {
        const existingCourses = readLocalQaCourses();
        const nextCourse = {
            ...normalizeCourseRecord(course),
            isPublished: course.isPublished ?? false,
            updatedAt: new Date().toISOString() as any,
        };
        const nextCourses = existingCourses.some((existingCourse) => existingCourse.id === nextCourse.id)
            ? existingCourses.map((existingCourse) => existingCourse.id === nextCourse.id ? nextCourse : existingCourse)
            : [nextCourse, ...existingCourses];
        writeLocalQaCourses(nextCourses);
        return;
    }

    const courseRef = doc(firestore, `courses/${course.id}`);
    // Extract metadata to save, ensuring icon is a string if it's not a React component
    const courseData = {
        ...course,
        title: sanitizeKnownEncodingArtifacts(course.title || ''),
        description: sanitizeKnownEncodingArtifacts(course.description || ''),
        modules: (course.modules || []).map((module) => ({
            ...module,
            title: sanitizeKnownEncodingArtifacts(module.title || ''),
            content: sanitizeKnownEncodingArtifacts(module.content || ''),
            headerImageUrl: module.headerImageUrl || '',
            podcastScript: sanitizeKnownEncodingArtifacts(module.podcastScript || ''),
            avatarScript: sanitizeKnownEncodingArtifacts(module.avatarScript || ''),
            flashcards: Array.isArray(module.flashcards) ? module.flashcards : [],
            overlays: Array.isArray(module.overlays) ? module.overlays : [],
        })),
        isPublished: course.isPublished ?? false,
        updatedAt: serverTimestamp()
    };

    // Remove complex icon objects if they are passed (they should be strings or IDs for storage)
    courseData.icon = getStoredIconName(course.icon);

    return setDoc(courseRef, courseData, { merge: true });
};

export const deleteCourse = async (courseId: string) => {
    if (window.localStorage.getItem('dlo-dev-facilitator-session')) {
        const existingCourses = readLocalQaCourses();
        writeLocalQaCourses(existingCourses.filter((course) => course.id !== courseId));
        return;
    }
    const courseRef = doc(firestore, `courses/${courseId}`);
    return deleteDoc(courseRef);
};

// --- File Uploads ---

export const uploadFile = (
    file: File,
    path: string,
    onProgress?: (progress: number) => void
): Promise<string> => {
    return new Promise((resolve, reject) => {
        const storageRef = ref(storage, path);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on(
            'state_changed',
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                onProgress?.(progress);
            },
            (error) => reject(error),
            async () => {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                resolve(downloadURL);
            }
        );
    });
};

// --- User Progress ---

export const getUserProgress = async (userId: string): Promise<UserProgress> => {
    if (userId === mockUser.id) {
        return mockData.progress;
    }
    if (userId === LOCAL_QA_FACILITATOR_ID) {
        return {};
    }
    const progressRef = doc(firestore, `progress/${userId}`);
    const snapshot = await getDoc(progressRef);
    if (snapshot.exists()) {
        return normalizeProgressMap(snapshot.data());
    }
    return {};
};

export const updateUserProgress = async (userId: string, courseId: string, moduleId: string) => {
    if (userId === mockUser.id) {
        const progress = mockData.progress[courseId] || { completedModules: new Set() };
        progress.completedModules.add(moduleId);
        mockData.progress[courseId] = progress;
        return;
    }
    if (userId === LOCAL_QA_FACILITATOR_ID) {
        return;
    }
    const progressRef = doc(firestore, `progress/${userId}`);

    // Use a transaction to safely update the progress document
    return runTransaction(firestore, async (transaction) => {
        const progressDoc = await transaction.get(progressRef);
        if (!progressDoc.exists()) {
            // If no progress doc exists, create one
            transaction.set(progressRef, {
                [courseId]: { completedModules: [moduleId] }
            });
        } else {
            // If it exists, update it
            const data = progressDoc.data();
            const courseProgress = data[courseId] || { completedModules: [] };
            if (!courseProgress.completedModules.includes(moduleId)) {
                courseProgress.completedModules.push(moduleId);
                transaction.update(progressRef, {
                    [courseId]: courseProgress
                });
            }
        }
    });
};

export const unlockCourseInDb = async (userId: string, courseId: string) => {
    if (userId === mockUser.id) {
        const progress = mockData.progress[courseId] || { completedModules: new Set() };
        mockData.progress[courseId] = { ...progress, isUnlocked: true };
        return;
    }
    if (userId === LOCAL_QA_FACILITATOR_ID) {
        return;
    }
    const progressRef = doc(firestore, `progress/${userId}`);

    return runTransaction(firestore, async (transaction) => {
        const progressDoc = await transaction.get(progressRef);
        if (!progressDoc.exists()) {
            transaction.set(progressRef, {
                [courseId]: { completedModules: [], isUnlocked: true }
            });
        } else {
            const data = progressDoc.data();
            const courseProgress = data[courseId] || { completedModules: [] };
            transaction.update(progressRef, {
                [courseId]: { ...courseProgress, isUnlocked: true }
            });
        }
    });
};

export const getAllLearners = async (): Promise<User[]> => {
    if (window.localStorage.getItem('dlo-dev-facilitator-session')) {
        return [
            mockUser,
            {
                id: 'mock-user-456',
                name: 'Thandi Mokoena',
                role: UserRole.LEARNER,
                email: 'thandi@example.com',
                profilePicture: 'https://ui-avatars.com/api/?name=Thandi+Mokoena&background=2563eb&color=fff&size=128',
                bio: 'Community energy learner.',
                location: 'Pretoria, South Africa',
            }
        ];
    }
    try {
        const usersCollection = collection(firestore, 'users');
        const q = query(usersCollection, where('role', '==', UserRole.LEARNER));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => doc.data() as User);
    } catch (error) {
        console.error("Error fetching learners:", error);
        return [];
    }
};

export const getAllProgress = async (): Promise<Record<string, UserProgress>> => {
    if (window.localStorage.getItem('dlo-dev-facilitator-session')) {
        return {
            [mockUser.id]: {
                'course-jet-101': {
                    completedModules: new Set(['jet-m0-welcome', 'jet-m1-intro']),
                    isUnlocked: true,
                }
            },
            'mock-user-456': {
                'course-jet-101': {
                    completedModules: new Set(),
                    isUnlocked: true,
                }
            }
        };
    }
    try {
        const progressCollection = collection(firestore, 'progress');
        const snapshot = await getDocs(progressCollection);
        const allProgress: Record<string, UserProgress> = {};

        snapshot.forEach(doc => {
            const userId = doc.id;
            allProgress[userId] = normalizeProgressMap(doc.data());
        });

        return allProgress;
    } catch (error) {
        console.error("Error fetching all progress:", error);
        return {};
    }
};

// --- Chat History ---

export const onChatHistoryChanged = (
    userId: string,
    callback: (messages: ChatMessage[]) => void
): (() => void) => {
    if (userId === mockUser.id) {
        mockChatListeners.push(callback);
        callback(mockData.chatHistory);
        return () => { // unsubscribe
            const index = mockChatListeners.indexOf(callback);
            if (index > -1) mockChatListeners.splice(index, 1);
        };
    }
    const chatHistoryCollection = collection(firestore, `users/${userId}/chatHistory`);
    const q = query(chatHistoryCollection, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q,
        (snapshot) => {
            const messages = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as { role: 'user' | 'model'; text: string; timestamp: any }),
            }));
            callback(messages);
        },
        (error) => {
            console.error("Chat history listener failed:", error);
            callback([]); // return empty on error
        }
    );
    return unsubscribe;
};

export const addChatMessage = async (
    userId: string,
    message: { role: 'user' | 'model'; text: string }
) => {
    if (userId === mockUser.id) {
        const newMessage: ChatMessage = {
            id: `mock-${Date.now()}`,
            ...message,
            timestamp: new Date()
        };
        mockData.chatHistory.push(newMessage);
        // Notify all active listeners
        mockChatListeners.forEach(listener => listener([...mockData.chatHistory]));
        return;
    }
    if (!userId) return;
    const chatHistoryRef = collection(firestore, `users/${userId}/chatHistory`);
    try {
        await addDoc(chatHistoryRef, {
            ...message,
            timestamp: serverTimestamp(),
        });
    } catch (error) {
        console.error("Error adding chat message:", error);
    }
};
