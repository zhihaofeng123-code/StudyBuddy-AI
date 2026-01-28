import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Book, HelpCircle, ArrowRight } from 'lucide-react';
import { StudyMaterial, QuizQuestion } from '../types';
import Button from './Button';

interface StudyViewProps {
  material: StudyMaterial;
  onQuizSubmit: (answers: Record<number, number>) => void;
  isSubmitting: boolean;
}

const StudyView: React.FC<StudyViewProps> = ({ material, onQuizSubmit, isSubmitting }) => {
  const [activeTab, setActiveTab] = useState<'review' | 'quiz'>('review');
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const handleOptionSelect = (questionId: number, optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const isQuizComplete = material.quiz.length > 0 && 
    Object.keys(answers).length === material.quiz.length;

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="text-center mb-8 animate-fade-in">
        <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold tracking-wide uppercase mb-3">
          Topic
        </span>
        <h2 className="text-3xl font-bold text-slate-900">{material.topic}</h2>
      </div>

      {/* Tab Navigation */}
      <div className="flex justify-center mb-8">
        <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 inline-flex">
          <button
            onClick={() => setActiveTab('review')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'review' 
                ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Book size={18} />
            Review Notes
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'quiz' 
                ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <HelpCircle size={18} />
            Take Quiz
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 animate-fade-in">
        {activeTab === 'review' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-indigo-500 rounded-full block"></span>
                Summary
              </h3>
              <p className="text-slate-700 leading-relaxed text-lg whitespace-pre-line">
                {material.summary}
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <span className="w-1 h-6 bg-emerald-500 rounded-full block"></span>
                Key Concepts
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {material.keyConcepts.map((concept, idx) => (
                  <div key={idx} className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-start gap-3">
                    <div className="mt-1 min-w-[20px]">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">
                        {idx + 1}
                      </div>
                    </div>
                    <p className="text-slate-700 font-medium">{concept}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4">
               <Button onClick={() => setActiveTab('quiz')}>
                  Ready for Quiz <ArrowRight size={18} className="ml-2" />
               </Button>
            </div>
          </div>
        )}

        {activeTab === 'quiz' && (
          <div className="space-y-8">
            <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg mb-6">
              <h3 className="text-xl font-bold mb-2">Knowledge Check</h3>
              <p className="text-indigo-100">
                Answer these 5 questions to test your understanding. You won't see the results until you submit.
              </p>
            </div>

            <div className="space-y-6">
              {material.quiz.map((q, index) => (
                <div key={q.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-50 bg-slate-50/50">
                    <span className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-1 block">
                      Question {index + 1} of {material.quiz.length}
                    </span>
                    <h4 className="text-lg font-semibold text-slate-900">{q.question}</h4>
                  </div>
                  <div className="p-4 space-y-2">
                    {q.options.map((option, optIdx) => {
                      const isSelected = answers[q.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleOptionSelect(q.id, optIdx)}
                          className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-3 group ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50/50'
                              : 'border-transparent bg-slate-50 hover:bg-slate-100'
                          }`}
                        >
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                            isSelected 
                              ? 'border-indigo-600 bg-indigo-600' 
                              : 'border-slate-300 group-hover:border-slate-400'
                          }`}>
                            {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                          </div>
                          <span className={`text-base ${isSelected ? 'text-indigo-900 font-medium' : 'text-slate-700'}`}>
                            {option}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="sticky bottom-6 bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50 flex justify-between items-center">
              <div className="text-slate-600 text-sm font-medium">
                {Object.keys(answers).length} of {material.quiz.length} answered
              </div>
              <Button 
                onClick={() => onQuizSubmit(answers)}
                disabled={!isQuizComplete || isSubmitting}
                className="shadow-lg shadow-indigo-500/30"
              >
                {isSubmitting ? 'Evaluating...' : 'Submit Quiz'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudyView;