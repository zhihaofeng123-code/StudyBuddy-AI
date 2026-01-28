import React from 'react';
import { StudyMaterial, QuizResult } from '../types';
import { CheckCircle, XCircle, RefreshCw, Award, BookOpen } from 'lucide-react';
import Button from './Button';

interface ResultsViewProps {
  material: StudyMaterial;
  result: QuizResult;
  onReset: () => void;
}

const ResultsView: React.FC<ResultsViewProps> = ({ material, result, onReset }) => {
  const percentage = Math.round((result.score / result.total) * 100);
  
  let gradeColor = 'text-red-600 bg-red-100';
  let gradeMessage = 'Keep practicing!';
  
  if (percentage >= 80) {
    gradeColor = 'text-emerald-600 bg-emerald-100';
    gradeMessage = 'Excellent work!';
  } else if (percentage >= 60) {
    gradeColor = 'text-amber-600 bg-amber-100';
    gradeMessage = 'Good effort!';
  }

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-12 animate-fade-in">
      {/* Score Header */}
      <div className="text-center mb-12">
        <div className="inline-block mb-4">
           <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold ${gradeColor}`}>
             {percentage}%
           </div>
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">{gradeMessage}</h2>
        <p className="text-slate-600">You got {result.score} out of {result.total} questions correct.</p>
      </div>

      {/* AI Feedback Section */}
      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-8 border border-indigo-100 shadow-sm mb-12">
        <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center gap-2">
          <Award className="text-indigo-600" />
          AI Tutor Feedback
        </h3>
        <p className="text-slate-800 leading-relaxed">
          {result.feedback}
        </p>
      </div>

      {/* Detailed Review */}
      <div className="space-y-8 mb-12">
        <h3 className="text-xl font-bold text-slate-900 border-b pb-4">Detailed Review</h3>
        
        {material.quiz.map((q, index) => {
          const userAnswer = result.userAnswers[q.id];
          const isCorrect = userAnswer === q.correctOptionIndex;
          
          return (
            <div key={q.id} className={`rounded-xl border-l-4 p-6 shadow-sm border-t border-r border-b ${
              isCorrect ? 'border-l-emerald-500 bg-white' : 'border-l-red-500 bg-white'
            }`}>
              <div className="flex items-start gap-4">
                <div className="mt-1 flex-shrink-0">
                  {isCorrect ? (
                    <CheckCircle className="text-emerald-500" size={24} />
                  ) : (
                    <XCircle className="text-red-500" size={24} />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-slate-900 font-medium text-lg mb-4">{q.question}</p>
                  
                  <div className="space-y-3">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = userAnswer === optIdx;
                      const isCorrectOpt = q.correctOptionIndex === optIdx;
                      
                      let style = "bg-slate-50 text-slate-500 border-transparent";
                      if (isCorrectOpt) style = "bg-emerald-50 text-emerald-800 border-emerald-200 font-medium";
                      else if (isSelected && !isCorrectOpt) style = "bg-red-50 text-red-800 border-red-200";

                      return (
                        <div key={optIdx} className={`px-4 py-3 rounded-lg border text-sm flex items-center justify-between ${style}`}>
                          <span>{opt}</span>
                          {isCorrectOpt && <span className="text-xs font-bold uppercase tracking-wide">Correct Answer</span>}
                          {isSelected && !isCorrectOpt && <span className="text-xs font-bold uppercase tracking-wide">Your Answer</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-center gap-4">
        <Button variant="secondary" onClick={onReset}>
          <RefreshCw size={18} className="mr-2" />
          Start New Session
        </Button>
      </div>
    </div>
  );
};

export default ResultsView;