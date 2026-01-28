import React, { useState, useEffect } from 'react';
import { GraduationCap } from 'lucide-react';
import { AppState, StudyMaterial, QuizResult, SavedSession, FileData } from './types';
import { generateStudyMaterial, generateQuizFeedback } from './services/geminiService';
import { getHistory, saveSessionToHistory, deleteSessionFromHistory } from './services/historyService';
import InputSection from './components/InputSection';
import StudyView from './components/StudyView';
import ResultsView from './components/ResultsView';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INPUT);
  const [notes, setNotes] = useState<string>('');
  const [studyMaterial, setStudyMaterial] = useState<StudyMaterial | null>(null);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedSession[]>([]);

  // Load history on mount
  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleNotesSubmit = async (submittedNotes: string, fileData?: FileData) => {
    setNotes(submittedNotes);
    setAppState(AppState.PROCESSING_MATERIAL);
    setError(null);

    try {
      const material = await generateStudyMaterial(submittedNotes, fileData);
      setStudyMaterial(material);
      
      // Save to history automatically
      // Note: We do NOT save the binary file data to localStorage to avoid quota limits.
      // We store a reference string in 'notes' if it was a file-only upload.
      let historyNotes = submittedNotes;
      if (fileData) {
        const fileMsg = `[File Uploaded: ${fileData.fileName}]`;
        historyNotes = submittedNotes ? `${submittedNotes}\n\n${fileMsg}` : fileMsg;
      }

      const newSession: SavedSession = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        material: material,
        notes: historyNotes
      };
      
      const updatedHistory = saveSessionToHistory(newSession);
      setHistory(updatedHistory);
      
      setAppState(AppState.STUDY_AND_QUIZ);
    } catch (err: any) {
      setError(err.message || 'Failed to process notes');
      setAppState(AppState.ERROR);
    }
  };

  const handleLoadSession = (session: SavedSession) => {
    setNotes(session.notes);
    setStudyMaterial(session.material);
    setQuizResult(null); // Reset quiz results when reloading a session
    setError(null);
    setAppState(AppState.STUDY_AND_QUIZ);
  };

  const handleDeleteSession = (id: string) => {
    const updated = deleteSessionFromHistory(id);
    setHistory(updated);
  };

  const handleQuizSubmit = async (userAnswers: Record<number, number>) => {
    if (!studyMaterial) return;
    
    setAppState(AppState.PROCESSING_RESULTS);
    
    // Calculate score
    let score = 0;
    studyMaterial.quiz.forEach(q => {
      if (userAnswers[q.id] === q.correctOptionIndex) {
        score++;
      }
    });

    try {
      const feedback = await generateQuizFeedback(notes, studyMaterial.quiz, userAnswers);
      
      setQuizResult({
        score,
        total: studyMaterial.quiz.length,
        userAnswers,
        feedback
      });
      setAppState(AppState.RESULTS);
    } catch (err) {
      // Fallback if feedback fails
      setQuizResult({
        score,
        total: studyMaterial.quiz.length,
        userAnswers,
        feedback: "Unable to load personalized feedback right now, but you can review your answers below."
      });
      setAppState(AppState.RESULTS);
    }
  };

  const resetApp = () => {
    setNotes('');
    setStudyMaterial(null);
    setQuizResult(null);
    setError(null);
    setAppState(AppState.INPUT);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600 cursor-pointer" onClick={resetApp}>
            <GraduationCap size={28} />
            <span className="font-bold text-xl tracking-tight text-slate-900">StudyBuddy AI</span>
          </div>
          <div className="text-sm text-slate-500 font-medium hidden sm:block">
            {appState === AppState.INPUT && 'Step 1: Notes'}
            {(appState === AppState.PROCESSING_MATERIAL || appState === AppState.STUDY_AND_QUIZ) && 'Step 2: Learn'}
            {(appState === AppState.PROCESSING_RESULTS || appState === AppState.RESULTS) && 'Step 3: Review'}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col">
        {appState === AppState.INPUT && (
          <InputSection 
            onSubmit={handleNotesSubmit} 
            isLoading={false}
            history={history}
            onLoadSession={handleLoadSession}
            onDeleteSession={handleDeleteSession}
          />
        )}

        {appState === AppState.PROCESSING_MATERIAL && (
          <div className="flex-grow flex flex-col items-center justify-center p-8 text-center animate-pulse">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4 text-indigo-600">
               <GraduationCap className="animate-bounce" size={32} />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Analyzing your notes...</h3>
            <p className="text-slate-500 max-w-md">
              We're extracting key concepts, summarizing the content, and preparing a custom quiz for you.
            </p>
          </div>
        )}

        {appState === AppState.ERROR && (
          <div className="flex-grow flex flex-col items-center justify-center p-8 text-center">
            <div className="text-red-500 mb-4 text-5xl">:(</div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Something went wrong</h3>
            <p className="text-slate-500 mb-6">{error}</p>
            <button 
              onClick={() => setAppState(AppState.INPUT)}
              className="text-indigo-600 font-medium hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {appState === AppState.STUDY_AND_QUIZ && studyMaterial && (
          <StudyView 
            material={studyMaterial} 
            onQuizSubmit={handleQuizSubmit}
            isSubmitting={false}
          />
        )}

        {appState === AppState.PROCESSING_RESULTS && (
           <div className="flex-grow flex flex-col items-center justify-center p-8 text-center animate-pulse">
             <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4 text-emerald-600">
                <GraduationCap className="animate-spin" size={32} />
             </div>
             <h3 className="text-xl font-semibold text-slate-900 mb-2">Grading Quiz...</h3>
             <p className="text-slate-500 max-w-md">
               The AI is reviewing your answers and preparing personalized feedback.
             </p>
           </div>
        )}

        {appState === AppState.RESULTS && studyMaterial && quizResult && (
          <ResultsView 
            material={studyMaterial}
            result={quizResult}
            onReset={resetApp}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} StudyBuddy AI. Powered by Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;