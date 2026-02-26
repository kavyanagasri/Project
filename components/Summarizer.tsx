
import React, { useState } from 'react';
import { Document } from '../types';
import { gemini } from '../services/geminiService';

interface SummarizerProps {
  documents: Document[];
  // Fix: Added onTokenUsage to match props passed in App.tsx
  onTokenUsage?: (count: number) => void;
}

const Summarizer: React.FC<SummarizerProps> = ({ documents, onTokenUsage }) => {
  const [selectedDocId, setSelectedDocId] = useState('');
  const [summaryType, setSummaryType] = useState<'brief' | 'detailed' | 'comprehensive'>('detailed');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleSummarize = async () => {
    const doc = documents.find(d => d.id === selectedDocId);
    if (!doc || !doc.content) return;

    setIsSummarizing(true);
    try {
      const summary = await gemini.summarizeDocument(doc.content, summaryType);
      setResult(summary || null);
      
      // Fix: Report token usage back to the main app if a summary was produced
      if (summary && onTokenUsage) {
        const tokenCount = Math.floor((doc.content.length + summary.length) / 4) + 50;
        onTokenUsage(tokenCount);
      }
    } catch (error) {
      console.error(error);
      setResult("Error generating summary.");
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Automated Summarization</h3>
          <p className="text-sm text-slate-500">Transform lengthy documents into concise, actionable insights.</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Document</label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
              {documents.map(doc => (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full flex items-center p-3 rounded-xl border transition-all text-left ${
                    selectedDocId === doc.id 
                      ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-100' 
                      : 'border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <i className={`fa-solid ${doc.fileType === 'pdf' ? 'fa-file-pdf text-rose-500' : 'fa-file-word text-blue-500'} mr-3`}></i>
                  <div className="flex-1 truncate">
                    <p className="text-sm font-semibold text-slate-700 truncate">{doc.title}</p>
                    <p className="text-[10px] text-slate-500 uppercase">{doc.uploadDate}</p>
                  </div>
                  {selectedDocId === doc.id && <i className="fa-solid fa-circle-check text-indigo-600 ml-2"></i>}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-3">Summary Depth</label>
            <div className="grid grid-cols-3 gap-3">
              {(['brief', 'detailed', 'comprehensive'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setSummaryType(type)}
                  className={`py-2 px-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all ${
                    summaryType === type 
                      ? 'bg-indigo-600 text-white border-indigo-600' 
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSummarize}
            disabled={!selectedDocId || isSummarizing}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white rounded-xl font-bold transition-all flex items-center justify-center shadow-lg shadow-indigo-100"
          >
            {isSummarizing ? (
              <>
                <i className="fa-solid fa-sparkles fa-spin mr-2"></i>
                AI is thinking...
              </>
            ) : (
              <>
                <i className="fa-solid fa-wand-magic-sparkles mr-2"></i>
                Generate Summary
              </>
            )}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Output Insight</span>
          {result && (
            <div className="flex space-x-2">
              <button className="p-2 text-slate-400 hover:text-indigo-600"><i className="fa-solid fa-copy"></i></button>
              <button className="p-2 text-slate-400 hover:text-indigo-600"><i className="fa-solid fa-download"></i></button>
            </div>
          )}
        </div>
        <div className="flex-1 p-8 overflow-y-auto">
          {result ? (
            <div className="prose prose-indigo prose-sm max-w-none animate-in fade-in slide-in-from-bottom-2 duration-700">
              <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                <i className="fa-solid fa-file-invoice text-indigo-500 mr-2"></i>
                Summary Report
              </h4>
              <div className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                {result}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <i className="fa-solid fa-robot text-3xl"></i>
              </div>
              <p className="text-slate-500 text-sm">Select a document and hit <b>Generate</b><br/>to see the AI-powered summary.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Summarizer;
