// FIX: Import the React type to use React.ElementType in the Course interface.
import type React from 'react';

export enum UserRole {
  LEARNER = 'learner',
  ADMIN = 'admin',
  FACILITATOR = 'facilitator',
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  profilePicture?: string;
  bio?: string;
  location?: string;
  createdAt?: string;
}

// --- New Quiz Types ---
export type QuizQuestionType = 'mcq' | 'true-false' | 'fill-blank' | 'scenario' | 'reflection';

export interface BaseQuestion {
  id: string;
  type: QuizQuestionType;
  questionText: string;
}

export interface MCQQuestion extends BaseQuestion {
  type: 'mcq';
  options: string[];
  correctAnswer: string;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: 'true-false';
  correctAnswer: boolean;
}

export interface FillBlankQuestion extends BaseQuestion {
  type: 'fill-blank';
  correctAnswer: string;
}

export interface ScenarioQuestion extends BaseQuestion {
  type: 'scenario';
  scenario: string;
  options: string[];
  correctAnswer: string;
}

export interface ReflectionQuestion extends BaseQuestion {
  type: 'reflection';
  validationKeywords: string[]; // Keywords for AI to check for
}

export type QuizQuestion = MCQQuestion | TrueFalseQuestion | FillBlankQuestion | ScenarioQuestion | ReflectionQuestion;

export interface VideoOverlay {
  id: string;
  timestamp: number; // in seconds
  type: 'quiz' | 'prompt' | 'info';
  content: QuizQuestion | string; // QuizQuestion for 'quiz', string for others
}
// --- End New Quiz Types ---

export type InteractivePromptType = 'quiz' | 'image-gen' | 'video-gen';

export interface InteractivePrompt {
  type: InteractivePromptType;
  prompt?: string;
  questions?: QuizQuestion[];
}


export interface Module {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'video' | 'interactive' | 'flashcards' | 'podcast' | 'avatar';
  headerImageUrl?: string;
  // FIX: Added the missing 'videoUrl' property to support video modules.
  videoUrl?: string;
  podcastScript?: string;
  podcastAudioUrl?: string; // Simulated audio URL
  flashcards?: { question: string; answer: string }[];
  avatarScript?: string;
  avatarVideoUrl?: string; // Simulated avatar video URL
  introScript?: string; // Pre-written script for Bongi's TTS intro
  interactivePrompt?: InteractivePrompt;
  overlays?: VideoOverlay[]; // For video modules
  order?: number; // For manual sorting
}

export interface Course {
  id: string;
  title: string;
  description: string;
  modules: Module[];
  icon: React.ElementType | string; // Allow string for DB storage
  price: number;
  currency: string;
  videoThumbnail?: string; // Optional video background for the course card
  isPublished?: boolean; // Draft (false) vs. Live (true)
  certificateTemplate?: {
    backgroundUrl?: string;
    issuerName: string;
    issuerTitle: string;
    signatureUrl?: string;
    primaryColor?: string;
    showVerificationQR?: boolean;
  };
  seo?: {
    title: string;
    description: string;
    keywords: string[];
    slug: string;
  };
}

export interface UserProgress {
  [courseId: string]: {
    completedModules: Set<string>;
    isUnlocked?: boolean;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp?: any;
}