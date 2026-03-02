import { User as FirebaseUser, onAuthStateChanged, signInWithEmailAndPassword, sendSignInLinkToEmail as firebaseSendSignInLink, isSignInWithEmailLink as firebaseIsSignInLink, signInWithEmailLink as firebaseSignInLink, createUserWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, runTransaction, onSnapshot, orderBy, serverTimestamp, addDoc } from 'firebase/firestore';
import { auth, firestore, googleProvider } from './firebase';
import { User, UserRole, Course, UserProgress, ChatMessage } from '../types';
import { seedCourses } from './seedData';
import { mockUser } from './mockData';

// --- Mock Data Store for Demo Mode ---
const mockData = {
  progress: {} as UserProgress,
  chatHistory: [] as ChatMessage[],
  profile: { ...mockUser }
};
const mockChatListeners: ((messages: ChatMessage[]) => void)[] = [];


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

export const signUpWithEmailAndPassword = async (email: string, password: string) => {
  return createUserWithEmailAndPassword(auth, email, password);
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
  const userRef = doc(firestore, `users/${uid}`);
  return updateDoc(userRef, data);
};

export const onConnectionStateChanged = (uid: string, callback: (isOffline: boolean) => void): (() => void) => {
  if (uid === mockUser.id) {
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

export const getCourses = async (): Promise<Course[]> => {
  // FIX: To resolve Firestore connection errors and enable a seamless demo experience,
  // this function now serves course data directly from the local `seedData.ts` file,
  // bypassing the need for a live database connection for course content.
  return Promise.resolve(seedCourses);
};

// --- User Progress ---

export const getUserProgress = async (userId: string): Promise<UserProgress> => {
  if (userId === mockUser.id) {
    return mockData.progress;
  }
  const progressRef = doc(firestore, `progress/${userId}`);
  const snapshot = await getDoc(progressRef);
  if (snapshot.exists()) {
    const data = snapshot.data();
    const progress: UserProgress = {};
    if (data) {
      for (const courseId in data) {
        // Firestore stores completed modules as an array, convert it back to a Set
        progress[courseId] = {
          completedModules: new Set(data[courseId].completedModules || [])
        };
      }
    }
    return progress;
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
      const currentProgress = progressDoc.data() || {};
      const courseModules: string[] = currentProgress[courseId]?.completedModules || [];
      if (!courseModules.includes(moduleId)) {
        courseModules.push(moduleId);
      }
      // Use dot notation for updating nested fields
      transaction.update(progressRef, {
        [`${courseId}.completedModules`]: courseModules
      });
    }
  });
};

export const unlockCourseInDb = async (userId: string, courseId: string) => {
  if (userId === mockUser.id) {
    const progress = mockData.progress[courseId] || { completedModules: new Set() };
    progress.isUnlocked = true;
    mockData.progress[courseId] = progress;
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
      transaction.update(progressRef, {
        [`${courseId}.isUnlocked`]: true
      });
    }
  });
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