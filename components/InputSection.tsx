import React, { useState, useRef } from 'react';
import { BookOpen, Sparkles, Clock, Trash2, Upload, FileText, X, Image as ImageIcon } from 'lucide-react';
import Button from './Button';
import { SavedSession, FileData } from '../types';

interface InputSectionProps {
  onSubmit: (notes: string, file?: FileData) => void;
  isLoading: boolean;
  history: SavedSession[];
  onLoadSession: (session: SavedSession) => void;
  onDeleteSession: (id: string) => void;
}

const InputSection: React.FC<InputSectionProps> = ({ 
  onSubmit, 
  isLoading, 
  history, 
  onLoadSession, 
  onDeleteSession 
}) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<FileData | undefined>(undefined);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (selectedFile: File) => {
    // Validate file type
    const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/heic'];
    if (!validTypes.includes(selectedFile.type)) {
      alert("Please upload a PDF or an Image file (PNG, JPEG, WEBP).");
      return;
    }

    // Limit size (e.g., 10MB) to prevent browser crash on read
    if (selectedFile.size > 10 * 1024 * 1024) {
      alert("File is too large. Please upload a file smaller than 10MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      // result is "data:mime;base64,......"
      // we need to extract the base64 part
      const base64Data = result.split(',')[1];
      
      setFile({
        mimeType: selectedFile.type,
        data: base64Data,
        fileName: selectedFile.name
      });
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length > 10 || file) {
      onSubmit(text, file);
    }
  };

  const removeFile = () => {
    setFile(undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 mb-4">
          <BookOpen size={32} />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Turn Notes into Knowledge
        </h2>
        <p className="mt-4 text-lg text-slate-600">
          Upload your PDFs, class slides, or paste your notes below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* File Upload Area */}
            <div 
              className={`relative border-2 border-dashed rounded-2xl transition-all duration-200 ease-in-out p-8 text-center cursor-pointer ${
                dragActive 
                  ? "border-indigo-500 bg-indigo-50" 
                  : file 
                    ? "border-emerald-200 bg-emerald-50/30" 
                    : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => !file && fileInputRef.current?.click()}
            >
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                onChange={handleFileChange}
                accept="application/pdf,image/png,image/jpeg,image/webp,image/heic"
              />
              
              {file ? (
                <div className="flex items-center justify-between bg-white p-3 rounded-xl shadow-sm border border-emerald-100 max-w-md mx-auto">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      {file.mimeType.includes('pdf') ? <FileText size={20} /> : <ImageIcon size={20} />}
                    </div>
                    <div className="text-left truncate">
                      <p className="text-sm font-medium text-slate-900 truncate">{file.fileName}</p>
                      <p className="text-xs text-slate-500 uppercase">{file.mimeType.split('/')[1]}</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={(e) => { e.stopPropagation(); removeFile(); }}
                    className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="mx-auto h-10 w-10 text-slate-400 mb-3" />
                  <p className="text-base font-medium text-slate-700">
                    <span className="text-indigo-600">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    PDF, PNG, JPG or WEBP (max 10MB)
                  </p>
                </>
              )}
            </div>

            {/* Text Area */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={isLoading}
                placeholder="Or type/paste your notes directly here..."
                className="w-full h-48 p-6 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-lg resize-y"
              />
              <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-t border-slate-100">
                <span className="text-sm text-slate-500">
                  {text.length} characters
                </span>
                <Button 
                  type="submit" 
                  disabled={(!text.trim() && !file) || isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                      Analyzing...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Sparkles size={18} />
                      Start Studying
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </div>

        {/* History Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-full flex flex-col min-h-[400px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <Clock size={18} className="text-slate-500" />
                Recent Sessions
              </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto max-h-[500px] p-3 space-y-3">
              {history.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  <p>No previous sessions found.</p>
                  <p className="mt-1">Start studying to build your history!</p>
                </div>
              ) : (
                history.map((session) => (
                  <div 
                    key={session.id} 
                    className="group relative bg-white border border-slate-200 rounded-xl p-3 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => onLoadSession(session)}
                  >
                    <div className="pr-6">
                      <h4 className="font-medium text-slate-900 text-sm line-clamp-2 leading-snug">
                        {session.material.topic}
                      </h4>
                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(session.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                      className="absolute top-3 right-3 text-slate-300 hover:text-red-500 transition-colors p-1"
                      title="Delete session"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InputSection;