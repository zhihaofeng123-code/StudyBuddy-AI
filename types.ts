export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctOptionIndex: number;
}

export interface StudyMaterial {
  topic: string; // Auto-generated title
  summary: string;
  keyConcepts: string[];
  quiz: QuizQuestion[];
}

export interface QuizResult {
  score: number;
  total: number;
  userAnswers: Record<number, number>; // questionId -> selectedOptionIndex
  feedback: string;
}

export interface SavedSession {
  id: string;
  timestamp: number;
  material: StudyMaterial;
  notes: string;
}

export interface FileData {
  mimeType: string;
  data: string; // base64 encoded string
  fileName: string;
}

export enum AppState {
  INPUT = 'INPUT',
  PROCESSING_MATERIAL = 'PROCESSING_MATERIAL',
  STUDY_AND_QUIZ = 'STUDY_AND_QUIZ',
  PROCESSING_RESULTS = 'PROCESSING_RESULTS',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}
