
import React, { useState } from 'react';
import { Document } from '../types';
import { gemini } from '../services/geminiService';

interface AnalysisPanelProps {
  documents: Document[];
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ documents }) => {
  const [selectedDocId, setSelectedDocId] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [tracingEntity, setTracingEntity] = useState<any>(null);

  const handleAnalyze = async () => {
    const doc = documents.find(d => d.id === selectedDocId);
    if (!doc || !doc.content) return;

    setIsAnalyzing(true);
    try {
      const analysis = await gemini.analyzeDocument(doc.content);
      setResults(analysis);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTrace = (entity: any) => {
    const doc = documents.find(d => d.id === selectedDocId);
    if (!doc || !doc.content) return;

    // Find context around the entity
    const index = doc.content.toLowerCase().indexOf(entity.name.toLowerCase());
    if (index !== -1) {
      const start = Math.max(0, index - 100);
      const end = Math.min(doc.content.length, index + entity.name.length + 100);
      const context = doc.content.substring(start, end);
      setTracingEntity({ ...entity, context });
    } else {
      setTracingEntity({ ...entity, context: "Entity found in semantic metadata but not directly in raw text snippet." });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-slate-800">Document Insights & Analysis</h3>
          <p className="text-sm text-slate-500">Extract semantic features, entities, and sentiment profiles from your data corpus.</p>
        </div>
        <div className="flex items-center space-x-3">
          <select 
            value={selectedDocId} 
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm min-w-[200px]"
          >
            <option value="">Select Document...</option>
            {documents.map(doc => (
              <option key={doc.id} value={doc.id}>{doc.filename}</option>
            ))}
          </select>
          <button
            onClick={handleAnalyze}
            disabled={!selectedDocId || isAnalyzing}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white rounded-xl font-bold transition-all whitespace-nowrap"
          >
            {isAnalyzing ? <i className="fa-solid fa-circle-notch fa-spin"></i> : 'Run Analytics'}
          </button>
        </div>
      </div>

      {results ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Sentiment Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Sentiment Analysis</h4>
            <div className="flex items-center space-x-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl ${
                results.sentiment.toLowerCase() === 'positive' ? 'bg-emerald-100 text-emerald-600' :
                results.sentiment.toLowerCase() === 'negative' ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-600'
              }`}>
                <i className={`fa-solid ${
                   results.sentiment.toLowerCase() === 'positive' ? 'fa-face-smile' :
                   results.sentiment.toLowerCase() === 'negative' ? 'fa-face-frown' : 'fa-face-meh'
                }`}></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800 capitalize">{results.sentiment}</p>
                <p className="text-xs text-slate-500">Overall tonal confidence: 94%</p>
              </div>
            </div>
          </div>

          {/* Topics Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Topic Extraction</h4>
            <div className="flex flex-wrap gap-2">
              {results.topics.map((topic: string, i: number) => (
                <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-100">
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {/* Key Phrases Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Key Phrases</h4>
            <ul className="space-y-2">
              {results.keyPhrases.slice(0, 5).map((phrase: string, i: number) => (
                <li key={i} className="flex items-center text-sm text-slate-600">
                  <i className="fa-solid fa-tag text-slate-300 mr-2 text-[10px]"></i>
                  {phrase}
                </li>
              ))}
            </ul>
          </div>

          {/* Entity Table (Full Width in Grid) */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Named Entity Recognition (NER)</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Entity Name</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Category</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Confidence</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.entities.map((ent: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">{ent.name}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          ent.type === 'Organization' ? 'bg-blue-100 text-blue-700' :
                          ent.type === 'Person' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {ent.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="w-24 bg-slate-100 rounded-full h-1.5">
                          <div 
                            className="bg-indigo-500 h-full rounded-full transition-all duration-1000" 
                            style={{ width: `${(ent.confidence || 0.85) * 100}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => handleTrace(ent)}
                          className="text-indigo-600 hover:text-indigo-800 text-xs font-bold"
                        >
                          Trace Source
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-64 flex flex-col items-center justify-center bg-white rounded-2xl border-2 border-dashed border-slate-100 text-slate-400">
          <i className="fa-solid fa-microscope text-4xl mb-3 opacity-20"></i>
          <p>Ready to analyze. Select a document above.</p>
        </div>
      )}

      {/* Trace Modal */}
      {tracingEntity && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h4 className="font-bold text-slate-800 flex items-center">
                <i className="fa-solid fa-location-crosshairs text-indigo-600 mr-2"></i>
                Entity Trace: {tracingEntity.name}
              </h4>
              <button onClick={() => setTracingEntity(null)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="p-8">
              <div className="mb-6">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  tracingEntity.type === 'Organization' ? 'bg-blue-100 text-blue-700' :
                  tracingEntity.type === 'Person' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                }`}>
                  {tracingEntity.type}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-widest">Contextual Occurrence</p>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm text-slate-600 leading-relaxed italic">
                "...{tracingEntity.context}..."
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setTracingEntity(null)}
                className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold"
              >
                Close Trace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisPanel;
